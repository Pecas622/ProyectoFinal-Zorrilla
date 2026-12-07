import { createContext, useContext, useState } from 'react'

const CartContext = createContext(null)

export const useCart = () => useContext(CartContext)

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([])

  const isInCart = (id) => cart.some((item) => item.id === id)

  const getQuantity = (id) => cart.find((item) => item.id === id)?.quantity ?? 0

  const addItem = (product, quantity) => {
    if (isInCart(product.id)) {
      setCart((prev) =>
        prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: Math.min(item.quantity + quantity, product.stock) }
            : item
        )
      )
    } else {
      setCart((prev) => [...prev, { ...product, quantity }])
    }
  }

  const removeItem = (id) => setCart((prev) => prev.filter((item) => item.id !== id))

  const clearCart = () => setCart([])

  const totalQuantity = cart.reduce((acc, item) => acc + item.quantity, 0)
  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0)

  return (
    <CartContext.Provider
      value={{ cart, addItem, removeItem, clearCart, isInCart, getQuantity, totalQuantity, total }}
    >
      {children}
    </CartContext.Provider>
  )
}
