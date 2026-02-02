<template>
  <div class="container py-12">
    <div class="max-w-md mx-auto">
      <div class="mb-8 text-center">
        <h1 class="text-3xl font-bold mb-2">Welcome Back</h1>
        <p class="text-muted-foreground">Sign in to your account to continue</p>
      </div>

      <Card>
        <CardContent>
          <Form :validation-schema="toTypedSchema(loginSchema)" @submit="handleLogin" class="space-y-4">
            <Field name="email" v-slot="{ field, errorMessage }">
              <div>
                <Label for="email">Email</Label>
                <Input
                  id="email"
                  v-bind="field"
                  type="email"
                  placeholder="you@example.com"
                  class="w-full"
                />
                <p v-if="errorMessage" class="text-sm text-destructive mt-1">
                  {{ errorMessage }}
                </p>
              </div>
            </Field>

            <Field name="password" v-slot="{ field, errorMessage }">
              <div>
                <Label for="password">Password</Label>
                <Input
                  id="password"
                  v-bind="field"
                  type="password"
                  placeholder="••••"
                  class="w-full"
                />
                <p v-if="errorMessage" class="text-sm text-destructive mt-1">
                  {{ errorMessage }}
                </p>
              </div>
            </Field>

            <Button type="submit" class="w-full" :disabled="isSubmitting">
              <span v-if="isSubmitting">Signing in...</span>
              <span v-else>Sign in</span>
            </Button>
          </Form>

          <div class="mt-6 text-center text-sm">
            <span class="text-muted-foreground">
              Don&apos;t have an account?
            </span>
            <NuxtLink to="/register" class="text-primary hover:underline font-medium">
              Sign up
            </NuxtLink>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import { useToast } from '~/composables/useToast'
import { loginSchema, type LoginFormData } from '~/composables/validation'
import { toTypedSchema } from '@vee-validate/zod'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const toast = useToast()
const isSubmitting = ref(false)

const handleLogin = async (values: LoginFormData) => {
  isSubmitting.value = true
  try {
    await authStore.login(values.email, values.password)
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
