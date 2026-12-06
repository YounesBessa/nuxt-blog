<template>
  <div class="mx-auto max-w-3xl">
    <h1 class="font-serif text-3xl font-bold tracking-tight text-slate-900">
      New article
    </h1>
    <p class="mt-2 mb-8 text-slate-500">
      It will be published under your name, {{ user?.displayName }}.
    </p>
    <ArticleForm
      submit-label="Publish"
      :pending="pending"
      :error="error"
      :server-errors="serverErrors"
      @submit="create"
    />
  </div>
</template>

<script setup lang="ts">
import type { ArticleInput } from '~/types/api'

defineOptions({ name: 'NewArticlePage' })
definePageMeta({ middleware: 'auth' })
useHead({ title: 'New article' })

const { $services } = useNuxtApp()
const { user } = useAuth()
const flash = useFlash()

const pending = ref(false)
const error = ref('')
const serverErrors = ref<Record<string, string>>({})

async function create(input: ArticleInput) {
  pending.value = true
  error.value = ''
  serverErrors.value = {}
  try {
    const created = await $services.articles.create(input)
    flash.show('Your article is published.', `/article/${created.id}`)
    await navigateTo(`/article/${created.id}`)
  } catch (e) {
    serverErrors.value = fieldErrors(e)
    // Field errors are shown next to each field
    error.value = Object.keys(serverErrors.value).length
      ? 'Please correct the highlighted fields.'
      : errorMessage(e, 'The article could not be published.')
  } finally {
    pending.value = false
  }
}
</script>
