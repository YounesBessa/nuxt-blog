// eslint-disable-next-line import/named
import { NuxtAxiosInstance } from "@nuxtjs/axios";
import Article from "../models/Article";

// The API (nuxt-blog-api) wraps results as { data: { data: rows } } for reads
// and { data: insertedArticle } for creation.
export default class ArticleService {
    axios: NuxtAxiosInstance

    constructor($axios: NuxtAxiosInstance) {
        this.axios = $axios;
    }

    async getAll(): Promise<Article[]> {
        const res = await this.axios.$get('/articles/getArticle');
        return res.data.data;
    }

    async getById(id: number | string): Promise<Article | undefined> {
        const res = await this.axios.$get(`/articles/get/single/article/${id}`);
        return res.data.data[0];
    }

    async create(article: Article): Promise<Article> {
        const res = await this.axios.$post('/articles/createArticle', article);
        return res.data;
    }

    update(id: number | string, article: Article): Promise<unknown> {
        return this.axios.$put(`/articles/update/single/article/${id}`, article)
    }

    delete(id: number | string): Promise<unknown> {
        return this.axios.$delete(`/articles/delete/single/article/${id}`)
    }
}
