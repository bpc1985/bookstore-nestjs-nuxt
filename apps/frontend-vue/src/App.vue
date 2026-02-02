<template>
  <div class="flex min-h-screen flex-col">
    <template v-if="authStore.isInitialized">
      <Header />
      <main class="flex-1">
        <RouterView />
      </main>
      <Footer />
    </template>
    <div v-else class="flex-1 flex items-center justify-center">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
    <Toaster richColors position="top-right" />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterView } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import Header from '@/components/layout/Header.vue'
import Footer from '@/components/layout/Footer.vue'

const authStore = useAuthStore()

onMounted(async () => {
  if (!authStore.isInitialized) {
    await authStore.initialize()
  }
})
</script>
