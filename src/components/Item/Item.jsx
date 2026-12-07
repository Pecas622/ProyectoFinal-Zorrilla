import { Link } from 'react-router-dom'
import { formatPrice } from '../../utils/formatPrice'
import { categoryEmoji } from '../../utils/categoryEmoji'
import './Item.css'

const Item = ({ id, title, price, stock, category }) => {
  return (
    <article className="item card">
      <div className="product-image">{categoryEmoji(category)}</div>
      <div className="item__body">
        <h3 className="item__title">{title}</h3>
        <p className="item__price">{formatPrice(price)}</p>
        {stock === 0 && <span className="tag tag--danger">Sin stock</span>}
        <Link to={`/item/${id}`} className="btn btn--outline item__btn">
          Ver detalle
        </Link>
      </div>
    </article>
  )
}

export default Item
