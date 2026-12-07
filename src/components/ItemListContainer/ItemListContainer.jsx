import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getProducts } from '../../services/products'
import { categories } from '../../data/products'
import ItemList from '../ItemList/ItemList'
import Loader from '../Loader/Loader'

const ItemListContainer = ({ greeting }) => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { categoryId } = useParams()

  useEffect(() => {
    setLoading(true)
    setError(null)

    getProducts(categoryId)
      .then(setProducts)
      .catch(() => setError('No pudimos cargar los productos. Intentá de nuevo más tarde.'))
      .finally(() => setLoading(false))
  }, [categoryId])

  const categoryName = categories.find((cat) => cat.id === categoryId)?.name
  const title = categoryId ? categoryName ?? 'Categoría inexistente' : greeting

  return (
    <section>
      <h1 className="page-title">{title}</h1>
      {loading ? (
        <Loader text="Cargando productos..." />
      ) : error ? (
        <p className="message message--error">{error}</p>
      ) : products.length === 0 ? (
        <p className="message">No hay productos en esta categoría.</p>
      ) : (
        <ItemList products={products} />
      )}
    </section>
  )
}

export default ItemListContainer
