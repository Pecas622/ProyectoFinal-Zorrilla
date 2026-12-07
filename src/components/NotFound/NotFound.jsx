import { Link } from 'react-router-dom'

const NotFound = () => {
  return (
    <section className="empty-state">
      <p className="empty-state__icon">🧭</p>
      <h1>Página no encontrada</h1>
      <p>La dirección que ingresaste no existe.</p>
      <Link to="/" className="btn">Volver al inicio</Link>
    </section>
  )
}

export default NotFound
