<template>
  <div class="mx-auto max-w-md py-4">
    <div class="card p-6 sm:p-8">
      <h1 class="font-serif text-2xl font-bold tracking-tight text-slate-900">
        {{ title }}
      </h1>
      <p class="mt-1 text-slate-500">{{ subtitle }}</p>
      <div class="mt-6">
        <slot />
      </div>
    </div>
    <p class="mt-6 text-center text-sm text-slate-500">
      <slot name="footer" />
    </p>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title: string; subtitle: string }>()
</script>
