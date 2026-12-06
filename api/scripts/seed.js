// Inserts the demo authors and articles (skips users that already exist).
// Creates an admin account only when SEED_ADMIN_PASSWORD is set.
// Usage: npm run seed
import { randomBytes } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import { hashPassword } from '../src/auth.js'
import { run } from './db.js'
import { ARTICLES, AUTHORS, DEMO_USER } from './seed-data.js'

async function upsertUser(conn, config, { username, displayName, password, role = 'author' }) {
  const [rows] = await conn.query('SELECT id FROM `user` WHERE username = ?', [username])
  if (rows[0]) return { id: rows[0].id, created: false }
  const hash = await hashPassword(password, config.bcryptRounds)
  const [res] = await conn.query(
    'INSERT INTO `user` (username, display_name, password, role) VALUES (?, ?, ?, ?)',
    [username, displayName, hash, role],
  )
  return { id: res.insertId, created: true }
}

export async function seed(conn, config, log = console.log) {
  const ids = {}
  const accounts = [
    DEMO_USER,
    ...AUTHORS.map((a) => ({ ...a, password: randomBytes(24).toString('base64url') })),
  ]
  if (process.env.SEED_ADMIN_PASSWORD) {
    accounts.push({
      username: process.env.SEED_ADMIN_USERNAME || 'admin',
      displayName: 'Administrator',
      password: process.env.SEED_ADMIN_PASSWORD,
      role: 'admin',
    })
  }

  for (const account of accounts) {
    const { id, created } = await upsertUser(conn, config, account)
    ids[account.username] = id
    if (created) log(`Created user ${account.username} (${account.role ?? 'author'})`)
  }

  let inserted = 0
  for (const article of ARTICLES) {
    const userId = ids[article.author]
    const [existing] = await conn.query('SELECT id FROM article WHERE title = ? AND user_id = ?', [
      article.title,
      userId,
    ])
    if (existing.length) continue
    await conn.query('INSERT INTO article (title, content, date, user_id) VALUES (?, ?, ?, ?)', [
      article.title,
      article.content,
      article.date,
      userId,
    ])
    inserted++
  }
  log(
    `Inserted ${inserted} article(s). Demo account: ${DEMO_USER.username} / ${DEMO_USER.password}`,
  )
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await run((conn, config) => seed(conn, config))
}
