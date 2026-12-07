import { useState } from 'react'
import './ItemCount.css'

const ItemCount = ({ stock, initial = 1, onAdd }) => {
  const [quantity, setQuantity] = useState(Math.min(initial, stock))

  const decrement = () => {
    if (quantity > 1) setQuantity(quantity - 1)
  }

  const increment = () => {
    if (quantity < stock) setQuantity(quantity + 1)
  }

  return (
    <div className="item-count">
      <div className="item-count__controls">
        <button type="button" onClick={decrement} disabled={quantity <= 1} aria-label="Restar">
          −
        </button>
        <span className="item-count__value">{quantity}</span>
        <button type="button" onClick={increment} disabled={quantity >= stock} aria-label="Sumar">
          +
        </button>
      </div>
      {quantity >= stock && <small className="item-count__hint">Alcanzaste el máximo disponible</small>}
      <button type="button" className="btn" onClick={() => onAdd(quantity)} disabled={stock < 1}>
        Agregar al carrito
      </button>
    </div>
  )
}

export default ItemCount
