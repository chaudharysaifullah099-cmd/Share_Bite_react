import { NavLink, Link } from 'react-router-dom'
import Icon from './Icon'
import { roles } from '../Data/data'

function Sidebar({ role, isOpen, onClose }) {
  const config = roles[role]
  if (!config) return null

  const base = `/${role}`

  return (
    <aside className={`dashboard-sidebar ${isOpen ? 'open' : ''}`}>
      <Link to="/" className="sidebar-brand" onClick={onClose}>
        <span className="brand-icon">
          <Icon name="leaf" size={20} />
        </span>
        <span>ShareBite</span>
      </Link>

      <div className="sidebar-label">{config.label}</div>
      <nav className="sidebar-nav">
        {config.nav.map(([path, label, icon]) => {
          const to = path.startsWith('/') ? path : `${base}/${path}`
          const end = path === 'overview'
          return (
            <NavLink
              key={`${role}-${path}`}
              to={to}
              end={end}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
              onClick={onClose}
            >
              <Icon name={icon} size={18} />
              <span>{label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="sidebar-footer">
        <Link to="/" className="sidebar-link" onClick={onClose}>
          <Icon name="arrowLeft" size={18} />
          <span>Back to website</span>
        </Link>
      </div>
    </aside>
  )
}

export default Sidebar
