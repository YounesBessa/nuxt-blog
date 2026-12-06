<template>
  <AuthCard
    title="Create your account"
    subtitle="Write articles and manage them in one place."
  >
    <form class="space-y-5" novalidate @submit.prevent="submit">
      <div
        v-if="error"
        class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        role="alert"
      >
        {{ error }}
      </div>
      <div>
        <label for="username" class="label">Username</label>
        <input
          id="username"
          v-model="form.username"
          class="input"
          autocomplete="username"
          autocapitalize="none"
          required
          :aria-invalid="!!errors.username"
        />
        <p v-if="errors.username" class="mt-1.5 text-sm text-red-600">
          {{ errors.username }}
        </p>
        <p v-else class="mt-1.5 text-sm text-slate-500">
          3 to 30 letters, digits, ".", "_" or "-".
        </p>
      </div>
      <div>
        <label for="displayName" class="label">
          Display name
          <span class="font-normal text-slate-400">(optional)</span>
        </label>
        <input
          id="displayName"
          v-model="form.displayName"
          class="input"
          autocomplete="name"
          maxlength="60"
          placeholder="Shown on your articles"
          :aria-invalid="!!errors.displayName"
        />
        <p v-if="errors.displayName" class="mt-1.5 text-sm text-red-600">
          {{ errors.displayName }}
        </p>
      </div>
      <div>
        <label for="password" class="label">Password</label>
        <input
          id="password"
          v-model="form.password"
          type="password"
          class="input"
          autocomplete="new-password"
          required
          :aria-invalid="!!errors.password"
        />
        <p v-if="errors.password" class="mt-1.5 text-sm text-red-600">
          {{ errors.password }}
        </p>
        <p v-else class="mt-1.5 text-sm text-slate-500">
          At least 8 characters.
        </p>
      </div>
      <button type="submit" class="btn-primary w-full" :disabled="pending">
        {{ pending ? 'Creating your account…' : 'Create account' }}
      </button>
    </form>
    <template #footer>
      Already have an account?
      <NuxtLink
        :to="{ path: '/login', query: route.query }"
        class="font-medium text-indigo-600 hover:underline"
        >Log in</NuxtLink
      >
    </template>
  </AuthCard>
</template>

<script setup lang="ts">
defineOptions({ name: 'RegisterPage' })
definePageMeta({ middleware: 'guest' })
useHead({ title: 'Sign up' })

const route = useRoute()
const auth = useAuth()

const form = reactive({ username: '', displayName: '', password: '' })
const pending = ref(false)
const error = ref('')
const errors = ref<Record<string, string>>({})

const redirectTo = computed(() => {
  const target = String(route.query.redirect ?? '/')
  return target.startsWith('/') && !target.startsWith('//') ? target : '/'
})

async function submit() {
  pending.value = true
  error.value = ''
  errors.value = {}
  try {
    await auth.register({
      username: form.username.trim(),
      password: form.password,
      displayName: form.displayName.trim() || undefined,
    })
    await navigateTo(redirectTo.value)
  } catch (e) {
    errors.value = fieldErrors(e)
    // Field errors are shown next to each field
    error.value = Object.keys(errors.value).length
      ? 'Please correct the highlighted fields.'
      : errorMessage(e, 'The account could not be created.')
  } finally {
    pending.value = false
  }
}
</script>
