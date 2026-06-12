import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyCeCoNtZ-Gj6p_e85tD7hQOiJJMAGisvc8",
  authDomain: "vue-firebase-a9954.firebaseapp.com",
  projectId: "vue-firebase-a9954",
  storageBucket: "vue-firebase-a9954.firebasestorage.app",
  messagingSenderId: "1053625027796",
  appId: "1:1053625027796:web:b9c540c8a1c2110a38ff41",
  measurementId: "G-N7ES1HBFM2"
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
export default app