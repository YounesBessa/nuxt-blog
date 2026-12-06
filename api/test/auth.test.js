import { describe, expect, it } from 'vitest'
import { isPasswordHash } from '../src/auth.js'
import { makeApp, register } from './helpers.js'

describe('POST /auth/register', () => {
  it('creates an author, returns a token and never the password', async () => {
    const { api, repo } = makeApp()
    const res = await api
      .post('/auth/register')
      .send({ username: 'alice', password: 'correct-horse', displayName: 'Alice' })

    expect(res.status).toBe(201)
    expect(res.body.data.user).toEqual({
      id: 1,
      username: 'alice',
      displayName: 'Alice',
      role: 'author',
    })
    expect(res.body.data.token).toEqual(expect.any(String))
    expect(JSON.stringify(res.body)).not.toContain('correct-horse')

    const stored = await repo.users.findByUsername('alice')
    expect(isPasswordHash(stored.passwordHash)).toBe(true)
  })

  it('ignores a role sent by the client', async () => {
    const { api } = makeApp()
    const res = await api
      .post('/auth/register')
      .send({ username: 'mallory', password: 'password123', role: 'admin' })
    expect(res.body.data.user.role).toBe('author')
  })

  it('rejects invalid input with field details', async () => {
    const { api } = makeApp()
    const res = await api.post('/auth/register').send({ username: 'a', password: 'short' })
    expect(res.status).toBe(400)
    expect(res.body.error.message).toBe('Username must be at least 3 characters')
    expect(res.body.error.details.map((d) => d.field)).toEqual(['username', 'password'])
  })

  it('rejects a taken username (case-insensitive)', async () => {
    const { api } = makeApp()
    await register(api, 'alice')
    const res = await api
      .post('/auth/register')
      .send({ username: 'Alice', password: 'password123' })
    expect(res.status).toBe(409)
    expect(res.body).toEqual({ error: { message: 'This username is already taken' } })
  })
})

describe('POST /auth/login', () => {
  it('returns the user and a token for valid credentials', async () => {
    const { api } = makeApp()
    await register(api, 'alice', 'correct-horse')
    const res = await api.post('/auth/login').send({ username: 'alice', password: 'correct-horse' })
    expect(res.status).toBe(200)
    expect(res.body.data.user.username).toBe('alice')

    const me = await api.get('/auth/me').set('Authorization', `Bearer ${res.body.data.token}`)
    expect(me.status).toBe(200)
    expect(me.body.data).toEqual(res.body.data.user)
  })

  it('gives the same answer for a wrong password and an unknown user', async () => {
    const { api } = makeApp()
    await register(api, 'alice', 'correct-horse')
    const wrong = await api.post('/auth/login').send({ username: 'alice', password: 'nope-nope' })
    const unknown = await api.post('/auth/login').send({ username: 'bob', password: 'nope-nope' })
    expect(wrong.status).toBe(401)
    expect(unknown.status).toBe(401)
    expect(wrong.body).toEqual(unknown.body)
  })

  it('does not accept legacy plain-text passwords that were not migrated', async () => {
    const { api, repo } = makeApp()
    await repo.users.create({ username: 'old', passwordHash: 'plaintext1', role: 'author' })
    const res = await api.post('/auth/login').send({ username: 'old', password: 'plaintext1' })
    expect(res.status).toBe(401)
  })

  it('is rate limited', async () => {
    const { api } = makeApp({ loginRateLimit: 3 })
    const attempt = () => api.post('/auth/login').send({ username: 'x', password: 'y' })
    for (let i = 0; i < 3; i++) expect((await attempt()).status).toBe(401)
    const blocked = await attempt()
    expect(blocked.status).toBe(429)
    expect(blocked.body.error.message).toMatch(/Too many attempts/)
  })
})

describe('GET /auth/me', () => {
  it('requires a valid token', async () => {
    const { api } = makeApp()
    expect((await api.get('/auth/me')).status).toBe(401)
    const res = await api.get('/auth/me').set('Authorization', 'Bearer not-a-jwt')
    expect(res.status).toBe(401)
    expect(res.body.error.message).toMatch(/session has expired/)
  })

  it('rejects tokens signed with another secret', async () => {
    const a = makeApp()
    const b = makeApp({ jwtSecret: 'another-secret' })
    const { auth } = await register(a.api)
    await register(b.api)
    expect((await b.api.get('/auth/me').set(auth)).status).toBe(401)
  })
})
