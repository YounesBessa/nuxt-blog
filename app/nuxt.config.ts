import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',

  devtools: { enabled: false },

  modules: ['@nuxt/eslint'],

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
  },

  app: {
    head: {
      title: 'Nuxt Blog',
      titleTemplate: '%s · Nuxt Blog',
      htmlAttrs: {
        lang: 'en',
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'A small blog: read articles, write your own, edit and delete them.',
        },
        { name: 'format-detection', content: 'telephone=no' },
      ],
      link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }],
    },
  },

  runtimeConfig: {
    // URL used by the Nuxt server (SSR) to reach the API, e.g. http://api:4000 in Docker.
    // Override with NUXT_API_URL_SERVER. Falls back to the public URL when empty.
    apiUrlServer: '',
    public: {
      // URL used by the browser. Override at runtime with NUXT_PUBLIC_API_URL.
      apiUrl: 'http://localhost:4000',
      // Shows the demo banner (demo account, nightly reset). Set NUXT_PUBLIC_DEMO=true.
      demo: false,
    },
  },

  // Old URLs of the 2023 version
  routeRules: {
    '/article': { redirect: '/' },
    '/article/add': { redirect: '/article/new' },
  },

  devServer: {
    port: 3000,
  },
})
