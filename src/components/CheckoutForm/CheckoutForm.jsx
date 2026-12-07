import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { createOrder, OutOfStockError } from '../../services/orders'
import { formatPrice } from '../../utils/formatPrice'
import Loader from '../Loader/Loader'
import './CheckoutForm.css'

const initialForm = { name: '', phone: '', email: '', emailConfirm: '' }

const validate = ({ name, phone, email, emailConfirm }) => {
  const errors = {}
  if (name.trim().length < 3) errors.name = 'Ingresá tu nombre completo'
  if (!/^[0-9+\s-]{8,}$/.test(phone.trim())) errors.phone = 'Ingresá un teléfono válido'
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = 'Ingresá un email válido'
  if (email.trim() !== emailConfirm.trim()) errors.emailConfirm = 'Los emails no coinciden'
  return errors
}

const CheckoutForm = () => {
  const { cart, total, clearCart } = useCart()
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [orderId, setOrderId] = useState(null)
  const [submitError, setSubmitError] = useState(null)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validate(form)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    setLoading(true)
    setSubmitError(null)

    try {
      const id = await createOrder({
        buyer: { name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim() },
        items: cart,
        total,
      })
      setOrderId(id)
      clearCart()
    } catch (err) {
      if (err instanceof OutOfStockError) {
        const titles = err.items.map((item) => item.title).join(', ')
        setSubmitError(`No hay stock suficiente de: ${titles}. Ajustá tu carrito e intentá de nuevo.`)
      } else {
        setSubmitError('Ocurrió un error al generar la orden. Intentá de nuevo.')
      }
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <Loader text="Generando tu orden..." />

  if (orderId) {
    return (
      <section className="empty-state">
        <p className="empty-state__icon">🎉</p>
        <h1>¡Gracias por tu compra, {form.name.split(' ')[0]}!</h1>
        <p>Tu orden se generó correctamente. Guardá este código para hacer el seguimiento:</p>
        <code className="checkout__order-id">{orderId}</code>
        <p>Te enviaremos los detalles a <strong>{form.email}</strong>.</p>
        <Link to="/" className="btn">Volver al inicio</Link>
      </section>
    )
  }

  if (cart.length === 0) {
    return (
      <section className="empty-state">
        <p className="empty-state__icon">🛒</p>
        <h1>No hay nada para comprar</h1>
        <p>Agregá productos al carrito para finalizar la compra.</p>
        <Link to="/" className="btn">Ver productos</Link>
      </section>
    )
  }

  const fields = [
    { name: 'name', label: 'Nombre y apellido', type: 'text', autoComplete: 'name' },
    { name: 'phone', label: 'Teléfono', type: 'tel', autoComplete: 'tel' },
    { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
    { name: 'emailConfirm', label: 'Confirmá tu email', type: 'email', autoComplete: 'off' },
  ]

  return (
    <section>
      <h1 className="page-title">Finalizar compra</h1>
      <div className="checkout">
        <form className="checkout__form card" onSubmit={handleSubmit} noValidate>
          {fields.map(({ name, label, type, autoComplete }) => (
            <label key={name} className="field">
              <span>{label}</span>
              <input
                name={name}
                type={type}
                value={form[name]}
                onChange={handleChange}
                autoComplete={autoComplete}
                className={errors[name] ? 'field__input field__input--error' : 'field__input'}
              />
              {errors[name] && <small className="field__error">{errors[name]}</small>}
            </label>
          ))}
          {submitError && <p className="message message--error">{submitError}</p>}
          <button type="submit" className="btn">Confirmar compra</button>
        </form>

        <aside className="checkout__summary card">
          <h2>Tu pedido</h2>
          {cart.map((item) => (
            <div key={item.id} className="checkout__line">
              <span>{item.quantity} × {item.title}</span>
              <span>{formatPrice(item.price * item.quantity)}</span>
            </div>
          ))}
          <div className="checkout__line checkout__line--total">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <Link to="/cart" className="btn btn--ghost">Volver al carrito</Link>
        </aside>
      </div>
    </section>
  )
}

export default CheckoutForm
