# nuxt-blog-app

A small blog front end built with Nuxt 4, Vue 3 and TypeScript. It lists articles, shows a single article and lets you add a new one.
All data comes from [nuxt-blog-api](https://github.com/YounesBessa/nuxt-blog-api), an Express + MySQL REST API.

> School project (March 2023), written as a class exercise. It is a learning project, not production code.
> Originally written with Nuxt 2 / Vue 2, migrated to Nuxt 4 / Vue 3 in December 2026 (Nuxt 2 and Vue 2 are end-of-life).

## Features

- **Article list** (`/article`): titles and authors, each linking to its detail page
- **Article detail** (`/article/:id`): title, content and author; unknown ids show a 404 page
- **Add an article** (`/article/add`): form with title, content, author and date, sent to the API, then redirects to the new article
- Server-side rendering: pages fetch their data with `useAsyncData`

The API also has update, delete and user (register / login) endpoints. The service layer covers them (`ArticleService.update/delete`, `UserService`), but there are no pages for them yet.

## Tech stack

- [Nuxt 4](https://nuxt.com/) (Vue 3, Vite, Nitro) with TypeScript (`<script setup lang="ts">`)
- Nuxt's built-in `$fetch` (ofetch) for HTTP calls
- ESLint 10 ([`@nuxt/eslint`](https://eslint.nuxt.com/), flat config) + Prettier 3
- `vue-tsc` for type checking

## Project structure

```
app/
  app.vue                  Root component (renders the current page)
  error.vue                Error page (404 / API errors)
  pages/
    index.vue              Home page
    article/index.vue      Article list
    article/[id].vue       Article detail
    article/add.vue        Add-article form
  plugins/services.ts      Provides `$services` (articles, users) via `useNuxtApp()`
  services/                ArticleService, UserService: wrappers around the API endpoints
  models/                  Article and User TypeScript classes
  components/              Vue components (auto-imported)
public/                    Static files (favicon)
nuxt.config.ts             Nuxt config (head, runtime config)
eslint.config.mjs          ESLint flat config
```

## Configuration

| Variable              | Default                 | Description                                                                                                                  |
| --------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `NUXT_PUBLIC_API_URL` | `http://localhost:4000` | Base URL of nuxt-blog-api (`runtimeConfig.public.apiUrl`). Read at runtime, used both on the server (SSR) and in the browser |

It replaces the `API_URL` variable of the Nuxt 2 version. You can put it in a `.env` file at the project root (loaded by `nuxt dev`; not committed).
For a production build, set it in the environment of `node .output/server/index.mjs`.

## Getting started

Requirements: Node.js `^22.22.3`, `^24.15.0` or `>=26` (the range supported by Nuxt 4.7), and a running instance of
[nuxt-blog-api](https://github.com/YounesBessa/nuxt-blog-api) (which needs MySQL).

```bash
npm install

# development server with hot reload on http://localhost:3000
npm run dev

# production build, then run it
npm run build
npm start            # node .output/server/index.mjs (PORT=3000 by default)
```

To point to another API: `NUXT_PUBLIC_API_URL=http://my-api:4000 npm run dev`.

Other scripts:

| Script              | Description                                             |
| ------------------- | ------------------------------------------------------- |
| `npm run preview`   | Preview the production build locally                    |
| `npm run generate`  | Pre-render the site (static output in `.output/public`) |
| `npm run typecheck` | Type check with `vue-tsc` (`nuxt typecheck`)            |
| `npm run lint`      | ESLint + Prettier check                                 |
| `npm run lintfix`   | Fix ESLint and Prettier issues                          |

## Limitations

- Without the API running, the article pages show the error page (the home page still works).
- There is no UI for editing or deleting articles, nor for registration and login.
- Minimal markup and no styling. The home page uses Tailwind class names, but Tailwind is not installed.
- No tests.
