# Nuxt Blog

A small blogging site: read articles, create an account, then write, edit and delete your own posts.

**Live demo:** https://nuxt-blog.demo.younesbessa.com (demo account in “Run it locally”, data resets nightly)

![Home page with the list of articles](docs/screenshots/home.png)

> School project (2023), written as a class exercise; reworked as a personal project in 2026
> (Nuxt 4 migration, security, tests, UI).

## Features

- Browse the latest articles and read each one on its own page
- Sign up and log in; your session survives page reloads
- Write, edit and delete your own articles (admins can moderate any article)
- Clear messages for empty lists, missing articles, invalid forms and an unreachable server
- Responsive layout for desktop and mobile

## Tech stack

**Nuxt 4 · Vue 3 · TypeScript · Tailwind CSS 4 · Node.js 24 · Express 5 · MariaDB / MySQL · Vitest**

## Run it locally

With Docker, one command starts the database, the API and the site with demo data:

```bash
docker compose -f compose.demo.yaml up -d --build
```

Open http://localhost:3000 and log in with **demo / demo-password**.
Reset the demo data at any time (e.g. nightly with cron):
`docker compose -f compose.demo.yaml exec -T api node scripts/reset.js`.

Without Docker: see [api/README.md](api/README.md) and [app/README.md](app/README.md)
(`npm install && npm run dev` in each folder, with a local MySQL or MariaDB).

## How it works

```
Browser ──► app/ (Nuxt 4, server-side rendering) ──► api/ (Express 5 REST API) ──► MariaDB
   └───────────── calls the API directly after the first page load ──┘
```

The API stores passwords as bcrypt hashes and returns a signed token (JWT) at login. The site keeps
that token in a cookie and sends it with each request; the API checks it, and only lets the author
or an admin change an article. Every request body is validated (zod), and every response has the
same shape: `{ data }` or `{ error: { message } }`. Logins and sign-ups are rate limited.

<details><summary>Screenshots</summary>

| Article | Editor | Mobile |
| ------- | ------ | ------ |
| ![Article page](docs/screenshots/article.png) | ![Article editor](docs/screenshots/editor.png) | ![Home page on mobile](docs/screenshots/mobile.png) |

</details>

<details><summary>Project structure</summary>

```
api/                    REST API (Express 5, mysql2)
  src/                  app, auth (bcrypt + JWT), validation (zod), routes, repositories
  scripts/              migrate (also upgrades the 2023 schema), seed, reset
  test/                 Vitest + Supertest (in-memory repository, no database needed)
  schema.sql            Tables
app/                    Website (Nuxt 4)
  app/pages/            home, article, new/edit article, login, register
  app/components/       article card, article form, status panels
  app/composables/      useAuth (token cookie + current user), useFlash
  app/services/         API calls
  test/                 Vitest unit and component tests
compose.demo.yaml       MariaDB + API + app, with demo data
docs/screenshots/       README images
```

</details>

<details><summary>Configuration</summary>

`compose.demo.yaml` reads these optional variables (see [.env.example](.env.example)):

| Variable | Default | Description |
| -------- | ------- | ----------- |
| `APP_PORT` / `API_PORT` | `3000` / `4000` | Published ports |
| `APP_URL` | `http://localhost:3000` | Site URL, allowed by the API's CORS |
| `PUBLIC_API_URL` | `http://localhost:4000` | API URL used by the browser |
| `DB_PASSWORD` | `blog-demo-password` | Database user password |
| `JWT_SECRET` | demo value | Secret used to sign login tokens: set a long random value |
| `TRUST_PROXY` | `0` | Number of reverse proxies in front of the API (for rate limiting) |

The API and the site have their own variables: [api/.env.example](api/.env.example)
(database, `JWT_SECRET`, rate limits, `APP_DEMO`) and [app/.env.example](app/.env.example)
(`NUXT_PUBLIC_API_URL`, `NUXT_API_URL_SERVER`, `NUXT_PUBLIC_DEMO`).

</details>

## Team & credits

Written by [Younes Bessa](https://github.com/YounesBessa). This repository merges the former
`nuxt-blog-api` and `nuxt-blog-app` repositories; their full Git history is kept in `api/` and `app/`.
