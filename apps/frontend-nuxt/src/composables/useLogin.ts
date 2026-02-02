import { createFetch, useAsyncData, useLazyFetch } from 'nuxt/app'
import { useForm, useField } from 'vee-validate/nuxt'
import { z } from 'zod'
import { useToast } from '~/composables/useToast'
import { useAuthStore } from '~/stores/auth'
import { loginSchema } from '~/composables/validation'
import type { LoginFormData } from '~/composables/validation'

export function useLogin() {
  return useForm({
    validationSchema: toTypedSchema(loginSchema),
    initialValues: {
      email: '',
      password: '',
    },
  })
}
