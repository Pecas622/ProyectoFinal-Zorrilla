import { Link, NavLink } from 'react-router-dom'
import CartWidget from '../CartWidget/CartWidget'
import { categories } from '../../data/products'
import './NavBar.css'

const NavBar = () => {
  return (
    <header className="navbar">
      <div className="navbar__inner container">
        <Link to="/" className="navbar__brand">
          🧉 Matera
        </Link>
        <nav className="navbar__links">
          <NavLink to="/" end className="navbar__link">
            Todos
          </NavLink>
          {categories.map((cat) => (
            <NavLink key={cat.id} to={`/category/${cat.id}`} className="navbar__link">
              {cat.name}
            </NavLink>
          ))}
        </nav>
        <CartWidget />
      </div>
    </header>
  )
}

export default NavBar
