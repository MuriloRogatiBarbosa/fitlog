

<template>
  <nav class="navbar">
    <RouterLink to="/dashboard" class="brand">
      FIT<span>LOG</span>
    </RouterLink>

    <div class="nav-links">
      <RouterLink to="/dashboard" :class="{ active: $route.path === '/dashboard' }">
        📊 Dashboard
      </RouterLink>
      <RouterLink to="/treinos" :class="{ active: $route.path === '/treinos' }">
        💪 Treinos
      </RouterLink>
      <RouterLink to="/historico" :class="{ active: $route.path === '/historico' }">
        📅 Histórico
      </RouterLink>
    </div>

    <div class="nav-user">
      <span class="username">{{ authStore.user?.displayName || authStore.user?.email }}</span>
      <button class="btn btn-secondary btn-sm" @click="handleLogout">Sair</button>
    </div>

    
    <button class="burger" @click="menuOpen = !menuOpen">☰</button>

    <div class="mobile-menu" v-if="menuOpen" @click="menuOpen = false">
      <RouterLink to="/dashboard">📊 Dashboard</RouterLink>
      <RouterLink to="/treinos">💪 Treinos</RouterLink>
      <RouterLink to="/historico">📅 Histórico</RouterLink>
      <button class="btn btn-danger" @click="handleLogout">Sair</button>
    </div>
  </nav>
</template>

<script setup>
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '../store/auth'

const authStore = useAuthStore()
const router = useRouter()
const menuOpen = ref(false)

const handleLogout = async () => {
  await authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.navbar {
  position: fixed; top: 0; left: 0; right: 0; z-index: 100;
  height: 70px;
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 32px;
  background: rgba(13,13,13,0.95);
  border-bottom: 1px solid var(--border);
  backdrop-filter: blur(10px);
}
.brand {
  font-family: var(--font-display);
  font-size: 28px;
  letter-spacing: 2px;
  color: var(--text);
}
.brand span { color: var(--accent); }

.nav-links { display: flex; gap: 8px; }
.nav-links a {
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-muted);
  transition: all .2s;
}
.nav-links a:hover, .nav-links a.active {
  color: var(--accent);
  background: rgba(200,241,53,0.08);
}

.nav-user { display: flex; align-items: center; gap: 12px; }
.username { font-size: 13px; color: var(--text-muted); max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.btn-sm { padding: 7px 14px; font-size: 13px; }

.burger { display: none; background: none; color: var(--text); font-size: 24px; cursor: pointer; }

.mobile-menu {
  display: none;
  position: fixed; top: 70px; left: 0; right: 0;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  flex-direction: column;
  padding: 16px;
  gap: 8px;
}
.mobile-menu a {
  padding: 12px 16px;
  border-radius: 8px;
  color: var(--text);
  font-weight: 500;
}
.mobile-menu a:hover { background: var(--surface2); }

@media (max-width: 768px) {
  .nav-links, .nav-user .username { display: none; }
  .burger { display: block; }
  .mobile-menu { display: flex; }
}
</style>
