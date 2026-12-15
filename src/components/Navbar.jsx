import { Link, NavLink } from 'react-router-dom'

// NavLink gives us isActive, so the open page's link gets an active style.
const linkClass = ({ isActive }) =>
  'nav-link' + (isActive ? ' active fw-bold text-warning border-bottom border-warning' : '')

function Navbar() {
  return (
    <nav className="navbar navbar-dark bg-success">
      <div className="container flex-wrap gap-2">
        <Link className="navbar-brand fw-bold mb-0" to="/">ShareBite</Link>
        <div className="navbar-nav flex-row flex-wrap gap-3">
          <NavLink className={linkClass} to="/" end>Home</NavLink>
          <NavLink className={linkClass} to="/list">Donations</NavLink>
          <NavLink className={linkClass} to="/saved">Saved</NavLink>
          <NavLink className={linkClass} to="/about">About</NavLink>
        </div>
      </div>
    </nav>
  )
}

export default Navbar