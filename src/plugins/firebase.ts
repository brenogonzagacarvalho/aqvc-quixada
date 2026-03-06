import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

// NOTE: Replace these with your actual Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyDedYr8kon-n5lZr2gtZG8CCXZNk2JX6EA",
  authDomain: "aqvc-quixada.firebaseapp.com",
  projectId: "aqvc-quixada",
  storageBucket: "aqvc-quixada.firebasestorage.app",
  messagingSenderId: "605405392132",
  appId: "1:605405392132:web:6b0e544a6bdcc85e38b451"
};

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
export const storage = getStorage(app)
