<template>
  <div class="flex min-h-screen flex-col">
    <div
      v-if="config.public.demo"
      class="bg-indigo-600 px-4 py-2 text-center text-sm text-indigo-50"
    >
      Demo site: log in as
      <strong class="font-semibold text-white">demo</strong> /
      <strong class="font-semibold text-white">demo-password</strong>. Data is
      reset every night.
    </div>

    <header
      class="sticky top-0 z-10 border-b border-slate-200 bg-white/85 backdrop-blur"
    >
      <nav
        class="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6"
      >
        <NuxtLink
          to="/"
          class="flex items-center gap-2 font-semibold text-slate-900"
        >
          <span
            class="flex size-8 items-center justify-center rounded-lg bg-indigo-600 font-serif text-lg text-white"
            aria-hidden="true"
            >N</span
          >
          <span class="text-lg tracking-tight">Nuxt Blog</span>
        </NuxtLink>

        <div class="flex items-center gap-1 sm:gap-2">
          <template v-if="user">
            <NuxtLink to="/article/new" class="btn-primary">
              <svg
                class="size-4"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  d="M10 4a1 1 0 0 1 1 1v4h4a1 1 0 1 1 0 2h-4v4a1 1 0 1 1-2 0v-4H5a1 1 0 1 1 0-2h4V5a1 1 0 0 1 1-1z"
                />
              </svg>
              <span>Write</span>
            </NuxtLink>
            <span
              class="hidden items-center gap-2 pl-2 text-sm text-slate-600 sm:flex"
            >
              <AuthorAvatar :name="user.displayName" />
              <span class="font-medium">{{ user.displayName }}</span>
              <span
                v-if="user.role === 'admin'"
                class="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-800"
                >admin</span
              >
            </span>
            <button type="button" class="btn-ghost" @click="logout">
              Log out
            </button>
          </template>
          <template v-else>
            <NuxtLink to="/login" class="btn-ghost">Log in</NuxtLink>
            <NuxtLink to="/register" class="btn-primary">Sign up</NuxtLink>
          </template>
        </div>
      </nav>
    </header>

    <main class="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
      <div
        v-if="flash.flash.value?.path === route.path"
        class="mb-6 flex items-center justify-between gap-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        role="status"
      >
        <span>{{ flash.flash.value?.text }}</span>
        <button
          type="button"
          class="font-medium hover:underline"
          @click="flash.clear()"
        >
          Dismiss
        </button>
      </div>
      <slot />
    </main>

    <footer
      class="border-t border-slate-200 py-8 text-center text-sm text-slate-500"
    >
      Nuxt Blog · built with Nuxt 4 and Express ·
      <a
        href="https://github.com/YounesBessa"
        class="underline-offset-2 hover:text-slate-700 hover:underline"
        >Younes Bessa</a
      >
    </footer>
  </div>
</template>

<script setup lang="ts">
const config = useRuntimeConfig()
const auth = useAuth()
const user = auth.user
const flash = useFlash()
const route = useRoute()

// A flash message belongs to one page: drop it when the visitor goes elsewhere
watch(
  () => route.path,
  (path) => {
    if (flash.flash.value && flash.flash.value.path !== path) flash.clear()
  },
)

async function logout() {
  auth.logout()
  flash.show('You are logged out.', '/')
  await navigateTo('/')
}
</script>
