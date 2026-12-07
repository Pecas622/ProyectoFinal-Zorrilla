import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProductById } from '../../services/products'
import ItemDetail from '../ItemDetail/ItemDetail'
import Loader from '../Loader/Loader'

const ItemDetailContainer = () => {
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { itemId } = useParams()

  useEffect(() => {
    setLoading(true)
    setError(null)

    getProductById(itemId)
      .then(setProduct)
      .catch(() => setError('No pudimos cargar el producto. Intentá de nuevo más tarde.'))
      .finally(() => setLoading(false))
  }, [itemId])

  if (loading) return <Loader text="Cargando producto..." />

  if (error) return <p className="message message--error">{error}</p>

  if (!product) {
    return (
      <div className="message">
        <p>El producto que buscás no existe.</p>
        <Link to="/" className="btn">Volver al catálogo</Link>
      </div>
    )
  }

  return <ItemDetail {...product} />
}

export default ItemDetailContainer
