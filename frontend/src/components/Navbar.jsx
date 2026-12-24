import { useState, useContext } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import Icon from './Icon'
import NotificationBell from './NotificationBell'
import { AuthContext } from '../context/AuthContext'

const linkClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`

function Navbar() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useContext(AuthContext)
  const navigate = useNavigate()

  const closeMenu = () => setOpen(false)

  const handleLogout = () => {
    logout()
    closeMenu()
    navigate('/')
  }

  const handleSwitchRole = () => {
    logout()
    closeMenu()
    navigate('/login')
  }

  const dashboardPath = user ? `/${user.role}/overview` : '/login'
  const status = user?.status || 'pending'
  const statusClass = status === 'verified' ? 'status-approved' : status === 'blocked' ? 'status-cancelled' : 'status-pending'
  const statusText = status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Pending'

  return (
    <nav className="navbar navbar-expand-lg site-navbar">
      <div className="container">
        <Link className="brand-mark" to="/" onClick={closeMenu}>
          <span className="brand-icon">
            <Icon name="leaf" size={20} />
          </span>
          <span>ShareBite</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={open}
          aria-controls="mainNavbar"
          onClick={() => setOpen((v) => !v)}
        >
          <Icon name="menu" size={20} />
        </button>

        <div className={`collapse navbar-collapse ${open ? 'show' : ''}`} id="mainNavbar">
          <ul className="navbar-nav mx-auto mb-3 mb-lg-0 gap-lg-1">
            <li className="nav-item">
              <NavLink className={linkClass} to="/" end onClick={closeMenu}>Home</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className={linkClass} to="/list" onClick={closeMenu}>Browse Food</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className={linkClass} to="/how-it-works" onClick={closeMenu}>How It Works</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className={linkClass} to="/about" onClick={closeMenu}>About</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className={linkClass} to="/contact" onClick={closeMenu}>Contact</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className={linkClass} to="/saved" onClick={closeMenu}>Saved</NavLink>
            </li>
          </ul>

          <div className="d-flex flex-column flex-lg-row gap-2 align-items-lg-center">
            {user ? (
              <>
                <NotificationBell />
                <span className="small fw-semibold text-dark d-none d-lg-inline">{user.name}</span>
                <span className="status-badge status-active" style={{ textTransform: 'capitalize' }}>{user.role}</span>
                <span className={`status-badge ${statusClass}`}>{statusText}</span>
                <Link className="btn btn-brand-outline" to={dashboardPath} onClick={closeMenu}>Dashboard</Link>
                <button type="button" className="btn btn-brand-outline" onClick={handleSwitchRole}>Switch role</button>
                <button type="button" className="btn btn-brand" onClick={handleLogout}>Logout</button>
              </>
            ) : (
              <>
                <Link className="btn btn-brand-outline" to="/login" onClick={closeMenu}>Login</Link>
                <Link className="btn btn-brand" to="/register" onClick={closeMenu}>Sign up</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
