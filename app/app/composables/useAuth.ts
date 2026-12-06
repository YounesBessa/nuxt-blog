import type { Article, RegisterInput, Session, User } from '~/types/api'

const TOKEN_COOKIE = 'nblog_token'

/** Login token, kept in a cookie so server-side rendering also knows who is logged in. */
export function useAuthToken() {
  return useCookie<string | null>(TOKEN_COOKIE, {
    sameSite: 'lax',
    // Secure on HTTPS sites; plain HTTP stays possible for local demos
    secure: import.meta.client
      ? location.protocol === 'https:'
      : !import.meta.dev,
    maxAge: 60 * 60 * 24 * 7, // same lifetime as the API token (JWT_EXPIRES_IN)
    default: () => null,
  })
}

/** Current user (null when logged out) with login / register / logout helpers. */
export function useAuth() {
  const token = useAuthToken()
  const user = useState<User | null>('auth-user', () => null)
  const { $services } = useNuxtApp()

  function setSession(session: Session) {
    token.value = session.token
    user.value = session.user
  }

  async function login(username: string, password: string) {
    setSession(await $services.users.login(username, password))
  }

  async function register(input: RegisterInput) {
    setSession(await $services.users.register(input))
  }

  function logout() {
    token.value = null
    user.value = null
  }

  /** Loads the user from the token (called once by the auth plugin). */
  async function restore() {
    if (!token.value || user.value) return
    try {
      user.value = await $services.users.me()
    } catch (error) {
      // An expired or invalid token is dropped; other errors (API down) keep it for later.
      if (errorStatus(error) === 401) token.value = null
    }
  }

  /** Authors may change their own articles, admins any article (same rule as the API). */
  function canEdit(article: Pick<Article, 'authorId'> | null | undefined) {
    if (!user.value || !article) return false
    return user.value.role === 'admin' || article.authorId === user.value.id
  }

  return {
    user: readonly(user),
    loggedIn: computed(() => !!user.value),
    login,
    register,
    logout,
    restore,
    canEdit,
  }
}
