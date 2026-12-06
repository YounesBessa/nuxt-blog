import ArticleService from '../services/ArticleService'
import UserService from '../services/UserService'

export interface Services {
  articles: ArticleService
  users: UserService
}

// Provides `$services` (articles, users) to the app. All calls go to the API, with the
// login token (stored in a cookie) sent as `Authorization: Bearer <token>`.
export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const token = useAuthToken()

  const baseURL = import.meta.server
    ? config.apiUrlServer || config.public.apiUrl
    : config.public.apiUrl

  const api = $fetch.create({
    baseURL,
    onRequest({ options }) {
      if (token.value)
        options.headers.set('Authorization', `Bearer ${token.value}`)
    },
  }) as typeof $fetch

  const services: Services = {
    articles: new ArticleService(api),
    users: new UserService(api),
  }

  return {
    provide: { services },
  }
})
