<!-- src/views/CadastroView.vue -->
<template>
  <div class="auth-page">
    <div class="auth-left">
      <div class="auth-brand">FIT<span>LOG</span></div>
      <p class="auth-tagline">Comece sua jornada.<br>Cada rep conta.</p>
    </div>

    <div class="auth-right">
      <div class="auth-card card fade-in">
        <h2>Criar conta</h2>
        <p class="sub">Junte-se a nós e comece a treinar!</p>

        <div class="error-msg" v-if="authStore.error">{{ authStore.error }}</div>

        <div class="form-group">
          <label>Nome</label>
          <input v-model="nome" type="text" placeholder="Seu nome" />
        </div>
        <div class="form-group">
          <label>E-mail</label>
          <input v-model="email" type="email" placeholder="seu@email.com" />
        </div>
        <div class="form-group">
          <label>Senha</label>
          <input v-model="senha" type="password" placeholder="Mínimo 6 caracteres" />
        </div>
        <div class="form-group">
          <label>Confirmar Senha</label>
          <input v-model="confirmar" type="password" placeholder="Repita a senha" @keyup.enter="handleRegister" />
        </div>

        <div class="error-msg" v-if="senhaError">{{ senhaError }}</div>

        <button class="btn btn-primary w-full" @click="handleRegister" :disabled="loading">
          {{ loading ? 'Criando conta...' : 'Cadastrar' }}
        </button>

        <p class="toggle-link">
          Já tem conta? <RouterLink to="/login">Fazer login</RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '../store/auth'

const authStore = useAuthStore()
const router = useRouter()
const nome = ref('')
const email = ref('')
const senha = ref('')
const confirmar = ref('')
const loading = ref(false)
const senhaError = ref('')

const handleRegister = async () => {
  senhaError.value = ''
  if (!nome.value || !email.value || !senha.value) return
  if (senha.value !== confirmar.value) {
    senhaError.value = 'As senhas não coincidem.'
    return
  }
  loading.value = true
  try {
    await authStore.register(nome.value, email.value, senha.value)
    router.push('/dashboard')
  } catch {}
  loading.value = false
}
</script>

<style scoped>
.auth-page { min-height: 100vh; display: flex; }
.auth-left {
  flex: 1;
  display: flex; flex-direction: column; justify-content: center; align-items: flex-start;
  padding: 60px;
  background: linear-gradient(135deg, #0d0d0d 60%, #1a2200);
  border-right: 1px solid var(--border);
}
.auth-brand { font-family: var(--font-display); font-size: 72px; letter-spacing: 4px; line-height: 1; margin-bottom: 24px; }
.auth-brand span { color: var(--accent); }
.auth-tagline { font-size: 22px; color: var(--text-muted); line-height: 1.6; font-weight: 300; }
.auth-right { width: 480px; display: flex; align-items: center; justify-content: center; padding: 40px; }
.auth-card { width: 100%; }
.auth-card h2 { font-size: 26px; font-weight: 700; margin-bottom: 6px; }
.sub { color: var(--text-muted); font-size: 14px; margin-bottom: 28px; }
.form-group { margin-bottom: 16px; }
.form-group label { display: block; font-size: 13px; font-weight: 600; margin-bottom: 6px; color: var(--text-muted); }
.w-full { width: 100%; margin-top: 8px; }
.error-msg { background: rgba(255,77,77,0.1); border: 1px solid rgba(255,77,77,0.3); color: var(--danger); padding: 10px 14px; border-radius: 8px; font-size: 13px; margin-bottom: 16px; }
.toggle-link { text-align: center; margin-top: 20px; font-size: 14px; color: var(--text-muted); }
.toggle-link a { color: var(--accent); font-weight: 600; }
@media (max-width: 768px) { .auth-left { display: none; } .auth-right { width: 100%; } }
</style>
