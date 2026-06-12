
<template>
  <div>
    <NavBar v-if="authStore.user && !authStore.loading" />
    <main :class="authStore.user ? 'with-nav' : ''">
      <RouterView v-if="!authStore.loading" />
      <div v-else class="loading-screen">
        <div class="spinner"></div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { RouterView } from 'vue-router'
import NavBar from './components/NavBar.vue'
import { useAuthStore } from './store/auth'
const authStore = useAuthStore()
</script>

<style scoped>
.with-nav { padding-top: 70px; }
.loading-screen {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}
.spinner {
  width: 40px; height: 40px;
  border: 3px solid var(--border);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin .7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
