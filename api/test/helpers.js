import request from 'supertest'
import { createApp } from '../src/app.js'
import { hashPassword } from '../src/auth.js'
import { loadConfig } from '../src/config.js'
import { createMemoryRepository } from '../src/repositories/memory.js'

export function makeApp(overrides = {}) {
  const config = {
    ...loadConfig({ JWT_SECRET: 'test-secret' }),
    bcryptRounds: 4, // fast hashing in tests
    loginRateLimit: 1000,
    registerRateLimit: 1000,
    ...overrides,
  }
  const repo = createMemoryRepository()
  const app = createApp({ repo, config })
  return { app, repo, config, api: request(app) }
}

/** Registers a user through the API and returns { user, token, auth } */
export async function register(api, username = 'alice', password = 'correct-horse') {
  const res = await api.post('/auth/register').send({ username, password })
  if (res.status !== 201) throw new Error(`register failed: ${JSON.stringify(res.body)}`)
  const { user, token } = res.body.data
  return { user, token, auth: { Authorization: `Bearer ${token}` } }
}

/** Creates an admin directly in the repository (admins cannot register) and logs in. */
export async function createAdmin(api, repo) {
  await repo.users.create({
    username: 'admin',
    displayName: 'Admin',
    passwordHash: await hashPassword('admin-password', 4),
    role: 'admin',
  })
  const res = await api.post('/auth/login').send({ username: 'admin', password: 'admin-password' })
  return { user: res.body.data.user, auth: { Authorization: `Bearer ${res.body.data.token}` } }
}

export const validArticle = {
  title: 'Hello world',
  content: 'This is the content of a test article, long enough to pass validation.',
  date: '2026-01-15',
}
