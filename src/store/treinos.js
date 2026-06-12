
import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  collection, addDoc, getDocs, updateDoc, deleteDoc,
  doc, query, where, orderBy, serverTimestamp
} from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuthStore } from './auth'

export const useTreinosStore = defineStore('treinos', () => {
  const treinos = ref([])
  const loading = ref(false)

  const fetchTreinos = async () => {
    const authStore = useAuthStore()
    loading.value = true
    try {
      const q = query(
        collection(db, 'treinos'),
        where('uid', '==', authStore.user.uid),
        orderBy('criadoEm', 'desc')
      )
      const snap = await getDocs(q)
      treinos.value = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    } finally {
      loading.value = false
    }
  }

  const addTreino = async (data) => {
    const authStore = useAuthStore()
    const docRef = await addDoc(collection(db, 'treinos'), {
      ...data,
      uid: authStore.user.uid,
      criadoEm: serverTimestamp()
    })
    treinos.value.unshift({ id: docRef.id, ...data, criadoEm: new Date() })
  }

  const updateTreino = async (id, data) => {
    await updateDoc(doc(db, 'treinos', id), data)
    const idx = treinos.value.findIndex(t => t.id === id)
    if (idx !== -1) treinos.value[idx] = { ...treinos.value[idx], ...data }
  }

  const deleteTreino = async (id) => {
    await deleteDoc(doc(db, 'treinos', id))
    treinos.value = treinos.value.filter(t => t.id !== id)
  }

  return { treinos, loading, fetchTreinos, addTreino, updateTreino, deleteTreino }
})
