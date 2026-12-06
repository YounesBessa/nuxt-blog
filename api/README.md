# nuxt-blog-api

A small REST API for a blog, written with Express and MySQL. It is the back end of
[nuxt-blog-app](https://github.com/YounesBessa/nuxt-blog-app), a Nuxt 2 front end that lists, shows and creates articles.

> School project (March 2023), written as a class exercise. It is a learning project, not production code.

## Features

- CRUD on articles (`title`, `author`, `content`, `date`)
- Basic user endpoints: register, login check, list users, get a user by id
- CORS enabled so the Nuxt front end (on another port) can call it

## Tech stack

- Node.js 22+ and [Express 5](https://expressjs.com/)
- [mysql2](https://www.npmjs.com/package/mysql2) driver (callback API, one shared connection). It replaced the unmaintained `mysql` package, which cannot log in to MySQL 8+ default accounts.
- `body-parser`, `cors`, `dotenv`
- `node --watch` for development (auto-reload, no nodemon)

## Project structure

```
index.js                     Express app: middleware, routes, port
config/mysql.js              MySQL connection (configured from env vars)
Models/Article.mysql.js      SQL queries for the `article` table
Models/User.mysql.js         SQL queries for the `user` table
controllers/                 Request handlers (article, user)
routes/article.js            /articles/* routes
routes/user.js               /auth/* routes
schema.sql                   Database schema (derived from the models)
.env.example                 Environment variables template
```

## API

Base URL: `http://localhost:4000`

| Method | Path | Description |
| ------ | ---- | ----------- |
| GET    | `/articles/getArticle` | List all articles. Response: `{ data: { data: Article[] } }` |
| GET    | `/articles/get/single/article/:id` | One article. Response: `{ data: { data: [Article] } }` (empty array if not found) |
| POST   | `/articles/createArticle` | Create an article from `{ title, author, content, date }`. Response: `{ data: Article }` with the new `id` |
| PUT    | `/articles/update/single/article/:id` | Update all fields of an article |
| DELETE | `/articles/delete/single/article/:id` | Delete an article |
| POST   | `/auth/register` | Create a user from `{ username, password }` |
| PUT    | `/auth/login` | Check `{ username, password }`. Response: `{ logged: boolean }` |
| GET    | `/auth/all` | List all users |
| GET    | `/auth/getUser/:id` | One user. Response: `{ res: [User] }` |

## Environment variables

Copy `.env.example` to `.env` and adjust it:

| Variable | Default | Description |
| -------- | ------- | ----------- |
| `PORT` | `4000` | HTTP port (the front end expects 4000) |
| `DB_HOST` | `localhost` | MySQL host |
| `DB_PORT` | `3306` | MySQL port |
| `DB_USER` | `root` | MySQL user |
| `DB_PASSWORD` | *(empty)* | MySQL password |
| `DB_NAME` | `blog3bci` | Database name |
| `DB_ALLOW_PUBLIC_KEY_RETRIEVAL` | `false` | Set to `true` when the MySQL 8+ account uses `caching_sha2_password` (the default) and the connection is not TLS: it lets the driver fetch the server RSA key. Fine for a local database; not needed for MariaDB or `mysql_native_password` accounts |

## Getting started

Requirements: Node.js 22 or newer (current LTS; tested with Node 24) and a running MySQL (or MariaDB) server. Tested with MySQL 8.4. Dependencies were upgraded to their latest versions in December 2026; `npm audit` reports 0 vulnerabilities.

```bash
# 1. Create the database and tables
mysql -u root -p < schema.sql

# 2. Install dependencies
npm install

# 3. Configure the connection
cp .env.example .env   # then edit .env

# 4. Run
npm run dev            # node --watch (auto-reload)
npm start              # plain node
```

The server logs `Bien connecte à la BDD` once connected to MySQL. If the database is unreachable, the process stops with the connection error.

## Limitations

- **Passwords are stored and compared in plain text**, and `GET /auth/all` / `GET /auth/getUser/:id` return them. There is no session, token or role check: any client can call every route, including update and delete. Do not deploy this as is.
- No input validation: missing fields are passed straight to MySQL.
- `role` exists in the `user` table but is never set or used.
- Endpoint names and response shapes are inconsistent (e.g. `{ data: { data: ... } }` vs `{ res: ... }`), and the code has French log and error messages. They were kept so that the front end keeps working.
- No tests.
