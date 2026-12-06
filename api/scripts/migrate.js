// Creates the tables, and upgrades a database created with the 2023 schema:
//   - adds user.display_name, user.created_at and article.user_id (+ foreign key)
//   - sets a role ('author') on users that had none
//   - hashes legacy plain-text passwords with bcrypt (users keep their password)
//   - links legacy articles to the user whose username matches their free-text author
// Safe to run several times. Usage: npm run migrate
import { pathToFileURL } from 'node:url'
import { hashPassword, isPasswordHash } from '../src/auth.js'
import { readSchema, run } from './db.js'

async function columnExists(conn, table, column) {
  const [rows] = await conn.query(
    `SELECT 1 FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [table, column],
  )
  return rows.length > 0
}

export async function migrate(conn, config, log = console.log) {
  await conn.query(await readSchema())

  if (!(await columnExists(conn, 'user', 'display_name'))) {
    await conn.query('ALTER TABLE `user` ADD COLUMN display_name VARCHAR(60) NULL AFTER username')
    log('Added user.display_name')
  }
  if (!(await columnExists(conn, 'user', 'created_at'))) {
    await conn.query(
      'ALTER TABLE `user` ADD COLUMN created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP',
    )
    log('Added user.created_at')
  }
  if (!(await columnExists(conn, 'article', 'user_id'))) {
    await conn.query(`ALTER TABLE article
      ADD COLUMN user_id INT NULL,
      ADD CONSTRAINT fk_article_user FOREIGN KEY (user_id) REFERENCES \`user\` (id) ON DELETE SET NULL`)
    log('Added article.user_id')
  }

  const [roleFix] = await conn.query(
    "UPDATE `user` SET role = 'author' WHERE role IS NULL OR role NOT IN ('author', 'admin')",
  )
  if (roleFix.affectedRows) log(`Set the 'author' role on ${roleFix.affectedRows} user(s)`)
  await conn.query("ALTER TABLE `user` MODIFY role VARCHAR(20) NOT NULL DEFAULT 'author'")

  const [users] = await conn.query('SELECT id, password FROM `user`')
  const legacy = users.filter((u) => !isPasswordHash(u.password))
  for (const user of legacy) {
    const hash = await hashPassword(user.password, config.bcryptRounds)
    await conn.query('UPDATE `user` SET password = ? WHERE id = ?', [hash, user.id])
  }
  if (legacy.length) log(`Hashed ${legacy.length} plain-text password(s)`)

  const [linked] = await conn.query(`UPDATE article a JOIN \`user\` u ON u.username = a.author
    SET a.user_id = u.id WHERE a.user_id IS NULL`)
  if (linked.affectedRows) log(`Linked ${linked.affectedRows} legacy article(s) to their author`)

  log('Database schema is up to date')
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await run((conn, config) => migrate(conn, config))
}
