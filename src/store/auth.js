 
import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth'
import { auth } from '../firebase/config'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const loading = ref(true)
  const error = ref(null)

  
  const init = () => {
    onAuthStateChanged(auth, (u) => {
      user.value = u
      loading.value = false
    })
  }

  const register = async (name, email, password) => {
    error.value = null
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(cred.user, { displayName: name })
      user.value = cred.user
    } catch (e) {
      error.value = friendlyError(e.code)
      throw e
    }
  }

  const login = async (email, password) => {
    error.value = null
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password)
      user.value = cred.user
    } catch (e) {
      error.value = friendlyError(e.code)
      throw e
    }
  }

  const logout = async () => {
    await signOut(auth)
    user.value = null
  }

  const friendlyError = (code) => {
    const msgs = {
      'auth/email-already-in-use': 'Este e-mail já está cadastrado.',
      'auth/invalid-email': 'E-mail inválido.',
      'auth/weak-password': 'Senha muito fraca (mínimo 6 caracteres).',
      'auth/user-not-found': 'Usuário não encontrado.',
      'auth/wrong-password': 'Senha incorreta.',
      'auth/invalid-credential': 'E-mail ou senha incorretos.',
    }
    return msgs[code] || 'Ocorreu um erro. Tente novamente.'
  }

  return { user, loading, error, init, register, login, logout }
})
