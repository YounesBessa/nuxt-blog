import { describe, expect, it } from 'vitest'
import { createAdmin, makeApp, register } from './helpers.js'

describe('users', () => {
  it('lists users for admins only, without passwords', async () => {
    const { api, repo } = makeApp()
    const alice = await register(api, 'alice')
    const admin = await createAdmin(api, repo)

    expect((await api.get('/users')).status).toBe(401)
    expect((await api.get('/users').set(alice.auth)).status).toBe(403)

    const res = await api.get('/users').set(admin.auth)
    expect(res.status).toBe(200)
    expect(res.body.data.map((u) => u.username)).toEqual(['alice', 'admin'])
    for (const user of res.body.data) {
      expect(Object.keys(user).sort()).toEqual(['displayName', 'id', 'role', 'username'])
    }
  })

  it('returns a public author profile', async () => {
    const { api } = makeApp()
    const { user } = await register(api, 'alice')
    const res = await api.get(`/users/${user.id}`)
    expect(res.body).toEqual({ data: user })
    expect((await api.get('/users/42')).status).toBe(404)
  })
})

describe('error handling', () => {
  it('answers unknown routes and invalid JSON with the error shape', async () => {
    const { api } = makeApp()
    const missing = await api.get('/nope')
    expect(missing.status).toBe(404)
    expect(missing.body).toEqual({ error: { message: 'Route not found' } })

    const bad = await api
      .post('/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"username":')
    expect(bad.status).toBe(400)
    expect(bad.body).toEqual({ error: { message: 'The request body is not valid JSON' } })
  })

  it('reports demo mode on /health', async () => {
    const { api } = makeApp({ demo: true })
    expect((await api.get('/health')).body).toEqual({ data: { status: 'ok', demo: true } })
  })
})
