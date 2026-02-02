import { useForm } from 'vee-validate/nuxt'
import { toTypedSchema } from '@vee-validate/zod'

export function useVeeValidateForm(schema?: any) {
  const form = useForm({
    validationSchema: schema ? toTypedSchema(schema) : undefined,
  })

  const handleSubmit = form.handleSubmit

  const reset = () => form.resetForm()

  return {
    handleSubmit,
    reset,
    values: form.values,
    errors: form.errors,
    isSubmitting: form.isSubmitting,
  }
}

