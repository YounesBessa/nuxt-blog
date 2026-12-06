import { randomBytes } from 'node:crypto'

const bool = (value) => ['1', 'true', 'yes', 'on'].includes(String(value ?? '').toLowerCase())
const int = (value, fallback) => {
  const n = Number.parseInt(value, 10)
  return Number.isFinite(n) ? n : fallback
}

/** Reads the configuration from environment variables (see .env.example). */
export function loadConfig(env = process.env) {
  const production = env.NODE_ENV === 'production'
  let jwtSecret = env.JWT_SECRET
  if (!jwtSecret) {
    if (production) throw new Error('JWT_SECRET must be set when NODE_ENV=production')
    // Development fallback: tokens are invalidated on every restart.
    jwtSecret = randomBytes(32).toString('hex')
    console.warn('JWT_SECRET is not set: using a random secret (tokens reset on restart)')
  }

  return {
    port: int(env.PORT, 4000),
    demo: bool(env.APP_DEMO),
    corsOrigins: (env.CORS_ORIGIN || 'http://localhost:3000')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    trustProxy: int(env.TRUST_PROXY, 0),
    jwtSecret,
    jwtExpiresIn: env.JWT_EXPIRES_IN || '7d',
    bcryptRounds: int(env.BCRYPT_ROUNDS, 12),
    loginRateLimit: int(env.LOGIN_RATE_LIMIT, 10),
    registerRateLimit: int(env.REGISTER_RATE_LIMIT, 5),
    rateLimitWindowMs: int(env.RATE_LIMIT_WINDOW_MINUTES, 15) * 60 * 1000,
    // In demo mode each account can keep at most this many articles.
    demoMaxArticlesPerUser: int(env.DEMO_MAX_ARTICLES_PER_USER, 20),
    db: {
      host: env.DB_HOST || 'localhost',
      port: int(env.DB_PORT, 3306),
      user: env.DB_USER || 'root',
      password: env.DB_PASSWORD || '',
      database: env.DB_NAME || 'nuxt_blog',
      // MySQL 8+ accounts using caching_sha2_password over a non-TLS connection
      allowPublicKeyRetrieval: bool(env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL),
    },
  }
}
