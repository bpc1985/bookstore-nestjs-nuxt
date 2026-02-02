# Nuxt 3 Development Skill

## Overview

Complete guide for Nuxt 3 development, including server-side rendering, composables, and Nuxt-specific patterns.

## File-Based Routing

### Basic Pages

```typescript
// pages/index.vue
<template>
  <div>
    <h1>Home Page</h1>
  </div>
</template>
```

### Dynamic Routes

```typescript
// pages/books/[id].vue
<template>
  <div>
    <h1>Book #{{ route.params.id }}</h1>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
</script>
```

### Nested Routes

```
pages/
├── admin/
│   ├── index.vue          # /admin
│   └── orders/
│       ├── index.vue      # /admin/orders
│       └── [id].vue      # /admin/orders/:id
```

## Composables

### Custom Composable

```typescript
// composables/useApi.ts
export const useApi = () => {
  const config = useRuntimeConfig()
  const authStore = useAuthStore()

  const api = getApiClient({
    baseUrl: config.public.apiUrl
  })

  if (authStore.accessToken) {
    api.setAccessToken(authStore.accessToken)
  }

  return { api }
}
```

### Using Built-in Composables

```typescript
// Routing
const route = useRoute()
const router = useRouter()
router.push('/books')
const params = route.params

// Async Data
const { data, pending, error, refresh } = await useFetch('/api/data')

// State
const count = useState('counter', () => 0)

// Runtime Config
const config = useRuntimeConfig()
const apiUrl = config.public.apiUrl

// Meta
useHead({
  title: 'My Page',
  meta: [
    { name: 'description', content: 'Description' }
  ]
})
```

## Auto-Imports

Nuxt 3 auto-imports many utilities:

### Vue APIs
```typescript
// No import needed
const count = ref(0)
const doubled = computed(() => count.value * 2)
watch(count, (newVal) => console.log(newVal))
onMounted(() => console.log('mounted'))
```

### Vue Router
```typescript
const router = useRouter()
const route = useRoute()
navigateTo('/page')
```

### Nuxt Utilities
```typescript
const { data } = await useFetch('/api')
const config = useRuntimeConfig()
useHead({ title: 'Page' })
```

### Pinia Stores
```typescript
const authStore = useAuthStore()
const cartStore = useCartStore()
```

## Server Components & SSR

### Server-Side Only Code

```typescript
<template>
  <div>
    <div v-if="data">{{ data }}</div>
  </div>
</template>

<script setup lang="ts">
// Only runs on server
const data = await $fetch('/api/data')
</script>
```

### Client-Only Components

```vue
<template>
  <ClientOnly>
    <div>This only renders on client</div>
    <template #fallback>
      <div>Loading...</div>
    </template>
  </ClientOnly>
</template>
```

### Hydration Mismatch Prevention

```typescript
// Use onMounted for client-only operations
onMounted(() => {
  const width = window.innerWidth  // Safe
})

// Or use import.meta.client
if (import.meta.client) {
  const width = window.innerWidth  // Safe
}
```

## Nuxt Plugins

### Create Plugin

```typescript
// plugins/api-client.client.ts
export default defineNuxtPlugin(() => {
  const api = getApiClient({
    baseUrl: useRuntimeConfig().public.apiUrl
  })

  return {
    provide: {
      api
    }
  }
})
```

### Use Plugin

```typescript
const { $api } = useNuxtApp()
await $api.login()
```

## Middleware

### Route Middleware

```typescript
// middleware/auth.ts
export default defineNuxtRouteMiddleware((to, from) => {
  const authStore = useAuthStore()

  if (!authStore.isAuthenticated) {
    return navigateTo('/login')
  }
})
```

### Use in Pages

```typescript
// pages/orders.vue
<script setup lang="ts">
definePageMeta({
  middleware: ['auth']  // Apply auth middleware
})
</script>
```

### Named Middleware

```typescript
// middleware/admin.ts
export default defineNuxtRouteMiddleware((to) => {
  const authStore = useAuthStore()

  if (!authStore.isAdmin) {
    abortNavigation('You do not have permission')
    return navigateTo('/')
  }
})

// pages/admin/index.vue
definePageMeta({
  middleware: ['admin']
})
```

## Config

### Basic Config

```typescript
// nuxt.config.ts
export default defineNuxtConfig({
  srcDir: './src',
  pages: true,
  components: {
    path: '~/components',
    pathPrefix: false,
    global: true
  },
  modules: ['@pinia/nuxt', '@nuxt/eslint'],
  imports: {
    dirs: ['composables'],
    global: false
  },
  devServer: {
    port: 3002
  },
  runtimeConfig: {
    public: {
      apiUrl: process.env.NUXT_PUBLIC_API_URL || 'http://localhost:8001'
    }
  }
})
```

### Environment Variables

```env
# .env
NUXT_PUBLIC_API_URL=http://localhost:8001

# Access in app
const config = useRuntimeConfig()
const apiUrl = config.public.apiUrl  // NUXT_PUBLIC_* variables
```

## Common Patterns

### Fetch Data with Loading

```typescript
// pages/books/index.vue
const loading = ref(true)
const books = ref([])

onMounted(async () => {
  try {
    const response = await fetch(`${config.public.apiUrl}/books`)
    books.value = await response.json()
  } finally {
    loading.value = false
  }
})
```

### useFetch with Refetch

```typescript
const { data: books, refresh: fetchBooks } = await useFetch('/books', {
  baseURL: useRuntimeConfig().public.apiUrl
})

// Refetch on button click
const handleRefresh = () => {
  fetchBooks()
}
```

### Absolute Imports

```typescript
// tsconfig.json configured for absolute imports
import { useApi } from '@/composables/useApi'
import { Button } from '@/components/ui/button'
```

## Common Issues & Solutions

### 1. Hydration Mismatch

**Symptoms**: Client and server render different HTML

**Debug**:
```typescript
// Check if code runs on client
console.log('Client:', import.meta.client)
console.log('Server:', import.meta.server)
```

**Solution**:
```typescript
// Use ClientOnly wrapper
<ClientOnly>
  <div>{{ clientOnlyData }}</div>
</ClientOnly>

// Or use onMounted
const data = ref(null)
onMounted(() => {
  data.value = fetchData()
})
```

### 2. Auto-Import Not Working

**Problem**: Imported component shows as undefined

**Solution**:
```typescript
// Ensure components are in components/ directory
// They should be auto-imported

// If not, explicit import works
import MyComponent from '~/components/MyComponent.vue'
```

### 3. localStorage Not Available

**Problem**: "localStorage is not defined" on server

**Solution**:
```typescript
// Check if on client
if (import.meta.client) {
  localStorage.setItem('key', 'value')
}

// Or use ClientOnly
<ClientOnly>
  <button @click="saveToStorage">Save</button>
</ClientOnly>
```

### 4. Environment Variables Undefined

**Problem**: `config.public.VAR` is undefined

**Solution**:
```typescript
// Use NUXT_PUBLIC_ prefix for public variables
NUXT_PUBLIC_API_URL=http://localhost:8001  // ✅
API_URL=http://localhost:8001              // ❌ Not exposed to client

// Access as:
const apiUrl = config.public.apiUrl  // ✅
```

## Performance Tips

### 1. Lazy Load Components

```typescript
// Lazy load heavy components
const HeavyComponent = defineAsyncComponent(() =>
  import('~/components/HeavyComponent.vue')
)

// Use with Suspense
<Suspense>
  <template #default>
    <HeavyComponent />
  </template>
  <template #fallback>
    <div>Loading...</div>
  </template>
</Suspense>
```

### 2. Optimize useFetch

```typescript
// Cache and refetch on window focus
const { data } = await useFetch('/api/data', {
  server: true,
  lazy: false,
  default: () => [],
  transform: (data) => data.items,
  watch: [page, pageSize]  // Refetch when these change
})
```

### 3. Lazy Load Routes

```typescript
// Lazy load heavy routes
// Nuxt does this automatically with file-based routing
```

## Best Practices

### 1. Directory Structure
- **pages/**: Routes
- **components/**: Reusable components (auto-imported)
- **composables/**: Shared logic (auto-imported)
- **stores/**: Pinia stores (auto-imported)
- **plugins/**: Nuxt plugins
- **middleware/**: Route middleware
- **layouts/**: Page layouts

### 2. Server-Side Rendering
- Use `onServerPrefetch` for critical data
- Use `useFetch` for data fetching
- Avoid client-only code in initial render

### 3. SEO
- Use `useSeoMeta` for meta tags
- Provide meaningful titles and descriptions
- Use semantic HTML

### 4. Error Handling
- Use error boundaries with `<NuxtErrorBoundary>`
- Handle API errors gracefully
- Show user-friendly messages

## Related Files

- `apps/frontend-nuxt/nuxt.config.ts`
- `apps/frontend-nuxt/src/composables/useApi.ts`
- `apps/frontend-nuxt/src/plugins/auth.client.ts`
