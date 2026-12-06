import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import {
  authenticate,
  hashPassword,
  publicUser,
  signToken,
  verifyAgainstDummy,
  verifyPassword,
} from '../auth.js'
import { conflict, HttpError, unauthorized } from '../errors.js'
import { loginSchema, parse, registerSchema } from '../validation.js'

const limiter = (limit, windowMs) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, _res, next) =>
      next(new HttpError(429, 'Too many attempts, please try again in a few minutes')),
  })

export function authRoutes({ repo, config }) {
  const router = Router()

  // POST /auth/register { username, password, displayName? } -> 201 { data: { user, token } }
  router.post(
    '/register',
    limiter(config.registerRateLimit, config.rateLimitWindowMs),
    async (req, res) => {
      const input = parse(registerSchema, req.body)
      if (await repo.users.findByUsername(input.username)) {
        throw conflict('This username is already taken')
      }
      const user = await repo.users.create({
        username: input.username,
        displayName: input.displayName ?? null,
        passwordHash: await hashPassword(input.password, config.bcryptRounds),
        role: 'author', // admins are only created by the seed script or in the database
      })
      res.status(201).json({ data: { user: publicUser(user), token: signToken(user, config) } })
    },
  )

  // POST /auth/login { username, password } -> { data: { user, token } }
  router.post(
    '/login',
    limiter(config.loginRateLimit, config.rateLimitWindowMs),
    async (req, res) => {
      const input = parse(loginSchema, req.body)
      const user = await repo.users.findByUsername(input.username)
      const valid = user
        ? await verifyPassword(input.password, user.passwordHash)
        : await verifyAgainstDummy(input.password).then(() => false)
      if (!valid) throw unauthorized('Invalid username or password')
      res.json({ data: { user: publicUser(user), token: signToken(user, config) } })
    },
  )

  // GET /auth/me -> { data: user }
  router.get('/me', authenticate({ repo, config }), (req, res) => {
    res.json({ data: publicUser(req.user) })
  })

  return router
}
