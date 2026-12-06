import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { HttpError } from './errors.js'
import { articleRoutes } from './routes/articles.js'
import { authRoutes } from './routes/auth.js'
import { userRoutes } from './routes/users.js'

/**
 * Builds the Express app. The data layer is injected (`repo`), so tests can use the
 * in-memory repository and the server uses the MySQL one.
 */
export function createApp({ repo, config }) {
  const app = express()
  app.disable('x-powered-by')
  if (config.trustProxy) app.set('trust proxy', config.trustProxy)

  app.use(helmet())
  app.use(cors({ origin: config.corsOrigins }))
  app.use(express.json({ limit: '100kb' }))

  app.get('/health', (_req, res) => {
    res.json({ data: { status: 'ok', demo: config.demo } })
  })

  app.use('/auth', authRoutes({ repo, config }))
  app.use('/articles', articleRoutes({ repo, config }))
  app.use('/users', userRoutes({ repo, config }))

  app.use((_req, _res, next) => next(new HttpError(404, 'Route not found')))

  // Every error leaves as { error: { message, details? } }
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    let status = err.status || err.statusCode || 500
    if (err.type === 'entity.parse.failed') status = 400
    const message =
      status >= 500
        ? 'Something went wrong on the server'
        : err.type === 'entity.parse.failed'
          ? 'The request body is not valid JSON'
          : err.message
    if (status >= 500) console.error(err)
    const error = { message }
    if (err.details) error.details = err.details
    res.status(status).json({ error })
  })

  return app
}
