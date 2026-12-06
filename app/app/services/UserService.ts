import type { ApiData, RegisterInput, Session, User } from '../types/api'

/** Calls the /auth endpoints of the API. */
export default class UserService {
  fetch: typeof $fetch

  constructor(fetch: typeof $fetch) {
    this.fetch = fetch
  }

  async login(username: string, password: string): Promise<Session> {
    const res = await this.fetch<ApiData<Session>>('/auth/login', {
      method: 'POST',
      body: { username, password },
    })
    return res.data
  }

  async register(input: RegisterInput): Promise<Session> {
    const res = await this.fetch<ApiData<Session>>('/auth/register', {
      method: 'POST',
      body: input,
    })
    return res.data
  }

  /** The user owning the token sent in the Authorization header. */
  async me(): Promise<User> {
    const res = await this.fetch<ApiData<User>>('/auth/me')
    return res.data
  }
}
