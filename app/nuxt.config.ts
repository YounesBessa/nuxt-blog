// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',

  devtools: { enabled: false },

  modules: ['@nuxt/eslint'],

  app: {
    // Global page headers
    head: {
      title: 'nuxt-blog-app',
      htmlAttrs: {
        lang: 'en',
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: '' },
        { name: 'format-detection', content: 'telephone=no' },
      ],
      link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }],
    },
  },

  runtimeConfig: {
    public: {
      // Base URL of nuxt-blog-api. Override at runtime with NUXT_PUBLIC_API_URL.
      apiUrl: 'http://localhost:4000',
    },
  },

  devServer: {
    port: 3000,
  },
})
