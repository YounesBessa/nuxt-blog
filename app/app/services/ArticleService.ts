import type { ApiData, Article, ArticleInput } from '../types/api'

/** Calls the /articles endpoints of the API. Every response is unwrapped from `{ data }`. */
export default class ArticleService {
  fetch: typeof $fetch

  constructor(fetch: typeof $fetch) {
    this.fetch = fetch
  }

  async getAll(params: { author?: number } = {}): Promise<Article[]> {
    const res = await this.fetch<ApiData<Article[]>>('/articles', {
      query: params,
    })
    return res.data
  }

  async getById(id: number | string): Promise<Article> {
    const res = await this.fetch<ApiData<Article>>(`/articles/${id}`)
    return res.data
  }

  async create(article: ArticleInput): Promise<Article> {
    const res = await this.fetch<ApiData<Article>>('/articles', {
      method: 'POST',
      body: article,
    })
    return res.data
  }

  async update(id: number | string, article: ArticleInput): Promise<Article> {
    const res = await this.fetch<ApiData<Article>>(`/articles/${id}`, {
      method: 'PUT',
      body: article,
    })
    return res.data
  }

  async delete(id: number | string): Promise<void> {
    await this.fetch(`/articles/${id}`, { method: 'DELETE' })
  }
}
