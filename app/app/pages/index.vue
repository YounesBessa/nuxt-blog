<template>
  <div>
    <section class="mb-10 max-w-2xl">
      <p class="text-sm font-semibold tracking-wide text-indigo-600 uppercase">
        The blog
      </p>
      <h1
        class="mt-2 font-serif text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl"
      >
        Stories, notes and tutorials
      </h1>
      <p class="mt-4 text-lg leading-relaxed text-slate-600">
        Articles written by the community about web development, travel and
        everyday life.
        <template v-if="!loggedIn">
          <NuxtLink
            to="/register"
            class="font-medium text-indigo-600 hover:underline"
            >Create an account</NuxtLink
          >
          to write your own.
        </template>
      </p>
    </section>

    <StatusPanel
      v-if="error"
      variant="error"
      title="The articles could not be loaded"
      :description="errorMessage(error)"
    >
      <button
        type="button"
        class="btn-secondary"
        :disabled="status === 'pending'"
        @click="refresh()"
      >
        Try again
      </button>
    </StatusPanel>

    <StatusPanel
      v-else-if="articles.length === 0"
      title="No articles yet"
      description="Nothing has been published so far. Be the first to write something!"
    >
      <NuxtLink
        :to="loggedIn ? '/article/new' : '/register'"
        class="btn-primary"
      >
        Write the first article
      </NuxtLink>
    </StatusPanel>

    <template v-else>
      <p class="mb-4 text-sm text-slate-500">
        {{ articles.length }}
        {{ articles.length === 1 ? 'article' : 'articles' }}
      </p>
      <div class="grid gap-5 md:grid-cols-2">
        <ArticleCard
          v-for="article in articles"
          :key="article.id"
          :article="article"
        />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'IndexPage' })
useHead({
  title: 'Home',
  titleTemplate: 'Nuxt Blog · Stories, notes and tutorials',
})

const { $services } = useNuxtApp()
const { loggedIn } = useAuth()

const {
  data: articles,
  error,
  status,
  refresh,
} = await useAsyncData('articles', () => $services.articles.getAll(), {
  default: () => [],
})
</script>
