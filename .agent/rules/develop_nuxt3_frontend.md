---
trigger: model_decision
description: Develop with Nuxt 3 App Router, Server Components, and project's auth/API patterns
---

# Nuxt 3 Frontend Development

## Data Fetching Strategy

### Server Components (Default)

Fetch data directly in `pages/` using API client:

```typescript
// pages/books/index.vue
<script setup lang="ts">
import { useApi } from '@/composables/useApi';

const { data, pending, error } = await useApi(
  '/books',
  { 
    query: { page: '1', size: '12' } 
  }
)
</script>

<template>
  <div>
    <div v-if="pending">Loading...</div>
    <div v-else-if="error">{{ error.message }}</div>
    <div v-else>
      {{ data.total }} books found
    </div>
  </div>
</template>
```

### Client Components

Use `useLazyAsyncData` only when needed (lazy loading, user-triggered fetch):

```typescript
// components/BookCard.vue
<script setup lang="ts">
const { data: book, pending } = await useLazyAsyncData(
  `/books/${props.bookId}`,
  { key: `book-${props.bookId}` }
)
</script>
```

### API Routes Policy

- **Forbidden**: DO NOT create internal API routes (`server/api/...`) for frontend data fetching
- **Allowed**: API routes only for external webhooks or third-party integrations
- **Pattern**: Use Server Components or composables to call NestJS backend directly via `useApi()`

## State Management

### Pinia Stores

The project uses Pinia for client-side state:

```typescript
// stores/auth.ts
export const useAuthStore = defineStore('auth', () => ({
  user: null as User | null,
  accessToken: null as string | null,
  isAuthenticated: false,
}), {
  persist: true, // Persist to localStorage
});
```

### When to Use Stores vs Props

| Use Store | Use Props |
|-----------|-----------|
| Auth state (user, tokens) | Data from Server Components |
| Cart state | Component-specific data |
| Global UI state | Parent-to-child data flow |

## API Client Pattern

All API calls go through `composables/useApi.ts`:

```typescript
// composables/useApi.ts
export const useApi = () => {
  const api = $fetch.create({
    baseURL: useRuntimeConfig().public.apiBase,
    onRequest({ request }) {
      const accessToken = useAuthStore().accessToken;
      if (accessToken) {
        request.headers.set('Authorization', `Bearer ${accessToken}`);
      }
    },
    onResponseError({ response }) {
      const error = response._data;
      if (error?.message) {
        useToast().error(error.message);
      } else {
        useToast().error('An error occurred');
      }
    },
  });

  return { api };
};
```

**Token management**: Auth store automatically sets to `api.setAccessToken()` via login endpoint.

## Component Patterns

### Server vs Client Decision

```
Does it need hooks/composables?    → Client Component
Does it need user interaction (onClick)? → Client Component
Does it only render data?          → Server Component (default)
Does it need browser APIs (localStorage)? → Client Component
```

### Composing Server and Client

```vue
<!-- pages/books/[id].vue -->
<script setup lang="ts">
const { data: book } = await useAsyncData(
  `/books/${route.params.id}`
);

const { addToCart, isLoading: isAddingToCart } = useCart();
</script>

<template>
  <div>
    <BookDetails :book="book" />     <!-- Server -->
    <AddToCartButton 
      :book-id="book.id" 
      :is-loading="isAddingToCart"
      @add="addToCart(book.id, 1)"
    />  <!-- Client -->
  </div>
</template>
```

## Performance Optimization

### Images

Use native `<img>` for performance with `fetchpriority`:

```vue
<img
  :src="book.cover_image"
  :alt="book.title"
  loading="lazy"
  fetchpriority="high"
  width="200"
  height="300"
  class="object-cover"
/>
```

### Fonts

Use `vite-plugin-fonts` for optimized font loading (configured in `nuxt.config.ts`).

### Metadata

Define metadata for SEO:

```typescript
// pages/books/[id].vue
<script setup lang="ts">
const { data: book } = await useAsyncData(`/books/${route.params.id}`);

useSeoMeta({
  title: book.title,
  description: book.description,
  ogImage: book.cover_image,
})
</script>
```

## UI Components

### shadcn-vue

Add components using:

```bash
# From apps/frontend-nuxt root
npx shadcn-vue@latest add button card dialog input select
```

Components are in `components/ui/` and use Tailwind CSS with CSS variables for theming.

### Notifications

Use vue-sonner for toast notifications:

```typescript
import { toast } from 'vue-sonner';

toast.success('Item added to cart');
toast.error('Failed to add item');
toast.info('Processing request');
```

## Route Structure Reference

| Route | Description | Auth Required |
|-------|-------------|---------------|
| `/` | Home page with featured books | No |
| `/books` | Book listing with search/filters | No |
| `/books/[id]` | Book detail with reviews | No |
| `/cart` | Shopping cart | Yes |
| `/checkout` | Checkout flow | Yes |
| `/login` | Login page | No |
| `/register` | Registration page | No |
| `/profile` | User profile | Yes |
| `/orders` | User order history | Yes |
| `/admin/*` | Admin dashboard | Admin role |

## Middleware

Use `~/middleware/auth.ts` for route protection:

```typescript
export default defineNuxtRouteMiddleware((to) => {
  const authStore = useAuthStore();

  // Check if route requires auth
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return navigateTo('/login');
  }

  // Check if route requires admin role
  if (to.meta.requiresAdmin && authStore.user?.role !== 'admin') {
    return navigateTo('/');
  }
});
```

## Shared Types

Import from `@bookstore/types` for TypeScript interfaces used across frontends:

```typescript
import type { Book, User, Order, Category, CartItem } from '@bookstore/types';
```

## Auto-Imports

Nuxt 3 auto-imports:
- **Vue APIs**: `ref`, `computed`, `onMounted`, `reactive`, `watch`, etc.
- **Vue Router**: `useRouter`, `useRoute`
- **Pinia stores**: Auto-registered from `stores/`
- **Composables**: Auto-imported from `composables/`
- **Nuxt composables**: `useAsyncData`, `useLazyAsyncData`, `useFetch`, `useRuntimeConfig`

Do not import these - they're available globally.

## Environment Variables

Backend API URL is configured in `.env`:

```env
NUXT_PUBLIC_API_URL=http://localhost:8001
```

Accessed via `useRuntimeConfig()`:

```typescript
const config = useRuntimeConfig();
const apiUrl = config.public.apiUrl;
```

## Checklist

Before completing a feature:

- [ ] Server Components used by default
- [ ] Client Components marked with `client:` prefix or in `components/`
- [ ] No internal API routes created for frontend data
- [ ] Images use native `<img>` tag
- [ ] Metadata defined for SEO
- [ ] Auth middleware applied where needed
- [ ] Loading and error states handled
- [ ] Toast notifications used for user feedback
- [ ] Shared types imported from `@bookstore/types`
