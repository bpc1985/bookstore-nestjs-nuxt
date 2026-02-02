# Vue 3 Development Skill

## Overview

Complete guide for Vue 3 development with Vite, including composition API, components, and Vue-specific patterns.

## Composition API

### Setup Script

```vue
<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'

const count = ref(0)
const doubled = computed(() => count.value * 2)

const increment = () => {
  count.value++
}

onMounted(() => {
  console.log('Component mounted')
})

watch(count, (newVal) => {
  console.log('Count changed:', newVal)
})
</script>
```

### Ref vs Reactive

```typescript
// ref for primitives
const count = ref(0)
count.value++  // Use .value

// reactive for objects
const state = reactive({
  user: null,
  loading: false
})
state.loading = true  // No .value needed
```

### Computed Properties

```typescript
const price = ref(100)
const quantity = ref(2)

const total = computed(() => price.value * quantity.value)
const formattedPrice = computed(() => `$${price.value.toFixed(2)}`)
```

### Watchers

```typescript
// Watch single ref
watch(count, (newVal, oldVal) => {
  console.log(`Changed from ${oldVal} to ${newVal}`)
})

// Watch multiple sources
watch([count, price], ([newCount, newPrice]) => {
  console.log('Count or price changed')
})

// Watch with options
watch(source, (newVal) => {
  console.log('Value changed')
}, { immediate: true, deep: true })
```

## Component Structure

### Basic Component

```vue
<template>
  <div class="book-card">
    <h3>{{ book.title }}</h3>
    <p>{{ book.author }}</p>
    <button @click="addToCart">
      Add to Cart
    </button>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'

const props = defineProps<{
  book: Book
}>()

const emit = defineEmits<{
  (e: 'add-to-cart', book: Book): void
}>()

const addToCart = () => {
  emit('add-to-cart', props.book)
}
</script>
```

### Props with Defaults

```typescript
const props = withDefaults(defineProps<{
  size?: 'sm' | 'md' | 'lg'
  variant?: 'primary' | 'secondary'
}>(), {
  size: 'md',
  variant: 'primary'
})
```

### Slots

```vue
<!-- Parent component -->
<template>
  <BaseButton>
    <template #icon>
      <Icon />
    </template>
    Click Me
  </BaseButton>
</template>

<!-- Child component -->
<template>
  <button class="btn">
    <slot name="icon"></slot>
    <slot></slot>
  </button>
</template>
```

## Lifecycle Hooks

```typescript
import {
  onMounted,
  onUpdated,
  onUnmounted,
  onBeforeMount,
  onBeforeUpdate,
  onBeforeUnmount
} from 'vue'

onBeforeMount(() => {
  console.log('About to mount')
})

onMounted(() => {
  console.log('Mounted')
})

onUpdated(() => {
  console.log('Updated')
})

onBeforeUnmount(() => {
  console.log('About to unmount')
})

onUnmounted(() => {
  console.log('Unmounted')
})
```

## Routing (Vue Router)

### Navigation

```typescript
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

// Navigation methods
router.push('/books')
router.push({ name: 'book', params: { id: 1 }})
router.replace('/login')

// Route params
const bookId = computed(() => route.params.id)

// Query params
const page = computed(() => route.query.page)
```

### Route Guards

```typescript
// router/index.ts
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [/* ... */]
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return next('/login')
  }

  next()
})
```

### Meta Information

```typescript
// In component
import { useRoute } from 'vue-router'

const route = useRoute()

const title = computed(() => route.meta.title || 'My App')

// In router config
{
  path: '/books',
  name: 'books',
  meta: { requiresAuth: true, title: 'Books' }
}
```

## State Management (Pinia)

### Store Definition

```typescript
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const accessToken = ref<string | null>(null)

  const isAuthenticated = computed(() => !!user.value && !!accessToken.value)

  return {
    user,
    accessToken,
    isAuthenticated
  }
})
```

### Using Store in Component

```vue
<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const handleLogin = async () => {
  await authStore.login(email.value, password.value)
}
</script>
```

## Forms and Validation

### Reactive Form

```vue
<script setup lang="ts">
import { reactive } from 'vue'

const form = reactive({
  email: '',
  password: ''
})

const handleSubmit = () => {
  console.log('Form data:', form)
}
</script>

<template>
  <form @submit.prevent="handleSubmit">
    <input v-model="form.email" type="email" />
    <input v-model="form.password" type="password" />
    <button type="submit">Login</button>
  </form>
</template>
```

### Form Validation (VeeValidate)

```vue
<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Too short')
})

const { handleSubmit, errors } = useForm({
  validationSchema: toTypedSchema(schema)
})

const onSubmit = (values) => {
  console.log('Valid data:', values)
}
</script>

<template>
  <form @submit="handleSubmit(onSubmit)">
    <input v-model="email" type="email" />
    <p v-if="errors.email">{{ errors.email }}</p>
    <input v-model="password" type="password" />
    <p v-if="errors.password">{{ errors.password }}</p>
    <button type="submit">Submit</button>
  </form>
</template>
```

## API Integration

### Fetch with Error Handling

```typescript
import { ref } from 'vue'
import { api } from '@/lib/api'

const data = ref(null)
const loading = ref(false)
const error = ref(null)

const fetchData = async () => {
  loading.value = true
  error.value = null
  try {
    const response = await api.getBooks()
    data.value = response
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}
```

### Interceptors

```typescript
// lib/api.ts
import { api } from './client'

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
```

## Directives

### Custom Directive

```typescript
// main.ts
import { createApp } from 'vue'
import { vFocus } from '@/directives/focus'

const app = createApp(App)
app.directive('focus', vFocus)
```

```typescript
// directives/focus.ts
export const vFocus = {
  mounted: (el) => {
    el.focus()
  }
}
```

### Using Directives

```vue
<template>
  <input v-focus />
  <p v-if="isVisible">Visible content</p>
  <div v-show="isActive">Show/hide</div>
</template>
```

## Common Issues & Solutions

### 1. Reactive Not Updating

**Problem**: Changes to ref don't trigger reactivity

**Solution**:
```typescript
// Always use .value
const count = ref(0)
count.value = 1  // ✅
count = 1  // ❌ Lost reactivity
```

### 2. Props Mutation Warning

**Problem**: Mutating props directly

**Solution**:
```typescript
// ❌ Wrong - Direct mutation
props.book.title = 'New Title'

// ✅ Correct - Emit event
const emit = defineEmits<{
  (e: 'update:book', book: Book): void
}>()

const updateBook = () => {
  emit('update:book', { ...props.book, title: 'New Title' })
}
```

### 3. Watch Not Triggering

**Problem**: Watch callback not firing

**Solution**:
```typescript
// Watch ref or computed, not their value
const count = ref(0)

// ❌ Wrong
watch(count.value, (val) => {})

// ✅ Correct
watch(count, (val) => {})
```

### 4. Memory Leaks

**Problem**: Event listeners or timers not cleaned up

**Solution**:
```typescript
import { onMounted, onUnmounted } from 'vue'

onMounted(() => {
  window.addEventListener('resize', handleResize)
  intervalId = setInterval(doSomething, 1000)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  clearInterval(intervalId)
})
```

## Performance Tips

### 1. Computed Caching

```typescript
// Computed values are cached automatically
const expensive = computed(() => {
  // Only re-calculates when dependencies change
  return heavyCalculation(source.value)
})
```

### 2. v-once Directive

```vue
<template>
  <!-- Only renders once -->
  <div v-once>{{ staticContent }}</div>
</template>
```

### 3. Lazy Loading Components

```typescript
import { defineAsyncComponent } from 'vue'

const HeavyComponent = defineAsyncComponent(() =>
  import('@/components/HeavyComponent.vue')
)
```

### 4. Virtual Scrolling

```vue
<template>
  <!-- Only render visible items -->
  <div class="virtual-list">
    <div v-for="item in visibleItems" :key="item.id">
      {{ item.content }}
    </div>
  </div>
</template>
```

## Best Practices

### 1. Component Organization
- **Single responsibility**: One component does one thing well
- **Composition API**: Prefer over Options API
- **TypeScript**: Always use with `<script setup>`

### 2. Prop Design
- **Immutable**: Never mutate props
- **Default values**: Provide sensible defaults
- **Validation**: Use prop-types or TypeScript

### 3. Event Naming
- **kebab-case**: Emit events in kebab-case
- **Descriptive**: Use clear event names
- **Consistent**: Follow Vue conventions

### 4. Code Organization
- **Script setup**: Keep logic together
- **Template first**: Keep template clean
- **Extract**: Complex logic to composables

## Testing

### Component Testing

```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BookCard from '@/components/BookCard.vue'

describe('BookCard', () => {
  it('renders book title', () => {
    const wrapper = mount(BookCard, {
      props: {
        book: { title: 'Test Book', author: 'Test Author' }
      }
    })

    expect(wrapper.text()).toContain('Test Book')
  })

  it('emits add-to-cart event', async () => {
    const wrapper = mount(BookCard, {
      props: { book: mockBook }
    })

    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('add-to-cart')).toBeTruthy()
  })
})
```

### Composable Testing

```typescript
import { describe, it, expect } from 'vitest'
import { useCounter } from '@/composables/useCounter'

describe('useCounter', () => {
  it('increments count', () => {
    const { count, increment } = useCounter()
    expect(count.value).toBe(0)

    increment()
    expect(count.value).toBe(1)
  })
})
```

## Related Files

- `apps/frontend-vue/src/main.ts`
- `apps/frontend-vue/src/router/index.ts`
- `apps/frontend-vue/src/stores/`
- `apps/frontend-vue/src/components/`
