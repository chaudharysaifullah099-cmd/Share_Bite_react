import Icon from './Icon'

function Topbar({ title, roleLabel, userName, initial, onMenuClick, onLogout }) {
  return (
    <header className="dashboard-topbar">
      <div className="d-flex align-items-center gap-3">
        <button type="button" className="sidebar-toggle" onClick={onMenuClick} aria-label="Open menu">
          <Icon name="menu" size={20} />
        </button>
        <div>
          <p className="topbar-sub mb-1">{roleLabel}</p>
          <h2 className="topbar-title">{title}</h2>
        </div>
      </div>

      <div className="d-flex align-items-center gap-2 gap-md-3">
        <div className="d-none d-md-block text-end">
          <div className="fw-semibold" style={{ fontSize: '0.9rem', color: '#1f352b' }}>{userName}</div>
          <div className="small text-muted">Karachi, Pakistan</div>
        </div>
        <div className="avatar-circle" aria-label="User avatar">{initial}</div>
        <button type="button" className="btn btn-brand-outline btn-sm" onClick={onLogout} style={{ padding: '0.45rem 0.8rem' }}>
          <Icon name="logout" size={16} />
          <span className="d-none d-sm-inline">Logout</span>
        </button>
      </div>
    </header>
  )
}

export default Topbar
