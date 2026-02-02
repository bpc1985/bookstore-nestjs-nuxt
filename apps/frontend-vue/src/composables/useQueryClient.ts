import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'

export function useApiClient() {
  return {
    useQuery,
    useMutation,
    useQueryClient,
  }
}
