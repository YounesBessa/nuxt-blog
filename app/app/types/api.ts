// Shapes returned by the API (see api/README.md)

export interface Article {
  id: number
  title: string
  content: string
  /** YYYY-MM-DD */
  date: string
  author: string
  /** null for articles written before accounts existed */
  authorId: number | null
}

export interface ArticleInput {
  title: string
  content: string
  date?: string
}

export type Role = 'author' | 'admin'

export interface User {
  id: number
  username: string
  displayName: string
  role: Role
}

export interface Session {
  user: User
  token: string
}

export interface RegisterInput {
  username: string
  password: string
  displayName?: string
}

/** Every successful response is `{ data }` */
export interface ApiData<T> {
  data: T
}

/** Every error response is `{ error: { message, details? } }` */
export interface ApiErrorBody {
  error: {
    message: string
    details?: { field: string | null; message: string }[]
  }
}
