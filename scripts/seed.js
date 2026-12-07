// Carga los productos de src/data/products.js en la colección "products" de Firestore.
// Uso: npm run seed  (lee las credenciales del archivo .env)
import { initializeApp } from 'firebase/app'
import { getFirestore, doc, writeBatch } from 'firebase/firestore'
import { products } from '../src/data/products.js'

const env = process.env

const app = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
})

const db = getFirestore(app)
const batch = writeBatch(db)

products.forEach(({ id, ...data }) => {
  batch.set(doc(db, 'products', id), data)
})

try {
  await batch.commit()
  console.log(`✔ ${products.length} productos cargados en Firestore`)
  process.exit(0)
} catch (error) {
  console.error('✖ Error al cargar los productos:', error.message)
  process.exit(1)
}
