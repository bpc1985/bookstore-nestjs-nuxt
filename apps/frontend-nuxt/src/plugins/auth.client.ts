export default defineNuxtPlugin(async () => {
  const authStore = useAuthStore()

  if (import.meta.client) {
    authStore.hydrateFromStorage()

    if (authStore.accessToken) {
      try {
        await authStore.fetchUser()
      } catch (error) {
        console.error('Failed to fetch user on initialization:', error)
        authStore.clearAuth()
      }
    }
  }
})
