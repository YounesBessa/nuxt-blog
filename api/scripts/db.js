import { readFile } from 'node:fs/promises'
import mysql from 'mysql2/promise'
import { loadConfig } from '../src/config.js'

/** Opens a single connection for the maintenance scripts, creating the database if needed. */
export async function connect() {
  const config = loadConfig({ ...process.env, JWT_SECRET: process.env.JWT_SECRET || 'unused' })
  const { database, ...server } = config.db
  const conn = await mysql.createConnection({ ...server, multipleStatements: true })
  await conn.query(
    `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  )
  await conn.changeUser({ database })
  return { conn, config }
}

export const readSchema = () => readFile(new URL('../schema.sql', import.meta.url), 'utf8')

/** Runs `main(conn, config)` and exits with a non-zero code on failure. */
export async function run(main) {
  let conn
  try {
    const ctx = await connect()
    conn = ctx.conn
    await main(conn, ctx.config)
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  } finally {
    await conn?.end()
  }
}
