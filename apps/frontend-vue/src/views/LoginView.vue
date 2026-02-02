<template>
  <div class="container py-12">
    <div class="max-w-md mx-auto">
      <div class="mb-8 text-center">
        <h1 class="text-3xl font-bold mb-2">Welcome Back</h1>
        <p class="text-muted-foreground">Sign in to your account to continue</p>
      </div>

      <Card>
        <CardContent class="pt-6">
          <form @submit.prevent="handleLogin" class="space-y-4">
            <div class="space-y-2">
              <Label for="email">Email</Label>
              <Input
                id="email"
                v-model="email"
                type="email"
                placeholder="you@example.com"
                :disabled="isSubmitting"
              />
              <p v-if="errors.email" class="text-sm text-destructive">{{ errors.email }}</p>
            </div>

            <div class="space-y-2">
              <Label for="password">Password</Label>
              <Input
                id="password"
                v-model="password"
                type="password"
                placeholder="••••••"
                :disabled="isSubmitting"
              />
              <p v-if="errors.password" class="text-sm text-destructive">{{ errors.password }}</p>
            </div>

            <Button type="submit" class="w-full" :disabled="isSubmitting">
              <span v-if="isSubmitting" class="flex items-center gap-2">
                <Loader2 class="h-4 w-4 animate-spin" />
                Signing in...
              </span>
              <span v-else>Sign in</span>
            </Button>
          </form>

          <div class="mt-6 text-center text-sm">
            <span class="text-muted-foreground">
              Don't have an account?
            </span>
            <RouterLink to="/register" class="text-primary hover:underline font-medium ml-1">
              Sign up
            </RouterLink>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Loader2 } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'
import { loginSchema } from '@/composables/validation'

const router = useRouter()
const route = useRoute()
const toast = useToast()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const isSubmitting = ref(false)
const errors = reactive<{ email?: string; password?: string }>({})

const validate = () => {
  errors.email = undefined
  errors.password = undefined

  const result = loginSchema.safeParse({ email: email.value, password: password.value })
  if (!result.success) {
    for (const issue of result.error.issues) {
      const field = issue.path[0] as 'email' | 'password'
      errors[field] = issue.message
    }
    return false
  }
  return true
}

const handleLogin = async () => {
  if (!validate()) return

  isSubmitting.value = true
  try {
    await authStore.login(email.value, password.value)
    toast.success('Welcome back!')
    const redirect = route.query.redirect as string | undefined
    router.push(redirect || '/')
  } catch (error: any) {
    toast.error(error.message || 'Login failed')
  } finally {
    isSubmitting.value = false
  }
}
</script>
