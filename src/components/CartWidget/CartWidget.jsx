import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import './CartWidget.css'

const CartWidget = () => {
  const { totalQuantity } = useCart()

  return (
    <Link to="/cart" className="cart-widget" aria-label={`Carrito: ${totalQuantity} unidades`}>
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="9" cy="21" r="1" />
        <circle cx="20" cy="21" r="1" />
        <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
      </svg>
      {totalQuantity > 0 && <span className="cart-widget__badge">{totalQuantity}</span>}
    </Link>
  )
}

export default CartWidget
