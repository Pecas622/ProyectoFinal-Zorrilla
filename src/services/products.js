import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
} from 'firebase/firestore'
import { db } from './firebase'

const productsRef = collection(db, 'products')

export const getProducts = async (categoryId) => {
  const q = categoryId
    ? query(productsRef, where('category', '==', categoryId))
    : query(productsRef, orderBy('title'))

  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export const getProductById = async (itemId) => {
  const snapshot = await getDoc(doc(db, 'products', itemId))
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null
}
