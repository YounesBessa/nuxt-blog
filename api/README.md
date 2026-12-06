# nuxt-blog API

REST API of [nuxt-blog](../README.md): articles, accounts and JWT authentication.
Express 5 + MySQL / MariaDB. See the root README for the overview and the Docker demo.

## Run it

```bash
cp .env.example .env     # set DB_* and JWT_SECRET
npm install
npm run migrate          # create / upgrade the tables (also hashes legacy plain-text passwords)
npm run seed             # demo authors and articles (demo / demo-password)
npm run dev              # http://localhost:4000, auto-reload
npm test                 # Vitest + Supertest, in-memory repository (no database needed)
```

`npm run reset` drops the tables, migrates and seeds again (for the nightly demo reset).

## Endpoints

Successful responses are `{ "data": ... }`; errors are `{ "error": { "message", "details"? } }`
(`details` lists invalid fields for 400 responses). Authenticated routes need
`Authorization: Bearer <token>`, where the token comes from register or login.

| Method | Path | Auth | Description |
| ------ | ---- | ---- | ----------- |
| GET    | `/articles` | – | All articles, newest first. `?author=<userId>` filters by author |
| GET    | `/articles/:id` | – | One article (404 if missing) |
| POST   | `/articles` | user | Create `{ title, content, date? }`; the author is the logged-in user. 201 |
| PUT    | `/articles/:id` | owner or admin | Update `{ title, content, date? }` |
| DELETE | `/articles/:id` | owner or admin | Delete. 204 |
| POST   | `/auth/register` | – | `{ username, password, displayName? }` → `{ user, token }`. 201. Rate limited |
| POST   | `/auth/login` | – | `{ username, password }` → `{ user, token }`. Rate limited |
| GET    | `/auth/me` | user | The logged-in user |
| GET    | `/users` | admin | All users |
| GET    | `/users/:id` | – | Public author profile |
| GET    | `/health` | – | `{ status: "ok", demo }` |

Article: `{ id, title, content, date: "YYYY-MM-DD", author, authorId }`.
User: `{ id, username, displayName, role: "author" | "admin" }` (passwords are never returned).

Validation (zod): username 3–30 characters (`a-z A-Z 0-9 . _ -`), password 8–72 characters,
title 3–200 characters, content 20–20,000 characters, date `YYYY-MM-DD`.

## Upgrading a 2023 database

The first version stored passwords in plain text, had no `user_id` on articles and an unused
`role` column. `npm run migrate` upgrades such a database in place: it adds the new columns, sets
the `author` role, hashes every plain-text password with bcrypt (users keep their password) and
links old articles to the account whose username matches their free-text `author`. Set
`DB_NAME=blog3bci` to point it at the old database. Admins are promoted in SQL:
`UPDATE user SET role = 'admin' WHERE username = '...'`.

## Code

```
src/app.js                  createApp({ repo, config }): middleware, routes, error handler
src/server.js               Entry point: MySQL pool + app.listen
src/config.js               Environment variables
src/auth.js                 bcrypt, JWT, authenticate / requireRole, ownership rule
src/validation.js           zod schemas
src/routes/                 articles, auth, users
src/repositories/mysql.js   SQL queries (mysql2 pool)
src/repositories/memory.js  Same interface in memory, used by the tests
scripts/                    migrate, seed (+ seed-data), reset
test/                       Vitest + Supertest
```
