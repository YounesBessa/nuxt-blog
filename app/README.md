# nuxt-blog website

Nuxt 4 front end of [nuxt-blog](../README.md). See the root README for the overview and the Docker demo.

## Run it

Requirements: Node.js 22.22+ / 24.15+ and the API running (see [../api/README.md](../api/README.md)).

```bash
npm install
cp .env.example .env    # optional: API URL, demo banner
npm run dev             # http://localhost:3000
```

| Script                             | Description                                            |
| ---------------------------------- | ------------------------------------------------------ |
| `npm run build` / `npm start`      | Production build, then `node .output/server/index.mjs` |
| `npm test`                         | Vitest: utilities, services and a component            |
| `npm run typecheck`                | `vue-tsc`                                              |
| `npm run lint` / `npm run lintfix` | ESLint + Prettier                                      |

## Configuration

Read at runtime (no rebuild needed):

| Variable              | Default                 | Description                                                                 |
| --------------------- | ----------------------- | --------------------------------------------------------------------------- |
| `NUXT_PUBLIC_API_URL` | `http://localhost:4000` | API URL used by the browser                                                 |
| `NUXT_API_URL_SERVER` | _(public URL)_          | API URL used during server-side rendering, e.g. `http://api:4000` in Docker |
| `NUXT_PUBLIC_DEMO`    | `false`                 | Shows the demo banner and the demo account on the login page                |

## Pages

| Route                               | Page                                                                                        |
| ----------------------------------- | ------------------------------------------------------------------------------------------- |
| `/`                                 | Article list (empty and error states)                                                       |
| `/article/:id`                      | Article, with Edit / Delete for its author or an admin; "not found" state with a 404 status |
| `/article/new`, `/article/:id/edit` | Article form (logged-in users; edit only for the author or an admin)                        |
| `/login`, `/register`               | Authentication; `?redirect=` brings the user back to where they were                        |

The login token is stored in the `nblog_token` cookie (SameSite=Lax, Secure on HTTPS) so that
server-side rendering knows the user; it is sent to the API as `Authorization: Bearer <token>`.
The old routes `/article` and `/article/add` redirect to `/` and `/article/new`.
