// Login and register pages: already logged-in users go back to the home page.
export default defineNuxtRouteMiddleware(() => {
  const { loggedIn } = useAuth()
  if (loggedIn.value) return navigateTo('/')
})
