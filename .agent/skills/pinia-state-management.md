# Pinia State Management Skill

## Overview

Complete guide for managing state with Pinia in Vue 3/Nuxt 3 applications, including store patterns, persistence, and debugging.

## Store Structure

### Basic Store (Options API)

```typescript
// src/stores/auth.ts
import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    accessToken: null,
    refreshToken: null
  }),

  getters: {
    isAuthenticated: (state) => !!state.user && !!state.accessToken,
    isAdmin: (state) => state.user?.role === 'admin'
  },

  actions: {
    async login(email: string, password: string) {
      const tokens = await api.login({ email, password })
      this.accessToken = tokens.access_token
      this.refreshToken = tokens.refresh_token
      await this.fetchUser()
    }
  }
})
```

### Composition API Store (Recommended)

```typescript
// src/stores/auth.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@bookstore/types'

export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref<User | null>(null)
  const accessToken = ref<string | null>(null)
  const refreshToken = ref<string | null>(null)

  // Getters
  const isAuthenticated = computed(() => !!user.value && !!accessToken.value)
  const isAdmin = computed(() => user.value?.role === 'admin')

  // Actions
  function setTokens(tokens: any) {
    accessToken.value = tokens.access_token
    refreshToken.value = tokens.refresh_token
  }

  function clearAuth() {
    user.value = null
    accessToken.value = null
    refreshToken.value = null
  }

  async function login(email: string, password: string) {
    const tokens = await api.login({ email, password })
    setTokens(tokens)
    await fetchUser()
  }

  return {
    user,
    accessToken,
    refreshToken,
    isAuthenticated,
    isAdmin,
    setTokens,
    clearAuth,
    login
  }
})
```

## Persistence

### Vue 3 with Pinia Plugin

```typescript
// src/main.ts
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(pinia)
```

### Persisted Store

```typescript
export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const accessToken = ref<string | null>(null)

  return {
    user,
    accessToken
  }
}, {
  persist: {
    key: 'auth-storage',
    storage: localStorage,
    paths: ['accessToken', 'user']
  }
})
```

### Nuxt 3 Manual Persistence

```typescript
// src/stores/auth.ts
export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const accessToken = ref<string | null>(null)

  // Save to localStorage
  function saveAuth() {
    if (import.meta.client) {
      localStorage.setItem('auth', JSON.stringify({
        user: user.value,
        accessToken: accessToken.value
      }))
    }
  }

  // Load from localStorage
  function loadAuth() {
    if (import.meta.client) {
      const stored = localStorage.getItem('auth')
      if (stored) {
        const data = JSON.parse(stored)
        user.value = data.user
        accessToken.value = data.accessToken
      }
    }
  }

  return {
    user,
    accessToken,
    saveAuth,
    loadAuth
  }
})
```

## Common Patterns

### API Client Integration

```typescript
// src/stores/auth.ts
import { getApiClient } from '@/lib/api'

export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref<string | null>(null)

  // Update API client when token changes
  watch(accessToken, (token) => {
    const api = getApiClient({ baseUrl: config.apiUrl })
    if (token) {
      api.setAccessToken(token)
    } else {
      api.setAccessToken(null)
    }
  }, { immediate: true })

  return {
    accessToken
  }
})
```

### Computed with Cache

```typescript
// src/stores/cart.ts
export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])

  const itemCount = computed(() =>
    items.value.reduce((sum, item) => sum + item.quantity, 0)
  )

  const totalPrice = computed(() =>
    items.value.reduce((sum, item) =>
      sum + (item.price * item.quantity), 0
    )
  )

  const isItemInCart = computed(() =>
    (bookId: number) => items.value.some(i => i.bookId === bookId)
  )

  return {
    items,
    itemCount,
    totalPrice,
    isItemInCart
  }
})
```

### Async Actions with Error Handling

```typescript
// src/stores/auth.ts
export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  async function fetchUser() {
    isLoading.value = true
    error.value = null
    try {
      const api = getApiClient({ baseUrl: config.apiUrl })
      const userData = await api.getCurrentUser()
      user.value = userData
    } catch (err: any) {
      error.value = err.message
      throw err
    } finally {
      isLoading.value = false
    }
  }

  return {
    user,
    isLoading,
    error,
    fetchUser
  }
})
```

## Nuxt 3 Specifics

### Auto-importing Stores

```typescript
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@pinia/nuxt'],
  pinia: {
    storesDirs: ['./src/stores']
  }
})

// Stores are auto-imported in pages/components
const authStore = useAuthStore()  // No import needed
```

### SSR-Safe Store

```typescript
export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)

  // Only access localStorage on client
  function loadFromStorage() {
    if (import.meta.client) {
      const stored = localStorage.getItem('user')
      if (stored) {
        user.value = JSON.parse(stored)
      }
    }
  }

  return {
    user,
    loadFromStorage
  }
})
```

## Testing

### Unit Testing Stores

```typescript
// tests/stores/auth.test.ts
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from '@/stores/auth'

describe('Auth Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should initialize with empty state', () => {
    const store = useAuthStore()
    expect(store.user).toBeNull()
    expect(store.accessToken).toBeNull()
  })

  it('should set tokens on login', async () => {
    const store = useAuthStore()
    await store.login('user@test.com', 'password')

    expect(store.accessToken).toBeDefined()
    expect(store.user).toBeDefined()
  })

  it('should clear auth on logout', () => {
    const store = useAuthStore()
    store.setTokens({ access_token: 'token', refresh_token: 'refresh' })
    store.clearAuth()

    expect(store.user).toBeNull()
    expect(store.accessToken).toBeNull()
  })
})
```

## Common Issues & Solutions

### 1. Store Not Updating UI

**Symptoms**: State changes but UI doesn't react

**Solution**:
```typescript
// Use ref() and computed() correctly
// ❌ Wrong - Direct mutation
const state = { count: 0 }
state.count = 1  // UI won't update

// ✅ Correct - Reactive state
const count = ref(0)
count.value = 1  // UI updates

// ✅ Correct - Computed
const doubled = computed(() => count.value * 2)
```

### 2. Persistence Not Working

**Problem**: State resets on page refresh

**Debug**:
```typescript
// Check if running in browser
console.log('Client side:', import.meta.client)
console.log('Storage available:', typeof localStorage !== 'undefined')

// Check what's stored
console.log('Stored auth:', localStorage.getItem('auth-storage'))
```

**Solution**:
```typescript
// Ensure paths array in persist options
persist: {
  paths: ['user', 'accessToken']  // Only persist these
}
```

### 3. Multiple Store Instances

**Problem**: Stores have different states in different components

**Solution**:
```typescript
// Pinia creates singleton stores automatically
// Don't instantiate multiple times

// ❌ Wrong - Creating multiple instances
const store1 = defineStore('auth', ...)  // In component A
const store2 = defineStore('auth', ...)  // In component B

// ✅ Correct - Same store instance
const store = useAuthStore()  // Same instance everywhere
```

### 4. Async Action Race Conditions

**Problem**: Multiple simultaneous calls cause issues

**Solution**:
```typescript
// Use loading flags
const isLoading = ref(false)

async function fetchUser() {
  if (isLoading.value) return  // Prevent duplicate calls

  isLoading.value = true
  try {
    const data = await api.getCurrentUser()
    user.value = data
  } finally {
    isLoading.value = false
  }
}
```

## Best Practices

### 1. Store Organization
- **Keep stores focused**: One store per domain (auth, cart, etc.)
- **Use composition API**: Better TypeScript support and tree-shaking
- **Avoid circular dependencies**: Use actions to communicate between stores

### 2. State Shape
- **Keep it minimal**: Only store what's needed for UI
- **Use computed**: Derive values instead of storing
- **Normalize data**: For lists, store as object map by ID

### 3. Persistence Strategy
- **Persist auth tokens**: Across page reloads
- **Don't persist temporary state**: Loading states, errors
- **Use local storage**: For small amounts of data

### 4. Error Handling
- **Handle errors in stores**: Don't let them bubble to UI
- **Provide loading states**: For async operations
- **Clear on logout**: Reset state when user logs out

## Related Files

- `apps/frontend-vue/src/stores/auth.ts`
- `apps/frontend-nuxt/src/stores/auth.ts`
- `apps/frontend-vue/src/stores/cart.ts`
- `apps/frontend-nuxt/src/stores/cart.ts`
