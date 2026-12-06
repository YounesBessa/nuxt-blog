/**
 * In-memory repository with the same interface as repositories/mysql.js.
 * Used by the tests, so they run without a database.
 */
export function createMemoryRepository() {
  const userRows = []
  const articleRows = []
  let nextUserId = 1
  let nextArticleId = 1

  const clone = (value) => (value ? structuredClone(value) : null)

  const withAuthor = (row) => {
    const user = userRows.find((u) => u.id === row.authorId)
    return {
      ...row,
      author: user ? user.displayName || user.username : row.author || 'Unknown author',
    }
  }

  const users = {
    async findById(id) {
      return clone(userRows.find((u) => u.id === id))
    },
    async findByUsername(username) {
      // MySQL's default collation is case-insensitive
      const lower = username.toLowerCase()
      return clone(userRows.find((u) => u.username.toLowerCase() === lower))
    },
    async list() {
      return userRows.map(clone)
    },
    async create({ username, displayName, passwordHash, role }) {
      const user = { id: nextUserId++, username, displayName, passwordHash, role }
      userRows.push(user)
      return clone(user)
    },
  }

  const articles = {
    async list({ authorId } = {}) {
      return articleRows
        .filter((a) => !authorId || a.authorId === authorId)
        .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
        .map((a) => clone(withAuthor(a)))
    },
    async findById(id) {
      const row = articleRows.find((a) => a.id === id)
      return row ? clone(withAuthor(row)) : null
    },
    async countByAuthor(authorId) {
      return articleRows.filter((a) => a.authorId === authorId).length
    },
    async create({ title, content, date, authorId }) {
      const row = { id: nextArticleId++, title, content, date, authorId: authorId ?? null }
      articleRows.push(row)
      return articles.findById(row.id)
    },
    async update(id, { title, content, date }) {
      const row = articleRows.find((a) => a.id === id)
      Object.assign(row, { title, content, date })
      return articles.findById(id)
    },
    async delete(id) {
      const index = articleRows.findIndex((a) => a.id === id)
      if (index !== -1) articleRows.splice(index, 1)
    },
  }

  return { users, articles }
}
