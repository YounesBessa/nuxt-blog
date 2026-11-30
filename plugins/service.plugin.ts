import { Plugin } from '@nuxt/types';
import ArticleService from "./services/ArticleService"
import UserService from "./services/UserService"

interface Services {
    articles: ArticleService,
    users: UserService
}

declare module '@nuxt/types' {
    interface Context {
        $services: Services
    }
}

declare module 'vue/types/vue' {
    interface Vue {
        $services: Services
    }
}

const services: Plugin = ({ $axios }, inject) => {
    const services: Services = {
        articles: new ArticleService($axios),
        users: new UserService($axios)
    }

    inject('services', services)
}

export default services
