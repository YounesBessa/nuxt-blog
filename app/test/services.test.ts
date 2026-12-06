import { describe, expect, it, vi } from 'vitest'
import ArticleService from '~/services/ArticleService'
import UserService from '~/services/UserService'

const article = {
  id: 1,
  title: 'Hello',
  content: 'Some content',
  date: '2026-01-01',
  author: 'Alice',
  authorId: 1,
}

function mockFetch(response: unknown) {
  return vi.fn().mockResolvedValue(response) as unknown as typeof $fetch &
    ReturnType<typeof vi.fn>
}

describe('ArticleService', () => {
  it('unwraps { data } and calls the REST endpoints', async () => {
    const fetch = mockFetch({ data: [article] })
    const service = new ArticleService(fetch)

    expect(await service.getAll()).toEqual([article])
    expect(fetch).toHaveBeenCalledWith('/articles', { query: {} })

    fetch.mockResolvedValue({ data: article })
    expect(await service.getById(1)).toEqual(article)
    expect(fetch).toHaveBeenLastCalledWith('/articles/1')

    const input = {
      title: 'Hello',
      content: 'Some content',
      date: '2026-01-01',
    }
    await service.create(input)
    expect(fetch).toHaveBeenLastCalledWith('/articles', {
      method: 'POST',
      body: input,
    })

    await service.update(1, input)
    expect(fetch).toHaveBeenLastCalledWith('/articles/1', {
      method: 'PUT',
      body: input,
    })

    await service.delete(1)
    expect(fetch).toHaveBeenLastCalledWith('/articles/1', { method: 'DELETE' })
  })
})

describe('UserService', () => {
  it('logs in with POST /auth/login and returns the session', async () => {
    const session = { user: { id: 1, username: 'demo' }, token: 'jwt' }
    const fetch = mockFetch({ data: session })
    const service = new UserService(fetch)

    expect(await service.login('demo', 'demo-password')).toEqual(session)
    expect(fetch).toHaveBeenCalledWith('/auth/login', {
      method: 'POST',
      body: { username: 'demo', password: 'demo-password' },
    })
  })
})
