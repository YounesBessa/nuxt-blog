import ArticleService from '../services/ArticleService'
import UserService from '../services/UserService'

export interface Services {
  articles: ArticleService
  users: UserService
}

// Provides `$services` (articles, users) to the app, like the Nuxt 2
// `inject('services', ...)` plugin did. All calls go to nuxt-blog-api.
export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const api = $fetch.create({ baseURL: config.public.apiUrl })

  const services: Services = {
    articles: new ArticleService(api),
    users: new UserService(api),
  }

  return {
    provide: { services },
  }
})
