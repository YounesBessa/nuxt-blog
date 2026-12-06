<template>
  <div class="mx-auto max-w-3xl">
    <NuxtLink
      to="/"
      class="mb-8 inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-800"
    >
      <span aria-hidden="true">←</span> All articles
    </NuxtLink>

    <StatusPanel
      v-if="notFound"
      title="Article not found"
      description="This article does not exist or has been deleted."
    >
      <NuxtLink to="/" class="btn-primary">Browse all articles</NuxtLink>
    </StatusPanel>

    <StatusPanel
      v-else-if="error"
      variant="error"
      title="The article could not be loaded"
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
      <NuxtLink to="/" class="btn-ghost">Back to the list</NuxtLink>
    </StatusPanel>

    <article v-else-if="article" class="card px-6 py-10 sm:px-12 sm:py-14">
      <header>
        <h1
          class="font-serif text-3xl leading-tight font-bold tracking-tight text-slate-900 sm:text-4xl"
        >
          {{ article.title }}
        </h1>
        <div
          class="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-500"
        >
          <AuthorAvatar :name="article.author" size="md" />
          <div>
            <p class="font-medium text-slate-800">{{ article.author }}</p>
            <p>
              <time :datetime="article.date">{{
                formatDate(article.date)
              }}</time>
              · {{ readingTime(article.content) }}
            </p>
          </div>

          <div v-if="canEdit(article)" class="ml-auto flex gap-2">
            <NuxtLink :to="`/article/${article.id}/edit`" class="btn-secondary"
              >Edit</NuxtLink
            >
            <button
              type="button"
              class="btn-secondary text-red-600"
              @click="confirming = true"
            >
              Delete
            </button>
          </div>
        </div>
      </header>

      <div
        v-if="confirming"
        class="mt-8 rounded-xl border border-red-200 bg-red-50 p-4"
        role="alertdialog"
        aria-labelledby="delete-title"
      >
        <p id="delete-title" class="font-medium text-red-800">
          Delete this article?
        </p>
        <p class="mt-1 text-sm text-red-700">This cannot be undone.</p>
        <p v-if="deleteError" class="mt-2 text-sm font-medium text-red-700">
          {{ deleteError }}
        </p>
        <div class="mt-4 flex gap-2">
          <button
            type="button"
            class="btn-danger"
            :disabled="deleting"
            @click="remove"
          >
            {{ deleting ? 'Deleting…' : 'Yes, delete it' }}
          </button>
          <button
            type="button"
            class="btn-secondary"
            :disabled="deleting"
            @click="confirming = false"
          >
            Cancel
          </button>
        </div>
      </div>

      <div class="mt-10 space-y-5 font-serif text-lg leading-8 text-slate-700">
        <p
          v-for="(paragraph, i) in paragraphs(article.content)"
          :key="i"
          class="whitespace-pre-line"
        >
          {{ paragraph }}
        </p>
        <p v-if="!article.content.trim()" class="text-slate-400 italic">
          This article is empty.
        </p>
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'ArticleDetailPage' })

const route = useRoute()
const { $services } = useNuxtApp()
const { canEdit } = useAuth()
const flash = useFlash()

const id = computed(() => String(route.params.id))
const validId = computed(() => /^\d+$/.test(id.value))

const {
  data: article,
  error,
  status,
  refresh,
} = await useAsyncData(
  () => `article-${id.value}`,
  () =>
    validId.value
      ? $services.articles.getById(id.value)
      : Promise.resolve(null),
)

const notFound = computed(
  () =>
    !validId.value ||
    errorStatus(error.value) === 404 ||
    (!error.value && !article.value),
)

// Real 404 status for search engines and the browser
if (notFound.value && import.meta.server)
  setResponseStatus(useRequestEvent()!, 404)

useHead({
  title: () =>
    article.value?.title ?? (notFound.value ? 'Article not found' : 'Article'),
})

const confirming = ref(false)
const deleting = ref(false)
const deleteError = ref('')

async function remove() {
  deleting.value = true
  deleteError.value = ''
  try {
    await $services.articles.delete(id.value)
    flash.show(`"${article.value?.title}" was deleted.`, '/')
    await navigateTo('/')
  } catch (e) {
    deleteError.value = errorMessage(e, 'The article could not be deleted.')
  } finally {
    deleting.value = false
  }
}
</script>
