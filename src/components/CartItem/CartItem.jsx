import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { formatPrice } from '../../utils/formatPrice'
import { categoryEmoji } from '../../utils/categoryEmoji'
import './CartItem.css'

const CartItem = ({ id, title, price, quantity, category }) => {
  const { removeItem } = useCart()

  return (
    <div className="cart-item">
      <Link to={`/item/${id}`} className="cart-item__product">
        <span className="cart-item__thumb">{categoryEmoji(category)}</span>
        {title}
      </Link>
      <span className="cart-item__price">{formatPrice(price)}</span>
      <span className="cart-item__qty">x{quantity}</span>
      <strong className="cart-item__subtotal">{formatPrice(price * quantity)}</strong>
      <button
        type="button"
        className="cart-item__remove"
        onClick={() => removeItem(id)}
        aria-label={`Quitar ${title} del carrito`}
      >
        ✕
      </button>
    </div>
  )
}

export default CartItem
