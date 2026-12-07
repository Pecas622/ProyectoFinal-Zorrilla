import { collection, doc, runTransaction, serverTimestamp } from 'firebase/firestore'
import { db } from './firebase'

export class OutOfStockError extends Error {
  constructor(items) {
    super('Algunos productos no tienen stock suficiente')
    this.items = items
  }
}

export const createOrder = async ({ buyer, items, total }) => {
  const orderRef = doc(collection(db, 'orders'))

  await runTransaction(db, async (transaction) => {
    const productRefs = items.map((item) => doc(db, 'products', item.id))
    const snapshots = await Promise.all(productRefs.map((ref) => transaction.get(ref)))

    const outOfStock = items.filter((item, i) => {
      const snap = snapshots[i]
      return !snap.exists() || snap.data().stock < item.quantity
    })

    if (outOfStock.length > 0) {
      throw new OutOfStockError(outOfStock)
    }

    snapshots.forEach((snap, i) => {
      transaction.update(productRefs[i], { stock: snap.data().stock - items[i].quantity })
    })

    transaction.set(orderRef, {
      buyer,
      items: items.map(({ id, title, price, quantity }) => ({ id, title, price, quantity })),
      total,
      date: serverTimestamp(),
    })
  })

  return orderRef.id
}
