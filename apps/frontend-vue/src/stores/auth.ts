import type { User } from '@bookstore/types'
import { api } from '@/lib/api'

interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isLoading: boolean
  isInitialized: boolean
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    accessToken: null,
    refreshToken: null,
    isLoading: false,
    isInitialized: false,
  }),

  actions: {
    async login(email: string, password: string) {
      this.isLoading = true
      try {
        const tokens = await api.login({ email, password })
        this.accessToken = tokens.access_token
        this.refreshToken = tokens.refresh_token
        api.setAccessToken(this.accessToken)
        const user = await api.getCurrentUser()
        this.user = user
        this.isInitialized = true
      } catch (error) {
        this.isLoading = false
        throw error
      } finally {
        this.isLoading = false
      }
    },

    async register(email: string, password: string, fullName: string) {
      this.isLoading = true
      try {
        await api.register({ email, password, full_name: fullName })
        const tokens = await api.login({ email, password })
        this.accessToken = tokens.access_token
        this.refreshToken = tokens.refresh_token
        api.setAccessToken(this.accessToken)
        const user = await api.getCurrentUser()
        this.user = user
        this.isInitialized = true
      } catch (error) {
        this.isLoading = false
        throw error
      } finally {
        this.isLoading = false
      }
    },

    async logout() {
      try {
        if (this.accessToken) {
          await api.logout()
        }
      } catch {
        // Ignore logout errors
      }
      this.user = null
      this.accessToken = null
      this.refreshToken = null
      api.setAccessToken(null)
      this.isInitialized = true
    },

    async refreshAuth() {
      if (!this.refreshToken) return

      try {
        const tokens = await api.refreshToken(this.refreshToken)
        this.accessToken = tokens.access_token
        this.refreshToken = tokens.refresh_token
        api.setAccessToken(this.accessToken)
        const user = await api.getCurrentUser()
        this.user = user
        this.isInitialized = true
      } catch {
        this.user = null
        this.accessToken = null
        this.refreshToken = null
        api.setAccessToken(null)
        this.isInitialized = true
      }
    },

    async initialize() {
      if (this.accessToken) {
        api.setAccessToken(this.accessToken)
        try {
          const user = await api.getCurrentUser()
          this.user = user
          this.isInitialized = true
        } catch {
          if (this.refreshToken) {
            try {
              const tokens = await api.refreshToken(this.refreshToken)
              this.accessToken = tokens.access_token
              this.refreshToken = tokens.refresh_token
              api.setAccessToken(this.accessToken)
              const user = await api.getCurrentUser()
              this.user = user
              this.isInitialized = true
            } catch {
              this.user = null
              this.accessToken = null
              this.refreshToken = null
              api.setAccessToken(null)
              this.isInitialized = true
            }
          } else {
            this.user = null
            this.accessToken = null
            this.refreshToken = null
            api.setAccessToken(null)
            this.isInitialized = true
          }
        }
      } else {
        this.isInitialized = true
      }
    },
  },

  persist: {
    key: 'auth-storage',
    storage: localStorage,
    paths: ['accessToken', 'refreshToken'],
  },
})
