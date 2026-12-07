import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { formatPrice } from '../../utils/formatPrice'
import CartItem from '../CartItem/CartItem'
import './Cart.css'

const Cart = () => {
  const { cart, clearCart, totalQuantity, total } = useCart()

  if (cart.length === 0) {
    return (
      <section className="empty-state">
        <p className="empty-state__icon">🛒</p>
        <h1>Tu carrito está vacío</h1>
        <p>Todavía no agregaste productos.</p>
        <Link to="/" className="btn">Ver productos</Link>
      </section>
    )
  }

  return (
    <section>
      <h1 className="page-title">Tu carrito</h1>
      <div className="cart">
        <div className="cart__items card">
          <div className="cart__header">
            <span>Producto</span>
            <span>Precio</span>
            <span>Cantidad</span>
            <span>Subtotal</span>
            <span />
          </div>
          {cart.map((item) => (
            <CartItem key={item.id} {...item} />
          ))}
        </div>

        <aside className="cart__summary card">
          <h2>Resumen</h2>
          <div className="cart__row">
            <span>Unidades</span>
            <span>{totalQuantity}</span>
          </div>
          <div className="cart__row cart__row--total">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <Link to="/checkout" className="btn">Finalizar compra</Link>
          <button type="button" className="btn btn--ghost" onClick={clearCart}>
            Vaciar carrito
          </button>
        </aside>
      </div>
    </section>
  )
}

export default Cart
