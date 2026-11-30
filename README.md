# nuxt-blog-app

A small blog front end built with Nuxt 2 and TypeScript. It lists articles, shows a single article and lets you add a new one.
All data comes from [nuxt-blog-api](https://github.com/YounesBessa/nuxt-blog-api), an Express + MySQL REST API.

> School project (March 2023), written as a class exercise. It is a learning project, not production code.

## Features

- **Article list** (`/article`): titles and authors, each linking to its detail page
- **Article detail** (`/article/:id`): title, content and author; unknown ids show a 404 page
- **Add an article** (`/article/add`): form with title, content, author and date, sent to the API, then redirects to the new article
- Server-side rendering: pages fetch their data in `asyncData`

The API also has update, delete and user (register / login) endpoints. The service layer covers them (`ArticleService.update/delete`, `UserService`), but there are no pages for them yet.

## Tech stack

- [Nuxt 2](https://v2.nuxt.com/) (Vue 2.7) with `@nuxt/typescript-build`
- [`@nuxtjs/axios`](https://axios.nuxtjs.org/) for HTTP calls
- ESLint + Prettier

## Project structure

```
pages/
  index.vue              Home page
  article/index.vue      Article list
  article/_id.vue        Article detail
  article/add.vue        Add-article form
plugins/
  service.plugin.ts      Injects `$services` (articles, users) into the Nuxt context and components
  services/              ArticleService, UserService: wrappers around the API endpoints
  models/                Article and User TypeScript classes
nuxt.config.js           Nuxt config (axios base URL, plugins)
```

## Configuration

| Variable | Default | Description |
| -------- | ------- | ----------- |
| `API_URL` | `http://localhost:4000` | Base URL of nuxt-blog-api (read by `@nuxtjs/axios`, which overrides `axios.baseURL` in `nuxt.config.js`) |

## Getting started

Requirements: Node.js and a running instance of [nuxt-blog-api](https://github.com/YounesBessa/nuxt-blog-api) (which needs MySQL).

```bash
npm install

# development server with hot reload on http://localhost:3000
npm run dev

# production build
npm run build
npm start
```

To point to another API: `API_URL=http://my-api:4000 npm run dev`.

## Limitations

- Without the API running, every page except the home page fails to load.
- There is no UI for editing or deleting articles, nor for registration and login.
- Minimal markup and no styling. The home page uses Tailwind class names, but Tailwind is not installed.
- No tests.
