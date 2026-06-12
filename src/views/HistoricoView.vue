<!-- src/views/HistoricoView.vue -->
<template>
  <div class="page-container">
    <div class="page-header fade-in">
      <div>
        <h1>📅 Histórico</h1>
        <p class="sub">Acompanhe sua evolução ao longo do tempo</p>
      </div>
    </div>

    <!-- Filtros -->
    <div class="filtros card fade-in" style="animation-delay:.1s">
      <div class="filtro-group">
        <label>Tipo</label>
        <select v-model="filtroTipo">
          <option value="">Todos</option>
          <option>Musculação</option>
          <option>Cardio</option>
          <option>Funcional</option>
          <option>Yoga</option>
          <option>HIIT</option>
          <option>Outro</option>
        </select>
      </div>
      <div class="filtro-group">
        <label>Nível</label>
        <select v-model="filtroNivel">
          <option value="">Todos</option>
          <option>Iniciante</option>
          <option>Intermediário</option>
          <option>Avançado</option>
        </select>
      </div>
      <div class="filtro-group">
        <label>Buscar</label>
        <input v-model="busca" placeholder="Nome do treino..." />
      </div>
      <button class="btn btn-secondary" @click="limparFiltros">Limpar</button>
    </div>

    <!-- Resultados -->
    <div class="resultados-header fade-in" style="animation-delay:.2s">
      <span>{{ treinosFiltrados.length }} treino(s) encontrado(s)</span>
    </div>

    <div v-if="treinosStore.loading" class="loading-msg fade-in">Carregando...</div>

    <div v-else-if="treinosFiltrados.length === 0" class="empty-state card fade-in">
      <div class="empty-icon">🔍</div>
      <p>Nenhum treino encontrado.</p>
    </div>

    <div v-else class="historico-list fade-in" style="animation-delay:.25s">
      <!-- Agrupado por mês -->
      <div v-for="(grupo, mes) in treinosPorMes" :key="mes" class="mes-grupo">
        <div class="mes-header">{{ mes }}</div>
        <div class="treino-row card" v-for="t in grupo" :key="t.id">
          <div class="row-left">
            <span class="badge tipo-badge" :style="{ background: tipoCor(t.tipo) + '22', color: tipoCor(t.tipo) }">
              {{ tipoEmoji(t.tipo) }} {{ t.tipo }}
            </span>
            <div>
              <h3>{{ t.nome }}</h3>
              <span class="data-label">{{ formatDate(t.criadoEm) }}</span>
            </div>
          </div>
          <div class="row-stats">
            <div class="rs">⏱ {{ t.duracao }}min</div>
            <div class="rs">🔄 {{ t.series }} séries</div>
            <div class="rs" v-if="t.carga">💪 {{ t.carga }}kg</div>
            <span class="badge nivel-badge" :style="{ background: nivelCor(t.nivel) + '22', color: nivelCor(t.nivel) }">{{ t.nivel }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useTreinosStore } from '../store/treinos'

const treinosStore = useTreinosStore()
const filtroTipo = ref('')
const filtroNivel = ref('')
const busca = ref('')

const limparFiltros = () => { filtroTipo.value = ''; filtroNivel.value = ''; busca.value = '' }

const treinosFiltrados = computed(() => {
  return treinosStore.treinos.filter(t => {
    if (filtroTipo.value && t.tipo !== filtroTipo.value) return false
    if (filtroNivel.value && t.nivel !== filtroNivel.value) return false
    if (busca.value && !t.nome.toLowerCase().includes(busca.value.toLowerCase())) return false
    return true
  })
})

const treinosPorMes = computed(() => {
  const grupos = {}
  treinosFiltrados.value.forEach(t => {
    const d = t.criadoEm?.toDate ? t.criadoEm.toDate() : new Date(t.criadoEm)
    const mes = isNaN(d) ? 'Sem data' : d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase())
    if (!grupos[mes]) grupos[mes] = []
    grupos[mes].push(t)
  })
  return grupos
})

const tipoCor = (tipo) => ({ 'Musculação': '#c8f135', 'Cardio': '#f97316', 'Funcional': '#8b5cf6', 'Yoga': '#ec4899', 'HIIT': '#ef4444', 'Outro': '#6b7280' })[tipo] || '#6b7280'
const tipoEmoji = (tipo) => ({ 'Musculação': '🏋️', 'Cardio': '🏃', 'Funcional': '⚡', 'Yoga': '🧘', 'HIIT': '🔥', 'Outro': '💪' })[tipo] || '💪'
const nivelCor = (n) => ({ 'Iniciante': '#22c55e', 'Intermediário': '#f59e0b', 'Avançado': '#ef4444' })[n] || '#6b7280'
const formatDate = (ts) => { const d = ts?.toDate ? ts.toDate() : new Date(ts); return isNaN(d) ? '' : d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }) }

onMounted(() => treinosStore.fetchTreinos())
</script>

<style scoped>
.page-container { max-width: 1100px; margin: 0 auto; padding: 40px 24px; }
.page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; }
.page-header h1 { font-size: 32px; font-weight: 700; margin-bottom: 4px; }
.sub { color: var(--text-muted); }

.filtros { display: flex; gap: 16px; align-items: flex-end; flex-wrap: wrap; margin-bottom: 20px; }
.filtro-group { display: flex; flex-direction: column; gap: 6px; min-width: 150px; flex: 1; }
.filtro-group label { font-size: 12px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: .5px; }
.filtros select, .filtros input { margin: 0; }

.resultados-header { color: var(--text-muted); font-size: 13px; margin-bottom: 16px; }
.loading-msg { color: var(--text-muted); }

.empty-state { text-align: center; padding: 48px; }
.empty-icon { font-size: 48px; margin-bottom: 12px; }
.empty-state p { color: var(--text-muted); }

.mes-grupo { margin-bottom: 32px; }
.mes-header { font-family: var(--font-display); font-size: 22px; letter-spacing: 2px; color: var(--accent); margin-bottom: 12px; text-transform: uppercase; }
.historico-list { display: flex; flex-direction: column; gap: 0; }

.treino-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; transition: border-color .2s; }
.treino-row:hover { border-color: var(--accent); }
.row-left { display: flex; align-items: center; gap: 16px; }
.tipo-badge { font-size: 12px; white-space: nowrap; }
.treino-row h3 { font-size: 15px; font-weight: 600; margin-bottom: 2px; }
.data-label { font-size: 12px; color: var(--text-muted); }
.row-stats { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
.rs { font-size: 13px; color: var(--text-muted); white-space: nowrap; }
.nivel-badge { font-size: 11px; }

@media (max-width: 768px) {
  .treino-row { flex-direction: column; align-items: flex-start; gap: 12px; }
  .row-stats { gap: 10px; }
}
</style>
