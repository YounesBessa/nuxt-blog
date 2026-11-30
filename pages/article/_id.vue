<template>
  <div>
    <h1>Article n°{{ article.id }}</h1>

    <div>
      <h2> Titre: {{ article.title }}</h2>
      <p> {{ article.content }}</p>
      <span>Auteur: {{ article.author }}</span>
    </div>

    <NuxtLink to="/article">Retour à la liste</NuxtLink>
  </div>
</template>

<script lang="ts">
import Vue from 'vue'
import Article from '~/plugins/models/Article'

export default Vue.extend({
  name: 'ArticleDetailPage',
  async asyncData({ $services, params, error }) {
    const article = await $services.articles.getById(params.id)
    if (!article) {
      return error({ statusCode: 404, message: 'Article introuvable' })
    }
    return { article }
  },
  data(): { article: Article } {
    return {
      article: new Article(),
    }
  },
})
</script>
