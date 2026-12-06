import { Router } from 'express'
import { authenticate, publicUser, requireRole } from '../auth.js'
import { notFound } from '../errors.js'
import { idSchema, parse } from '../validation.js'

export function userRoutes({ repo, config }) {
  const router = Router()

  // GET /users -> { data: User[] } (admins only)
  router.get('/', authenticate({ repo, config }), requireRole('admin'), async (_req, res) => {
    const users = await repo.users.list()
    res.json({ data: users.map(publicUser) })
  })

  // GET /users/:id -> { data: User } (public author profile, no password)
  router.get('/:id', async (req, res) => {
    const user = await repo.users.findById(parse(idSchema, req.params.id))
    if (!user) throw notFound('User not found')
    res.json({ data: publicUser(user) })
  })

  return router
}
