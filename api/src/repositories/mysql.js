import mysql from 'mysql2/promise'

export function createPool(db) {
  return mysql.createPool({
    ...db,
    connectionLimit: 10,
    charset: 'utf8mb4',
    // Return DATE columns as 'YYYY-MM-DD' strings instead of local-time Date objects
    dateStrings: true,
  })
}

const ARTICLE_SELECT = `
  SELECT a.id, a.title, a.content, a.date, a.user_id,
         COALESCE(u.display_name, u.username, a.author) AS author
  FROM article a
  LEFT JOIN \`user\` u ON u.id = a.user_id`

const toArticle = (row) => ({
  id: row.id,
  title: row.title,
  content: row.content ?? '',
  date: row.date,
  author: row.author ?? 'Unknown author',
  authorId: row.user_id ?? null,
})

const toUser = (row) => ({
  id: row.id,
  username: row.username,
  displayName: row.display_name,
  role: row.role === 'admin' ? 'admin' : 'author',
  passwordHash: row.password,
})

/** Data access for MySQL / MariaDB (same interface as repositories/memory.js). */
export function createMysqlRepository(pool) {
  const users = {
    async findById(id) {
      const [rows] = await pool.query('SELECT * FROM `user` WHERE id = ?', [id])
      return rows[0] ? toUser(rows[0]) : null
    },
    async findByUsername(username) {
      const [rows] = await pool.query('SELECT * FROM `user` WHERE username = ?', [username])
      return rows[0] ? toUser(rows[0]) : null
    },
    async list() {
      const [rows] = await pool.query('SELECT * FROM `user` ORDER BY id')
      return rows.map(toUser)
    },
    async create({ username, displayName, passwordHash, role }) {
      const [res] = await pool.query(
        'INSERT INTO `user` (username, display_name, password, role) VALUES (?, ?, ?, ?)',
        [username, displayName, passwordHash, role],
      )
      return users.findById(res.insertId)
    },
  }

  const articles = {
    async list({ authorId } = {}) {
      const where = authorId ? 'WHERE a.user_id = ?' : ''
      const [rows] = await pool.query(
        `${ARTICLE_SELECT} ${where} ORDER BY a.date DESC, a.id DESC`,
        authorId ? [authorId] : [],
      )
      return rows.map(toArticle)
    },
    async findById(id) {
      const [rows] = await pool.query(`${ARTICLE_SELECT} WHERE a.id = ?`, [id])
      return rows[0] ? toArticle(rows[0]) : null
    },
    async countByAuthor(authorId) {
      const [rows] = await pool.query('SELECT COUNT(*) AS n FROM article WHERE user_id = ?', [
        authorId,
      ])
      return Number(rows[0].n)
    },
    async create({ title, content, date, authorId }) {
      const [res] = await pool.query(
        'INSERT INTO article (title, content, date, user_id) VALUES (?, ?, ?, ?)',
        [title, content, date, authorId],
      )
      return articles.findById(res.insertId)
    },
    async update(id, { title, content, date }) {
      await pool.query('UPDATE article SET title = ?, content = ?, date = ? WHERE id = ?', [
        title,
        content,
        date,
        id,
      ])
      return articles.findById(id)
    },
    async delete(id) {
      await pool.query('DELETE FROM article WHERE id = ?', [id])
    },
  }

  return { users, articles }
}
