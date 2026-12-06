<template>
  <div>
    <h1>Article n°{{ article.id }}</h1>

    <div>
      <h2>Titre: {{ article.title }}</h2>
      <p>{{ article.content }}</p>
      <span>Auteur: {{ article.author }}</span>
    </div>

    <NuxtLink to="/article">Retour à la liste</NuxtLink>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'ArticleDetailPage' })

const route = useRoute()
const { $services } = useNuxtApp()

const { data, error } = await useAsyncData(
  () => `article-${route.params.id}`,
  () => $services.articles.getById(route.params.id as string),
)

// Like Nuxt 2 asyncData: a failed request shows the error page.
if (error.value) {
  throw createError({
    statusCode: error.value.statusCode,
    message: error.value.message,
    fatal: true,
  })
}
if (!data.value) {
  throw createError({
    statusCode: 404,
    message: 'Article introuvable',
    fatal: true,
  })
}

const article = computed(() => data.value!)
</script>
