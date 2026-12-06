<template>
  <article
    class="group card relative p-6 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
  >
    <div class="flex items-center gap-2 text-sm text-slate-500">
      <AuthorAvatar :name="article.author" />
      <span class="font-medium text-slate-700">{{ article.author }}</span>
      <span aria-hidden="true">·</span>
      <time :datetime="article.date">{{ formatDate(article.date) }}</time>
    </div>
    <h2
      class="mt-3 font-serif text-xl leading-snug font-semibold text-slate-900 group-hover:text-indigo-700"
    >
      <NuxtLink
        :to="`/article/${article.id}`"
        class="after:absolute after:inset-0"
      >
        {{ article.title }}
      </NuxtLink>
    </h2>
    <p class="mt-2 leading-relaxed text-slate-600">
      {{ excerpt(article.content) }}
    </p>
    <p class="mt-4 text-sm text-slate-400">
      {{ readingTime(article.content) }}
    </p>
  </article>
</template>

<script setup lang="ts">
import type { Article } from '~/types/api'
import { excerpt, formatDate, readingTime } from '~/utils/format'

defineProps<{ article: Article }>()
</script>
