import { Router } from 'express'
import { authenticate, canEditArticle } from '../auth.js'
import { forbidden, HttpError, notFound } from '../errors.js'
import { articleSchema, idSchema, parse } from '../validation.js'

const today = () => new Date().toISOString().slice(0, 10)

export function articleRoutes({ repo, config }) {
  const router = Router()
  const requireAuth = authenticate({ repo, config })

  async function loadArticle(req) {
    const id = parse(idSchema, req.params.id)
    const article = await repo.articles.findById(id)
    if (!article) throw notFound('Article not found')
    return article
  }

  // GET /articles?author=<userId> -> { data: Article[] } (newest first)
  router.get('/', async (req, res) => {
    const authorId = req.query.author ? parse(idSchema, req.query.author) : undefined
    res.json({ data: await repo.articles.list({ authorId }) })
  })

  // GET /articles/:id -> { data: Article }
  router.get('/:id', async (req, res) => {
    res.json({ data: await loadArticle(req) })
  })

  // POST /articles { title, content, date? } -> 201 { data: Article }
  router.post('/', requireAuth, async (req, res) => {
    const input = parse(articleSchema, req.body)
    if (config.demo && req.user.role !== 'admin') {
      const count = await repo.articles.countByAuthor(req.user.id)
      if (count >= config.demoMaxArticlesPerUser) {
        throw new HttpError(
          403,
          `Demo accounts can keep at most ${config.demoMaxArticlesPerUser} articles`,
        )
      }
    }
    const article = await repo.articles.create({
      title: input.title,
      content: input.content,
      date: input.date ?? today(),
      authorId: req.user.id,
    })
    res.status(201).location(`/articles/${article.id}`).json({ data: article })
  })

  // PUT /articles/:id { title, content, date? } -> { data: Article } (owner or admin)
  router.put('/:id', requireAuth, async (req, res) => {
    const article = await loadArticle(req)
    if (!canEditArticle(req.user, article)) throw forbidden('You can only edit your own articles')
    const input = parse(articleSchema, req.body)
    const updated = await repo.articles.update(article.id, {
      title: input.title,
      content: input.content,
      date: input.date ?? article.date,
    })
    res.json({ data: updated })
  })

  // DELETE /articles/:id -> 204 (owner or admin)
  router.delete('/:id', requireAuth, async (req, res) => {
    const article = await loadArticle(req)
    if (!canEditArticle(req.user, article)) {
      throw forbidden('You can only delete your own articles')
    }
    await repo.articles.delete(article.id)
    res.status(204).end()
  })

  return router
}
