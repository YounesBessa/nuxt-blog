<template>
  <form class="card space-y-6 p-6 sm:p-8" novalidate @submit.prevent="onSubmit">
    <div
      v-if="error"
      class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      role="alert"
    >
      {{ error }}
    </div>

    <div>
      <label for="title" class="label">Title</label>
      <input
        id="title"
        v-model="form.title"
        type="text"
        class="input text-lg font-medium"
        placeholder="A clear, catchy title"
        maxlength="200"
        required
        :aria-invalid="!!errors.title"
        aria-describedby="title-error"
      />
      <p
        v-if="errors.title"
        id="title-error"
        class="mt-1.5 text-sm text-red-600"
      >
        {{ errors.title }}
      </p>
    </div>

    <div>
      <label for="content" class="label">Content</label>
      <textarea
        id="content"
        v-model="form.content"
        class="input min-h-72 leading-relaxed"
        placeholder="Write your article. Leave an empty line between paragraphs."
        maxlength="20000"
        required
        :aria-invalid="!!errors.content"
        aria-describedby="content-help"
      />
      <p
        v-if="errors.content"
        id="content-help"
        class="mt-1.5 text-sm text-red-600"
      >
        {{ errors.content }}
      </p>
      <p v-else id="content-help" class="mt-1.5 text-sm text-slate-500">
        Plain text. At least 20 characters;
        {{ form.content.length.toLocaleString('en-US') }} / 20,000.
      </p>
    </div>

    <div class="max-w-xs">
      <label for="date" class="label">Publication date</label>
      <input
        id="date"
        v-model="form.date"
        type="date"
        class="input"
        required
        :aria-invalid="!!errors.date"
      />
      <p v-if="errors.date" class="mt-1.5 text-sm text-red-600">
        {{ errors.date }}
      </p>
    </div>

    <div
      class="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-6"
    >
      <NuxtLink :to="cancelTo" class="btn-ghost">Cancel</NuxtLink>
      <button type="submit" class="btn-primary" :disabled="pending">
        {{ pending ? 'Saving…' : submitLabel }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import type { ArticleInput } from '~/types/api'

const props = withDefaults(
  defineProps<{
    initial?: Partial<ArticleInput>
    submitLabel?: string
    cancelTo?: string
    pending?: boolean
    error?: string
    serverErrors?: Record<string, string>
  }>(),
  {
    initial: () => ({}),
    submitLabel: 'Publish',
    cancelTo: '/',
    pending: false,
    error: '',
    serverErrors: () => ({}),
  },
)

const emit = defineEmits<{ submit: [article: ArticleInput] }>()

const form = reactive({
  title: props.initial.title ?? '',
  content: props.initial.content ?? '',
  date: props.initial.date ?? todayIso(),
})

const clientErrors = ref<Record<string, string>>({})
// Server-side validation messages win over the client-side checks
const errors = computed(() => ({
  ...clientErrors.value,
  ...props.serverErrors,
}))

/** Same rules as the API, so most mistakes are caught before sending. */
function validate() {
  const e: Record<string, string> = {}
  const title = form.title.trim()
  const content = form.content.trim()
  if (!title) e.title = 'Title is required'
  else if (title.length < 3) e.title = 'Title must be at least 3 characters'
  if (!content) e.content = 'Content is required'
  else if (content.length < 20)
    e.content = 'Content must be at least 20 characters'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date))
    e.date = 'Date must be a valid date'
  clientErrors.value = e
  return Object.keys(e).length === 0
}

function onSubmit() {
  if (!validate()) return
  emit('submit', {
    title: form.title.trim(),
    content: form.content.trim(),
    date: form.date,
  })
}
</script>
