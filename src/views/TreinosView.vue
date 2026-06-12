<!-- src/views/TreinosView.vue -->
<template>
  <div class="page-container">
    <div class="page-header fade-in">
      <div>
        <h1>💪 Meus Treinos</h1>
        <p class="sub">Registre e gerencie seus treinos</p>
      </div>
      <button class="btn btn-primary" @click="abrirModal()">+ Novo Treino</button>
    </div>

    <!-- Lista de treinos -->
    <div v-if="treinosStore.loading" class="loading-msg fade-in">Carregando treinos...</div>

    <div v-else-if="treinosStore.treinos.length === 0" class="empty-state card fade-in">
      <div class="empty-icon">🏋️</div>
      <p>Nenhum treino registrado ainda.</p>
      <button class="btn btn-primary" @click="abrirModal()">Adicionar primeiro treino</button>
    </div>

    <div v-else class="treinos-grid fade-in">
      <div class="treino-card card" v-for="treino in treinosStore.treinos" :key="treino.id">
        <div class="card-top">
          <span class="badge tipo-badge" :style="{ background: tipoCor(treino.tipo) + '22', color: tipoCor(treino.tipo) }">
            {{ tipoEmoji(treino.tipo) }} {{ treino.tipo }}
          </span>
          <div class="card-actions">
            <button class="icon-btn" title="Editar" @click="abrirModal(treino)">✏️</button>
            <button class="icon-btn danger" title="Excluir" @click="confirmarDelete(treino)">🗑️</button>
          </div>
        </div>
        <h3>{{ treino.nome }}</h3>
        <p class="treino-desc" v-if="treino.descricao">{{ treino.descricao }}</p>
        <div class="treino-stats">
          <div class="ts"><span>⏱</span> {{ treino.duracao }} min</div>
          <div class="ts"><span>🔄</span> {{ treino.series }} séries</div>
          <div class="ts"><span>📊</span> {{ treino.carga || '-' }} kg</div>
        </div>
        <div class="card-footer">
          <span class="data-label">{{ formatDate(treino.criadoEm) }}</span>
          <span class="nivel-badge badge" :style="{ background: nivelCor(treino.nivel) + '22', color: nivelCor(treino.nivel) }">
            {{ treino.nivel }}
          </span>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <Teleport to="body">
      <div class="modal-overlay" v-if="modalAberto" @click.self="fecharModal">
        <div class="modal card fade-in">
          <div class="modal-header">
            <h2>{{ editando ? 'Editar Treino' : 'Novo Treino' }}</h2>
            <button class="close-btn" @click="fecharModal">✕</button>
          </div>

          <div class="form-grid">
            <div class="form-group full">
              <label>Nome do Treino *</label>
              <input v-model="form.nome" placeholder="Ex: Treino A - Peito e Tríceps" />
            </div>
            <div class="form-group">
              <label>Tipo *</label>
              <select v-model="form.tipo">
                <option value="">Selecione</option>
                <option>Musculação</option>
                <option>Cardio</option>
                <option>Funcional</option>
                <option>Yoga</option>
                <option>HIIT</option>
                <option>Outro</option>
              </select>
            </div>
            <div class="form-group">
              <label>Nível</label>
              <select v-model="form.nivel">
                <option>Iniciante</option>
                <option>Intermediário</option>
                <option>Avançado</option>
              </select>
            </div>
            <div class="form-group">
              <label>Duração (min) *</label>
              <input v-model="form.duracao" type="number" placeholder="60" min="1" />
            </div>
            <div class="form-group">
              <label>Séries</label>
              <input v-model="form.series" type="number" placeholder="3" min="1" />
            </div>
            <div class="form-group">
              <label>Carga (kg)</label>
              <input v-model="form.carga" type="number" placeholder="50" min="0" />
            </div>
            <div class="form-group">
              <label>Repetições</label>
              <input v-model="form.repeticoes" type="number" placeholder="12" min="1" />
            </div>
            <div class="form-group full">
              <label>Descrição / Observações</label>
              <textarea v-model="form.descricao" rows="3" placeholder="Exercícios, notas, como foi o treino..."></textarea>
            </div>
          </div>

          <div class="error-msg" v-if="formError">{{ formError }}</div>

          <div class="modal-actions">
            <button class="btn btn-secondary" @click="fecharModal">Cancelar</button>
            <button class="btn btn-primary" @click="salvar" :disabled="saving">
              {{ saving ? 'Salvando...' : (editando ? 'Salvar alterações' : 'Adicionar treino') }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Confirm delete -->
    <Teleport to="body">
      <div class="modal-overlay" v-if="deleteTarget" @click.self="deleteTarget = null">
        <div class="modal card fade-in" style="max-width:400px">
          <h2>Excluir treino?</h2>
          <p style="color:var(--text-muted);margin:12px 0 24px">
            Tem certeza que deseja excluir <strong>{{ deleteTarget?.nome }}</strong>? Esta ação não pode ser desfeita.
          </p>
          <div class="modal-actions">
            <button class="btn btn-secondary" @click="deleteTarget = null">Cancelar</button>
            <button class="btn btn-danger" @click="executarDelete" :disabled="saving">
              {{ saving ? 'Excluindo...' : 'Excluir' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useTreinosStore } from '../store/treinos'

const treinosStore = useTreinosStore()
const modalAberto = ref(false)
const editando = ref(null)
const deleteTarget = ref(null)
const saving = ref(false)
const formError = ref('')

const form = reactive({ nome: '', tipo: '', nivel: 'Intermediário', duracao: '', series: '', carga: '', repeticoes: '', descricao: '' })

const abrirModal = (treino = null) => {
  formError.value = ''
  if (treino) {
    editando.value = treino
    Object.assign(form, { nome: treino.nome, tipo: treino.tipo, nivel: treino.nivel, duracao: treino.duracao, series: treino.series, carga: treino.carga || '', repeticoes: treino.repeticoes || '', descricao: treino.descricao || '' })
  } else {
    editando.value = null
    Object.assign(form, { nome: '', tipo: '', nivel: 'Intermediário', duracao: '', series: '', carga: '', repeticoes: '', descricao: '' })
  }
  modalAberto.value = true
}
const fecharModal = () => { modalAberto.value = false }

const salvar = async () => {
  formError.value = ''
  if (!form.nome || !form.tipo || !form.duracao) {
    formError.value = 'Preencha os campos obrigatórios (*).'
    return
  }
  saving.value = true
  try {
    const data = { nome: form.nome, tipo: form.tipo, nivel: form.nivel, duracao: parseInt(form.duracao), series: parseInt(form.series) || 0, carga: parseFloat(form.carga) || 0, repeticoes: parseInt(form.repeticoes) || 0, descricao: form.descricao }
    if (editando.value) {
      await treinosStore.updateTreino(editando.value.id, data)
    } else {
      await treinosStore.addTreino(data)
    }
    fecharModal()
  } catch (e) {
    formError.value = 'Erro ao salvar. Tente novamente.'
  }
  saving.value = false
}

const confirmarDelete = (treino) => { deleteTarget.value = treino }
const executarDelete = async () => {
  saving.value = true
  await treinosStore.deleteTreino(deleteTarget.value.id)
  deleteTarget.value = null
  saving.value = false
}

const tipoCor = (tipo) => ({ 'Musculação': '#c8f135', 'Cardio': '#f97316', 'Funcional': '#8b5cf6', 'Yoga': '#ec4899', 'HIIT': '#ef4444', 'Outro': '#6b7280' })[tipo] || '#6b7280'
const tipoEmoji = (tipo) => ({ 'Musculação': '🏋️', 'Cardio': '🏃', 'Funcional': '⚡', 'Yoga': '🧘', 'HIIT': '🔥', 'Outro': '💪' })[tipo] || '💪'
const nivelCor = (n) => ({ 'Iniciante': '#22c55e', 'Intermediário': '#f59e0b', 'Avançado': '#ef4444' })[n] || '#6b7280'
const formatDate = (ts) => { const d = ts?.toDate ? ts.toDate() : new Date(ts); return isNaN(d) ? '' : d.toLocaleDateString('pt-BR') }

onMounted(() => treinosStore.fetchTreinos())
</script>

<style scoped>
.page-container { max-width: 1100px; margin: 0 auto; padding: 40px 24px; }
.page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; }
.page-header h1 { font-size: 32px; font-weight: 700; margin-bottom: 4px; }
.sub { color: var(--text-muted); }
.loading-msg { color: var(--text-muted); }

.empty-state { text-align: center; padding: 48px; }
.empty-icon { font-size: 48px; margin-bottom: 12px; }
.empty-state p { color: var(--text-muted); margin-bottom: 20px; }

.treinos-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px; }
.treino-card { display: flex; flex-direction: column; gap: 10px; transition: border-color .2s; }
.treino-card:hover { border-color: var(--accent); }
.card-top { display: flex; justify-content: space-between; align-items: center; }
.card-actions { display: flex; gap: 4px; }
.icon-btn { background: none; color: var(--text-muted); padding: 4px 8px; border-radius: 6px; font-size: 16px; transition: background .2s; }
.icon-btn:hover { background: var(--surface2); }
.icon-btn.danger:hover { background: rgba(255,77,77,0.15); }
.treino-card h3 { font-size: 16px; font-weight: 700; }
.treino-desc { font-size: 13px; color: var(--text-muted); line-height: 1.5; }
.treino-stats { display: flex; gap: 16px; }
.ts { font-size: 13px; color: var(--text-muted); display: flex; align-items: center; gap: 4px; }
.card-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 4px; }
.data-label { font-size: 12px; color: var(--text-muted); }
.nivel-badge { font-size: 11px; }

/* Modal */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.7); display: flex; align-items: center; justify-content: center; z-index: 200; padding: 24px; backdrop-filter: blur(4px); }
.modal { width: 100%; max-width: 600px; max-height: 90vh; overflow-y: auto; }
.modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.modal-header h2 { font-size: 22px; font-weight: 700; }
.close-btn { background: none; color: var(--text-muted); font-size: 20px; padding: 4px; border-radius: 4px; }
.close-btn:hover { color: var(--text); background: var(--surface2); }

.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.form-group { display: flex; flex-direction: column; gap: 6px; }
.form-group.full { grid-column: 1 / -1; }
.form-group label { font-size: 13px; font-weight: 600; color: var(--text-muted); }

.modal-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 24px; }
.error-msg { background: rgba(255,77,77,0.1); border: 1px solid rgba(255,77,77,0.3); color: var(--danger); padding: 10px 14px; border-radius: 8px; font-size: 13px; margin-top: 8px; }

@media (max-width: 768px) {
  .form-grid { grid-template-columns: 1fr; }
  .page-header { flex-direction: column; gap: 16px; }
}
</style>
