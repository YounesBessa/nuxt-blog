import { describe, expect, it } from 'vitest'
import { createAdmin, makeApp, register, validArticle } from './helpers.js'

describe('reading articles', () => {
  it('lists articles newest first, without authentication', async () => {
    const { api } = makeApp()
    const { auth } = await register(api)
    await api
      .post('/articles')
      .set(auth)
      .send({ ...validArticle, date: '2026-01-01' })
    await api
      .post('/articles')
      .set(auth)
      .send({ ...validArticle, title: 'Newer one', date: '2026-02-01' })

    const res = await api.get('/articles')
    expect(res.status).toBe(200)
    expect(res.body.data.map((a) => a.title)).toEqual(['Newer one', 'Hello world'])
  })

  it('filters by author', async () => {
    const { api } = makeApp()
    const alice = await register(api, 'alice')
    const bob = await register(api, 'bob')
    await api.post('/articles').set(alice.auth).send(validArticle)
    await api
      .post('/articles')
      .set(bob.auth)
      .send({ ...validArticle, title: 'By Bob' })
    const res = await api.get(`/articles?author=${bob.user.id}`)
    expect(res.body.data.map((a) => a.title)).toEqual(['By Bob'])
  })

  it('returns one article, 404 when missing and 400 for an invalid id', async () => {
    const { api } = makeApp()
    const { auth } = await register(api)
    const created = await api.post('/articles').set(auth).send(validArticle)

    const res = await api.get(`/articles/${created.body.data.id}`)
    expect(res.status).toBe(200)
    expect(res.body.data).toEqual({
      id: 1,
      title: 'Hello world',
      content: validArticle.content,
      date: '2026-01-15',
      author: 'alice',
      authorId: 1,
    })

    const missing = await api.get('/articles/999')
    expect(missing.status).toBe(404)
    expect(missing.body).toEqual({ error: { message: 'Article not found' } })

    expect((await api.get('/articles/abc')).status).toBe(400)
  })
})

describe('creating articles', () => {
  it('requires authentication', async () => {
    const { api } = makeApp()
    const res = await api.post('/articles').send(validArticle)
    expect(res.status).toBe(401)
    expect(res.body).toEqual({ error: { message: 'Authentication required' } })
  })

  it('validates the body', async () => {
    const { api } = makeApp()
    const { auth } = await register(api)
    const res = await api
      .post('/articles')
      .set(auth)
      .send({ title: '  ', content: 'short', date: '2026-02-30' })
    expect(res.status).toBe(400)
    expect(res.body.error.details.map((d) => d.field)).toEqual(['title', 'content', 'date'])
  })

  it('uses the logged-in user as author and today as default date', async () => {
    const { api } = makeApp()
    const { auth, user } = await register(api)
    const res = await api
      .post('/articles')
      .set(auth)
      .send({ title: 'No date', content: validArticle.content, author: 'Someone else' })
    expect(res.status).toBe(201)
    expect(res.headers.location).toBe(`/articles/${res.body.data.id}`)
    expect(res.body.data.authorId).toBe(user.id)
    expect(res.body.data.author).toBe('alice')
    expect(res.body.data.date).toBe(new Date().toISOString().slice(0, 10))
  })

  it('limits the number of articles per account in demo mode', async () => {
    const { api } = makeApp({ demo: true, demoMaxArticlesPerUser: 1 })
    const { auth } = await register(api)
    expect((await api.post('/articles').set(auth).send(validArticle)).status).toBe(201)
    const res = await api.post('/articles').set(auth).send(validArticle)
    expect(res.status).toBe(403)
    expect(res.body.error.message).toMatch(/Demo accounts/)
  })
})

describe('updating and deleting articles', () => {
  async function setup() {
    const ctx = makeApp()
    const alice = await register(ctx.api, 'alice')
    const bob = await register(ctx.api, 'bob')
    const created = await ctx.api.post('/articles').set(alice.auth).send(validArticle)
    return { ...ctx, alice, bob, id: created.body.data.id }
  }

  it('lets the author update their article', async () => {
    const { api, alice, id } = await setup()
    const res = await api
      .put(`/articles/${id}`)
      .set(alice.auth)
      .send({ ...validArticle, title: 'Edited title' })
    expect(res.status).toBe(200)
    expect(res.body.data.title).toBe('Edited title')
    expect(res.body.data.date).toBe(validArticle.date)
  })

  it('forbids other authors to update or delete it', async () => {
    const { api, bob, id } = await setup()
    const put = await api.put(`/articles/${id}`).set(bob.auth).send(validArticle)
    expect(put.status).toBe(403)
    expect(put.body.error.message).toBe('You can only edit your own articles')
    expect((await api.delete(`/articles/${id}`).set(bob.auth)).status).toBe(403)
    expect((await api.get(`/articles/${id}`)).status).toBe(200)
  })

  it('requires authentication to update or delete', async () => {
    const { api, id } = await setup()
    expect((await api.put(`/articles/${id}`).send(validArticle)).status).toBe(401)
    expect((await api.delete(`/articles/${id}`)).status).toBe(401)
  })

  it('lets the author delete their article', async () => {
    const { api, alice, id } = await setup()
    const res = await api.delete(`/articles/${id}`).set(alice.auth)
    expect(res.status).toBe(204)
    expect((await api.get(`/articles/${id}`)).status).toBe(404)
    expect((await api.delete(`/articles/${id}`).set(alice.auth)).status).toBe(404)
  })

  it('lets an admin edit and delete any article, including legacy ones', async () => {
    const { api, repo, bob, id } = await setup()
    const admin = await createAdmin(api, repo)
    const legacy = await repo.articles.create({ ...validArticle, authorId: null })

    // a legacy article (no account) cannot be changed by a regular author
    expect((await api.delete(`/articles/${legacy.id}`).set(bob.auth)).status).toBe(403)

    const put = await api
      .put(`/articles/${id}`)
      .set(admin.auth)
      .send({ ...validArticle, title: 'Moderated' })
    expect(put.status).toBe(200)
    expect(put.body.data.author).toBe('alice') // the author does not change
    expect((await api.delete(`/articles/${legacy.id}`).set(admin.auth)).status).toBe(204)
  })
})
