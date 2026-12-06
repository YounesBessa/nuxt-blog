import type User from '../models/User'

export default class UserService {
  fetch: typeof $fetch

  constructor(fetch: typeof $fetch) {
    this.fetch = fetch
  }

  login(username: string, password: string): Promise<{ logged: boolean }> {
    return this.fetch<{ logged: boolean }>('/auth/login', {
      method: 'PUT',
      body: { username, password },
    })
  }

  register(user: User): Promise<User> {
    return this.fetch<User>('/auth/register', {
      method: 'POST',
      body: user,
    })
  }
}
