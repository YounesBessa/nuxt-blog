<template>
  <AuthCard
    title="Welcome back"
    subtitle="Log in to write and manage your articles."
  >
    <form class="space-y-5" @submit.prevent="submit">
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
          v-model="username"
          class="input"
          autocomplete="username"
          autocapitalize="none"
          required
        />
      </div>
      <div>
        <label for="password" class="label">Password</label>
        <input
          id="password"
          v-model="password"
          type="password"
          class="input"
          autocomplete="current-password"
          required
        />
      </div>
      <button type="submit" class="btn-primary w-full" :disabled="pending">
        {{ pending ? 'Logging in…' : 'Log in' }}
      </button>
      <p
        v-if="config.public.demo"
        class="rounded-lg bg-indigo-50 px-4 py-3 text-sm text-indigo-800"
      >
        Demo account: <strong>demo</strong> / <strong>demo-password</strong>
      </p>
    </form>
    <template #footer>
      No account yet?
      <NuxtLink
        :to="{ path: '/register', query: route.query }"
        class="font-medium text-indigo-600 hover:underline"
        >Sign up</NuxtLink
      >
    </template>
  </AuthCard>
</template>

<script setup lang="ts">
defineOptions({ name: 'LoginPage' })
definePageMeta({ middleware: 'guest' })
useHead({ title: 'Log in' })

const config = useRuntimeConfig()
const route = useRoute()
const auth = useAuth()

const username = ref('')
const password = ref('')
const pending = ref(false)
const error = ref('')

/** Only same-site paths are accepted as redirect targets. */
const redirectTo = computed(() => {
  const target = String(route.query.redirect ?? '/')
  return target.startsWith('/') && !target.startsWith('//') ? target : '/'
})

async function submit() {
  pending.value = true
  error.value = ''
  try {
    await auth.login(username.value.trim(), password.value)
    await navigateTo(redirectTo.value)
  } catch (e) {
    error.value = errorMessage(e, 'Login failed.')
  } finally {
    pending.value = false
  }
}
</script>
