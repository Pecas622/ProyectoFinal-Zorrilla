import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { categories } from '../../data/products'
import { formatPrice } from '../../utils/formatPrice'
import { categoryEmoji } from '../../utils/categoryEmoji'
import ItemCount from '../ItemCount/ItemCount'
import './ItemDetail.css'

const ItemDetail = ({ id, title, description, price, stock, category }) => {
  const [quantityAdded, setQuantityAdded] = useState(0)
  const { addItem, getQuantity } = useCart()

  const inCart = getQuantity(id)
  const available = stock - inCart
  const categoryName = categories.find((cat) => cat.id === category)?.name

  const handleOnAdd = (quantity) => {
    addItem({ id, title, price, stock, category }, quantity)
    setQuantityAdded(quantity)
  }

  return (
    <article className="item-detail card">
      <div className="product-image item-detail__image">{categoryEmoji(category)}</div>
      <div className="item-detail__info">
        <Link to={`/category/${category}`} className="item-detail__category">
          {categoryName}
        </Link>
        <h1>{title}</h1>
        <p className="item-detail__price">{formatPrice(price)}</p>
        <p className="item-detail__description">{description}</p>

        {quantityAdded > 0 ? (
          <div className="item-detail__added">
            <p className="message message--success">
              Agregaste {quantityAdded} {quantityAdded === 1 ? 'unidad' : 'unidades'} al carrito.
            </p>
            <div className="item-detail__actions">
              <Link to="/cart" className="btn">Terminar compra</Link>
              <Link to="/" className="btn btn--outline">Seguir comprando</Link>
            </div>
          </div>
        ) : stock === 0 ? (
          <p className="tag tag--danger">Producto sin stock</p>
        ) : available === 0 ? (
          <div className="item-detail__added">
            <p className="message">Ya tenés todo el stock disponible de este producto en el carrito.</p>
            <Link to="/cart" className="btn">Ir al carrito</Link>
          </div>
        ) : (
          <>
            <p className="item-detail__stock">
              Stock disponible: {available}
              {inCart > 0 && ` (ya tenés ${inCart} en el carrito)`}
            </p>
            <ItemCount stock={available} initial={1} onAdd={handleOnAdd} />
          </>
        )}
      </div>
    </article>
  )
}

export default ItemDetail
