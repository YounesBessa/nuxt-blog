// Restores the logged-in user from the token cookie before the first page renders.
export default defineNuxtPlugin(async () => {
  await useAuth().restore()
})
