---
trigger: model_decision
description: Vue 3 & Nuxt 3 frontends - VeeValidate forms, Zod validation, Tanstack Query data fetching
---

# VeeValidate Frontend Development

## Why VeeValidate?

We use **VeeValidate** instead of Tanstack Vue Form because:
- VeeValidate has native Vue 3/Nuxt support
- Built-in Zod validation adapter (no extra adapter package needed)
- Better performance and smaller bundle size
- Avoids network/registry issues with Tanstack packages

## VeeValidate Installation

Already installed in both frontends:
- `vee-validate/nuxt`: ^4.0.0 (Nuxt 3)
- `vee-validate/vue`: ^4.0.0 (Vue 3)

## Zod + VeeValidate Setup

### Zod Schemas (`src/composables/validation.ts`)

```typescript
import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  full_name: z.string().min(2, 'Full name must be at least 2 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirm_password: z.string().min(6, 'Please confirm your password'),
}).refine((data) => data.password === data.confirm_password, {
  message: "Passwords do not match",
  path: ["confirm_password"],
})

export const updateProfileSchema = z.object({
  full_name: z.string().min(2, 'Full name must be at least 2 characters'),
  password: z.string().optional(),
})

export const changePasswordSchema = z.object({
  current_password: z.string().min(1, 'Current password is required'),
  new_password: z.string().min(6, 'New password must be at least 6 characters'),
  confirm_password: z.string().min(6, 'Please confirm your new password'),
}).refine((data) => data.new_password === data.confirm_password, {
  message: "New passwords do not match",
  path: ["confirm_password"],
})

export const checkoutSchema = z.object({
  shipping_address: z.object({
    full_name: z.string().min(2, 'Full name is required'),
    address_line1: z.string().min(5, 'Address is required'),
    city: z.string().min(2, 'City is required'),
    state: z.string().length(2, 'State must be 2 characters'),
    postal_code: z.string().min(5, 'Postal code is required'),
    country: z.string().min(2, 'Country is required'),
  }),
})
```

### VeeValidate Composables (`src/composables/useVeeValidateForm.ts`)

```typescript
import { configure, Field, Form, useForm, useField } from 'vee-validate/nuxt'
import { toTypedSchema } from '@vee-validate/zod'
import { useToast } from '~/composables/useToast'
import type { LoginFormData, RegisterFormData, ProfileFormData, CheckoutFormData } from '~/composables/validation'

export function useVeeValidateForm(validationSchema: any, initialValues = {}) {
  return {
    Form: useForm({
      validationSchema: toTypedSchema(validationSchema),
      initialValues,
    }),
  }

export function useVeeValidateField() {
  return useField()
}
```

### Vue 3 (frontend-vue) Form Example

```vue
<script setup lang="ts">
import { Field, Form, ErrorMessage } from 'vee-validate/vue'
import { useToast } from '@/composables/useToast'
import { useAuthStore } from '@/stores/auth'
import { useVeeValidateForm, useVeeValidateField } from '@/composables/useVeeValidateForm'
import { loginSchema } from '@/composables/validation'

const { handleSubmit, values, errors, isSubmitting } = useVeeValidateForm({
  validationSchema: loginSchema,
  initialValues: {
    email: '',
    password: '',
  },
})

const authStore = useAuthStore()

const handleLogin = async (values) => {
  try {
    await authStore.login(values.email, values.password)
    useToast().success('Welcome back!')
    form.reset()
  } catch (error) {
    useToast().error(error.message || 'Login failed')
  }
}
</script>

<template>
  <form @submit="handleSubmit">
    <Field name="email" v-model="values.email" type="email" />
    <ErrorMessage name="email" class="text-sm text-destructive" />
    
    <Field name="password" v-model="values.password" type="password" />
    <ErrorMessage name="password" class="text-sm text-destructive" />
    
    <button type="submit" :disabled="isSubmitting">
      {{ isSubmitting ? 'Signing in...' : 'Sign in' }}
    </button>
  </form>
</template>
```

### Nuxt 3 (frontend-nuxt) Form Example

```vue
<script setup lang="ts">
import { Field, Form, ErrorMessage } from 'vee-validate/nuxt'
import { useToast } from '~/composables/useToast'
import { useVeeValidateForm } from '~/composables/useVeeValidateForm'
import { useAuthStore } from '~/stores/auth'
import { loginSchema } from '~/composables/validation'

const { handleSubmit, values, errors, isSubmitting } = useVeeValidateForm({
  validationSchema: loginSchema,
  initialValues: {
    email: '',
    password: '',
  },
})

const authStore = useAuthStore()

const handleLogin = async (values) => {
  try {
    await authStore.login(values.email, values.password)
    useToast().success('Logged in successfully!')
    form.reset()
    navigateTo('/')
  } catch (error) {
    useToast().error(error.message || 'Login failed')
  }
}
</script>

<template>
  <form @submit="handleSubmit">
    <Field name="email" v-model="values.email" type="email" />
    <ErrorMessage name="email" class="text-sm text-destructive" />
    
    <Field name="password" v-model="values.password" type="password" />
    <ErrorMessage name="password" class="text-sm text-destructive" />
    
    <button type="submit" :disabled="isSubmitting">
      <span v-if="isSubmitting" class="flex items-center gap-2">
        <span class="animate-spin">Signing in...</span>
      </span>
      <span v-else>Sign in</span>
    </button>
  </form>
</template>
```

## Tanstack Query Integration (Both Frontends)

Tanstack Query works the same way for Vue 3 and Nuxt 3:

### Vue 3

```vue
<script setup lang="ts">
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { useApi } from '@/composables/useApi'

// Fetch data
const { data: books, isLoading } = useQuery({
  queryKey: ['books'],
  queryFn: () => useApi().getBooks(),
})

// Mutation
const queryClient = useQueryClient()

const { mutate: addToCart } = useMutation({
  mutationFn: (bookId, quantity) => useApi().addToCart(bookId, quantity),
  onSuccess: () => {
    useToast().success('Added to cart')
    queryClient.invalidateQueries({ queryKey: ['cart'] })
  },
})
</script>
```

### Nuxt 3

```vue
<script setup lang="ts">
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'

// Server-side data fetching
const { data: book, pending } = await useLazyAsyncData(
  `/books/${route.params.id}`,
  { key: `book-${route.params.id}` }
)

// Client-side mutation
const queryClient = useQueryClient()

const { mutate: addToCart } = useMutation({
  mutationFn: ({ bookId, quantity }) => {
    return await $fetch(`/api/cart/items`, {
      method: 'POST',
      body: JSON.stringify({ book_id: bookId, quantity }),
    });
  },
  onSuccess: () => {
    useToast().success('Added to cart')
    queryClient.invalidateQueries({ queryKey: ['cart'] })
  },
})
</script>
```

## Data Fetching Patterns

### When to Use VeeValidate Forms

- User forms (login, register, profile, passwords, checkout)
- Simple validation with visual feedback

### When to Use Tanstack Query

- Listing pages (books, orders)
- Cart operations (add, remove, clear)
- Book details and recommendations

## Component Patterns

### Form Components

Use VeeValidate's `<Form>`, `<Field>`, and `<ErrorMessage>` components:

```vue
<Form @submit="handleSubmit">
  <Field name="email" type="email" label="Email" />
  <Field name="password" type="password" label="Password" />
  <ErrorMessage name="email" />
  
  <button type="submit" :disabled="isSubmitting">
    {{ isSubmitting ? 'Submitting...' : 'Submit' }}
  </button>
</Form>
```

### Loading States

Follow the golden rule: **Show loading indicator ONLY when there's no data to display**

```typescript
// VeeValidate form
const { isSubmitting } = useVeeValidateForm({ validationSchema: loginSchema })

if (isSubmitting && !values.email) {
  return <LoadingSpinner />
}

return <BookList books={books} />
```

### Error Handling

Always surface errors to users with toast notifications:

```typescript
const handleFormSubmit = async (values: any) => {
  try {
    await api.submitForm(values)
    useToast().success('Form submitted successfully!')
  } catch (error) {
    useToast().error(error.message || 'Form submission failed')
  }
}
```

## Migration: Tanstack Form → VeeValidate

If you're converting forms from Tanstack to VeeValidate:

**1. Change imports:**
```vue
// Remove Tanstack imports
// import { useForm } from '@tanstack/vue-form'

// Add VeeValidate imports
import { Form, Field, ErrorMessage } from 'vee-validate/nuxt'
import { useVeeValidateForm } from '@/composables/useVeeValidateForm'
```

**2. Update form setup:**
```vue
// Tanstack Form
const form = useForm({
  validationSchema: loginSchema,
  defaultValues: { email: '', password: '' },
})

// VeeValidate
const { handleSubmit, values, errors, isSubmitting } = useVeeValidateForm({
  validationSchema: loginSchema,
  initialValues: {
    email: '',
    password: '',
  },
})
```

**3. Replace form components:**
```vue
// Tanstack Form
<Button type="submit">{{ isSubmitting ? 'Processing...' : 'Submit' }}</Button>

// VeeValidate
<Form @submit="handleSubmit">
  <Field name="email" type="email" />
  <ErrorMessage name="email" />
  <Button type="submit" :disabled="isSubmitting">
    {{ isSubmitting ? 'Processing...' : 'Submit' }}
  </Button>
</Form>
```

## Checklist

Before completing a form feature:

**VeeValidate Integration:**
- [ ] Using `useVeeValidateForm` composable with Zod schema
- [ ] Form uses `<Form>`, `<Field>`, `<ErrorMessage>` components
- [ ] Error messages displayed using `<ErrorMessage>` components
- [ ] Submit button disabled during form submission

**Tanstack Query Integration:**
- [ ] Data fetching uses `useQuery` or `useLazyAsyncData` (Nuxt 3)
- [ ] Mutations use `useMutation` with proper onSuccess callbacks
- [ ] Query client properly configured via `QueryClientProvider`
- [ ] Cache invalidation on successful operations

**Validation:**
- [ ] Zod schemas defined with proper constraints
- [ ] Schema validation works correctly with VeeValidate
