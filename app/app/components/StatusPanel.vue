<template>
  <div
    class="card px-6 py-14 text-center"
    :role="variant === 'error' ? 'alert' : undefined"
  >
    <div
      class="mx-auto flex size-12 items-center justify-center rounded-full"
      :class="
        variant === 'error'
          ? 'bg-red-50 text-red-500'
          : 'bg-indigo-50 text-indigo-500'
      "
    >
      <svg
        class="size-6"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <template v-if="variant === 'error'">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v4m0 4h.01" />
        </template>
        <template v-else>
          <path d="M4 5h16v14H4z" />
          <path d="M8 9h8M8 13h5" />
        </template>
      </svg>
    </div>
    <h2 class="mt-4 text-lg font-semibold text-slate-900">{{ title }}</h2>
    <p v-if="description" class="mx-auto mt-2 max-w-md text-slate-500">
      {{ description }}
    </p>
    <div v-if="$slots.default" class="mt-6 flex flex-wrap justify-center gap-3">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    description?: string
    variant?: 'empty' | 'error'
  }>(),
  { description: undefined, variant: 'empty' },
)
</script>
