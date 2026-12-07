import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import NavBar from './components/NavBar/NavBar'
import ItemListContainer from './components/ItemListContainer/ItemListContainer'
import ItemDetailContainer from './components/ItemDetailContainer/ItemDetailContainer'
import Cart from './components/Cart/Cart'
import CheckoutForm from './components/CheckoutForm/CheckoutForm'
import NotFound from './components/NotFound/NotFound'

const App = () => {
  return (
    <BrowserRouter>
      <CartProvider>
        <NavBar />
        <main className="container">
          <Routes>
            <Route path="/" element={<ItemListContainer greeting="Todo para tu mate" />} />
            <Route path="/category/:categoryId" element={<ItemListContainer />} />
            <Route path="/item/:itemId" element={<ItemDetailContainer />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<CheckoutForm />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <footer className="footer">Matera · Proyecto final React · Coderhouse</footer>
      </CartProvider>
    </BrowserRouter>
  )
}

export default App
