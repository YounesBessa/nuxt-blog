<template>
  <div>
    <h1>Liste des articles</h1>
    <NuxtLink to="/article/add">Ajouter un article</NuxtLink>
    <ul>
      <li v-for="article in articles" :key="article.id">
        <NuxtLink :to="'/article/' + article.id">
          <span
            >{{ article.title }}, par <i>{{ article.author }}</i>
          </span>
        </NuxtLink>
      </li>
    </ul>
    <NuxtLink to="/">Accueil</NuxtLink>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'ArticlePage' })

const { $services } = useNuxtApp()

const { data: articles, error } = await useAsyncData(
  'articles',
  () => $services.articles.getAll(),
  { default: () => [] },
)

// Like Nuxt 2 asyncData: a failed request shows the error page.
if (error.value) {
  throw createError({
    statusCode: error.value.statusCode,
    message: error.value.message,
    fatal: true,
  })
}
</script>
