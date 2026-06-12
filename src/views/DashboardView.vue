<!-- src/views/DashboardView.vue -->
<template>
  <div class="dashboard page-container">
    <div class="page-header fade-in">
      <div>
        <h1>Olá, <span class="accent">{{ firstName }}</span> 👋</h1>
        <p class="sub">Aqui está seu resumo de treinos</p>
      </div>
      <RouterLink to="/treinos" class="btn btn-primary">+ Novo Treino</RouterLink>
    </div>

    <div class="stats-grid fade-in" style="animation-delay:.1s">
      <div class="stat-card card">
        <div class="stat-icon">🏋️</div>
        <div class="stat-value">{{ stats.total }}</div>
        <div class="stat-label">Total de Treinos</div>
      </div>
      <div class="stat-card card">
        <div class="stat-icon">📅</div>
        <div class="stat-value">{{ stats.semana }}</div>
        <div class="stat-label">Treinos esta Semana</div>
      </div>
      <div class="stat-card card">
        <div class="stat-icon">🔥</div>
        <div class="stat-value">{{ stats.streak }}</div>
        <div class="stat-label">Dias Consecutivos</div>
      </div>
      <div class="stat-card card">
        <div class="stat-icon">⏱️</div>
        <div class="stat-value">{{ stats.minutos }}<span class="unit">min</span></div>
        <div class="stat-label">Tempo Total</div>
      </div>
    </div>

    <div class="recent-section fade-in" style="animation-delay:.2s">
      <h2>Treinos Recentes</h2>
      <div v-if="treinosStore.loading" class="loading-msg">Carregando...</div>
      <div v-else-if="treinosStore.treinos.length === 0" class="empty-state card">
        <div class="empty-icon">💪</div>
        <p>Nenhum treino registrado ainda.</p>
        <RouterLink to="/treinos" class="btn btn-primary">Adicionar primeiro treino</RouterLink>
      </div>
      <div v-else class="treinos-list">
        <div
          class="treino-item card"
          v-for="treino in recentTreinos"
          :key="treino.id"
        >
          <div class="treino-left">
            <span class="tipo-badge badge" :style="{ background: tipoCor(treino.tipo) + '22', color: tipoCor(treino.tipo) }">
              {{ tipoEmoji(treino.tipo) }} {{ treino.tipo }}
            </span>
            <h3>{{ treino.nome }}</h3>
            <p class="treino-data">{{ formatDate(treino.criadoEm) }}</p>
          </div>
          <div class="treino-right">
            <div class="treino-stat"><span>⏱</span> {{ treino.duracao }} min</div>
            <div class="treino-stat"><span>💪</span> {{ treino.series }} séries</div>
          </div>
        </div>
      </div>
      <RouterLink v-if="treinosStore.treinos.length > 3" to="/historico" class="ver-mais">
        Ver histórico completo →
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '../store/auth'
import { useTreinosStore } from '../store/treinos'

const authStore = useAuthStore()
const treinosStore = useTreinosStore()

const firstName = computed(() => {
  const name = authStore.user?.displayName || authStore.user?.email || ''
  return name.split(' ')[0].split('@')[0]
})

const recentTreinos = computed(() => treinosStore.treinos.slice(0, 5))

const stats = computed(() => {
  const all = treinosStore.treinos
  const agora = new Date()
  const inicioSemana = new Date(agora); inicioSemana.setDate(agora.getDate() - agora.getDay())
  
  const semana = all.filter(t => {
    const d = t.criadoEm?.toDate ? t.criadoEm.toDate() : new Date(t.criadoEm)
    return d >= inicioSemana
  }).length

  const minutos = all.reduce((s, t) => s + (parseInt(t.duracao) || 0), 0)

  // Streak simples: dias únicos consecutivos a partir de hoje
  const dias = [...new Set(all.map(t => {
    const d = t.criadoEm?.toDate ? t.criadoEm.toDate() : new Date(t.criadoEm)
    return d.toDateString()
  }))]
  let streak = 0
  const today = new Date()
  for (let i = 0; i < 30; i++) {
    const d = new Date(today); d.setDate(today.getDate() - i)
    if (dias.includes(d.toDateString())) streak++
    else if (i > 0) break
  }

  return { total: all.length, semana, minutos, streak }
})

const tipoCor = (tipo) => {
  const cores = { 'Musculação': '#c8f135', 'Cardio': '#f97316', 'Funcional': '#8b5cf6', 'Yoga': '#ec4899', 'HIIT': '#ef4444', 'Outro': '#6b7280' }
  return cores[tipo] || cores['Outro']
}
const tipoEmoji = (tipo) => {
  const emojis = { 'Musculação': '🏋️', 'Cardio': '🏃', 'Funcional': '⚡', 'Yoga': '🧘', 'HIIT': '🔥', 'Outro': '💪' }
  return emojis[tipo] || '💪'
}
const formatDate = (ts) => {
  const d = ts?.toDate ? ts.toDate() : new Date(ts)
  if (isNaN(d)) return ''
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

onMounted(() => treinosStore.fetchTreinos())
</script>

<style scoped>
.page-container { max-width: 1100px; margin: 0 auto; padding: 40px 24px; }
.page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; }
.page-header h1 { font-size: 32px; font-weight: 700; margin-bottom: 4px; }
.page-header .sub { color: var(--text-muted); }
.accent { color: var(--accent); }

.stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 40px; }
.stat-card { text-align: center; }
.stat-icon { font-size: 28px; margin-bottom: 8px; }
.stat-value { font-family: var(--font-display); font-size: 42px; color: var(--accent); letter-spacing: 1px; line-height: 1; }
.unit { font-size: 18px; }
.stat-label { font-size: 12px; color: var(--text-muted); margin-top: 4px; font-weight: 500; text-transform: uppercase; letter-spacing: 1px; }

.recent-section h2 { font-size: 20px; font-weight: 700; margin-bottom: 16px; }
.loading-msg { color: var(--text-muted); }

.empty-state { text-align: center; padding: 48px; }
.empty-icon { font-size: 48px; margin-bottom: 12px; }
.empty-state p { color: var(--text-muted); margin-bottom: 20px; }

.treinos-list { display: flex; flex-direction: column; gap: 12px; }
.treino-item { display: flex; justify-content: space-between; align-items: center; transition: border-color .2s; }
.treino-item:hover { border-color: var(--accent); }
.tipo-badge { font-size: 12px; margin-bottom: 6px; }
.treino-item h3 { font-size: 16px; font-weight: 600; margin-bottom: 4px; }
.treino-data { font-size: 12px; color: var(--text-muted); }
.treino-right { display: flex; gap: 16px; }
.treino-stat { font-size: 13px; color: var(--text-muted); display: flex; align-items: center; gap: 4px; }

.ver-mais { display: block; text-align: center; margin-top: 16px; color: var(--accent); font-size: 14px; font-weight: 600; }
.ver-mais:hover { text-decoration: underline; }

@media (max-width: 768px) {
  .stats-grid { grid-template-columns: repeat(2, 1fr); }
  .page-header { flex-direction: column; gap: 16px; }
  .treino-item { flex-direction: column; align-items: flex-start; gap: 12px; }
}
</style>
