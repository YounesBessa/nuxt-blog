import type Article from '../models/Article'

// The API (nuxt-blog-api) wraps results as { data: { data: rows } } for reads
// and { data: insertedArticle } for creation.
export default class ArticleService {
  fetch: typeof $fetch

  constructor(fetch: typeof $fetch) {
    this.fetch = fetch
  }

  async getAll(): Promise<Article[]> {
    const res = await this.fetch<{ data: { data: Article[] } }>(
      '/articles/getArticle',
    )
    return res.data.data
  }

  async getById(id: number | string): Promise<Article | undefined> {
    const res = await this.fetch<{ data: { data: Article[] } }>(
      `/articles/get/single/article/${id}`,
    )
    return res.data.data[0]
  }

  async create(article: Article): Promise<Article> {
    const res = await this.fetch<{ data: Article }>('/articles/createArticle', {
      method: 'POST',
      body: article,
    })
    return res.data
  }

  update(id: number | string, article: Article): Promise<unknown> {
    return this.fetch(`/articles/update/single/article/${id}`, {
      method: 'PUT',
      body: article,
    })
  }

  delete(id: number | string): Promise<unknown> {
    return this.fetch(`/articles/delete/single/article/${id}`, {
      method: 'DELETE',
    })
  }
}
