<template>
  <div class="mx-auto max-w-3xl">
    <NuxtLink
      :to="`/article/${id}`"
      class="mb-8 inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-800"
    >
      <span aria-hidden="true">←</span> Back to the article
    </NuxtLink>

    <StatusPanel
      v-if="errorStatus(loadError) === 404"
      title="Article not found"
      description="This article does not exist or has been deleted."
    >
      <NuxtLink to="/" class="btn-primary">Browse all articles</NuxtLink>
    </StatusPanel>

    <StatusPanel
      v-else-if="loadError"
      variant="error"
      title="The article could not be loaded"
      :description="errorMessage(loadError)"
    >
      <button type="button" class="btn-secondary" @click="refresh()">
        Try again
      </button>
    </StatusPanel>

    <StatusPanel
      v-else-if="article && !canEdit(article)"
      variant="error"
      title="You cannot edit this article"
      description="Only its author or an administrator can change it."
    >
      <NuxtLink :to="`/article/${id}`" class="btn-secondary"
        >Read the article</NuxtLink
      >
    </StatusPanel>

    <template v-else-if="article">
      <h1
        class="mb-8 font-serif text-3xl font-bold tracking-tight text-slate-900"
      >
        Edit article
      </h1>
      <ArticleForm
        :initial="article"
        submit-label="Save changes"
        :cancel-to="`/article/${id}`"
        :pending="pending"
        :error="error"
        :server-errors="serverErrors"
        @submit="save"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import type { ArticleInput } from '~/types/api'

defineOptions({ name: 'EditArticlePage' })
definePageMeta({ middleware: 'auth' })
useHead({ title: 'Edit article' })

const route = useRoute()
const { $services } = useNuxtApp()
const { canEdit } = useAuth()
const flash = useFlash()

const id = computed(() => String(route.params.id))

const {
  data: article,
  error: loadError,
  refresh,
} = await useAsyncData(`article-edit-${id.value}`, () =>
  $services.articles.getById(id.value),
)

const pending = ref(false)
const error = ref('')
const serverErrors = ref<Record<string, string>>({})

async function save(input: ArticleInput) {
  pending.value = true
  error.value = ''
  serverErrors.value = {}
  try {
    await $services.articles.update(id.value, input)
    flash.show('Your changes are saved.', `/article/${id.value}`)
    await navigateTo(`/article/${id.value}`)
  } catch (e) {
    serverErrors.value = fieldErrors(e)
    // Field errors are shown next to each field
    error.value = Object.keys(serverErrors.value).length
      ? 'Please correct the highlighted fields.'
      : errorMessage(e, 'The changes could not be saved.')
  } finally {
    pending.value = false
  }
}
</script>
