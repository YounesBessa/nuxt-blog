<template>
  <div class="flex min-h-screen items-center justify-center bg-stone-50 px-4">
    <div class="max-w-md text-center">
      <p class="font-serif text-6xl font-bold text-indigo-600">
        {{ statusCode }}
      </p>
      <h1 class="mt-4 text-2xl font-semibold text-slate-900">{{ title }}</h1>
      <p class="mt-2 text-slate-500">{{ description }}</p>
      <button type="button" class="btn-primary mt-8" @click="goHome">
        Back to the home page
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const statusCode = computed(() => props.error?.statusCode || 500)
const title = computed(() =>
  statusCode.value === 404 ? 'Page not found' : 'Something went wrong',
)
const description = computed(() =>
  statusCode.value === 404
    ? 'The page you are looking for does not exist.'
    : 'An unexpected error occurred. Please try again in a moment.',
)

useHead({ title })

function goHome() {
  clearError({ redirect: '/' })
}
</script>
