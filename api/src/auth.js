import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { forbidden, unauthorized } from './errors.js'

export const ROLES = ['author', 'admin']

/** bcrypt hashes start with $2a$, $2b$ or $2y$; anything else is a legacy plain-text password. */
export const isPasswordHash = (value) => /^\$2[aby]\$\d{2}\$/.test(String(value ?? ''))

export const hashPassword = (password, rounds) => bcrypt.hash(password, rounds)

// Compared against when the username does not exist, so the response time does not reveal it.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10)

export async function verifyPassword(password, hash) {
  if (!isPasswordHash(hash)) {
    // Legacy plain-text rows must be converted with `npm run migrate` first.
    await bcrypt.compare(password, DUMMY_HASH)
    return false
  }
  return bcrypt.compare(password, hash)
}

export const verifyAgainstDummy = (password) => bcrypt.compare(password, DUMMY_HASH)

export function signToken(user, config) {
  return jwt.sign({ username: user.username }, config.jwtSecret, {
    subject: String(user.id),
    expiresIn: config.jwtExpiresIn,
  })
}

/** Public view of a user: never includes the password hash. */
export const publicUser = (user) => ({
  id: user.id,
  username: user.username,
  displayName: user.displayName || user.username,
  role: user.role,
})

/**
 * Reads `Authorization: Bearer <jwt>` and loads the user into `req.user`.
 * With `required`, rejects anonymous requests with 401.
 */
export function authenticate({ repo, config, required = true }) {
  return async (req, _res, next) => {
    const header = req.get('authorization') || ''
    const [scheme, token] = header.split(' ')
    if (scheme !== 'Bearer' || !token) {
      if (required) throw unauthorized()
      return next()
    }
    let payload
    try {
      payload = jwt.verify(token, config.jwtSecret)
    } catch {
      throw unauthorized('Your session has expired, please log in again')
    }
    // Load the user on every request so deleted users and role changes apply immediately.
    // The username check also invalidates old tokens after the demo database is reset.
    const user = await repo.users.findById(Number(payload.sub))
    if (!user || user.username !== payload.username)
      throw unauthorized('Your session has expired, please log in again')
    req.user = user
    next()
  }
}

export function requireRole(role) {
  return (req, _res, next) => {
    if (req.user?.role !== role) throw forbidden()
    next()
  }
}

/** Authors may change their own articles; admins may change any article. */
export const canEditArticle = (user, article) =>
  !!user && (user.role === 'admin' || (article.authorId !== null && article.authorId === user.id))
