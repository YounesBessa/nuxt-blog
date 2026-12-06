<template>
  <span
    class="inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white"
    :class="[sizeClass, colorClass]"
    aria-hidden="true"
    >{{ initials }}</span
  >
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{ name: string; size?: 'sm' | 'md' }>(),
  {
    size: 'sm',
  },
)

const COLORS = [
  'bg-indigo-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-sky-500',
  'bg-violet-500',
  'bg-teal-500',
]

const initials = computed(() =>
  props.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join(''),
)

// Same name, same colour
const colorClass = computed(() => {
  let hash = 2166136261 // FNV-1a
  for (const char of props.name) {
    hash ^= char.charCodeAt(0)
    hash = Math.imul(hash, 16777619) >>> 0
  }
  return COLORS[hash % COLORS.length]
})

const sizeClass = computed(() =>
  props.size === 'md' ? 'size-10 text-sm' : 'size-7 text-xs',
)
</script>
