// Wipes the blog tables, recreates them and loads the demo data.
// Meant to be run nightly on the demo server. Usage: npm run reset
import { migrate } from './migrate.js'
import { run } from './db.js'
import { seed } from './seed.js'

await run(async (conn, config) => {
  await conn.query('DROP TABLE IF EXISTS article, `user`')
  console.log('Dropped tables article and user')
  await migrate(conn, config)
  await seed(conn, config)
})
