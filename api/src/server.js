import { createApp } from './app.js'
import { loadConfig } from './config.js'
import { createMysqlRepository, createPool } from './repositories/mysql.js'

const config = loadConfig()
const pool = createPool(config.db)

// Fail fast with a clear message when the database is unreachable
try {
  await pool.query('SELECT 1')
} catch (error) {
  console.error(`Cannot connect to the database at ${config.db.host}:${config.db.port}`)
  console.error(error.message)
  process.exit(1)
}

const app = createApp({ repo: createMysqlRepository(pool), config })

const server = app.listen(config.port, (error) => {
  if (error) throw error
  console.log(`API listening on port ${config.port}${config.demo ? ' (demo mode)' : ''}`)
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close()
    pool.end().finally(() => process.exit(0))
  })
}
