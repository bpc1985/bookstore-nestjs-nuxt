import { toast as sonnerToast } from 'vue-sonner'

export function useToast() {
  return {
    success: (message: string) => {
      sonnerToast.success(message)
    },
    error: (message: string) => {
      sonnerToast.error(message)
    },
    info: (message: string) => {
      sonnerToast(message)
    },
    warning: (message: string) => {
      sonnerToast.warning(message)
    },
  }
}
