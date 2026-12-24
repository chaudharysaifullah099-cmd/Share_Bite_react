import { useContext, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from './Icon'
import { NotificationsContext } from '../context/NotificationsContext'

function timeAgo(value) {
  if (!value) return ''
  const date = new Date(value)
  const diffMs = Date.now() - date.getTime()
  const minutes = Math.floor(diffMs / 60000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hr ago`
  const days = Math.floor(hours / 24)
  return `${days} day${days === 1 ? '' : 's'} ago`
}

function NotificationBell() {
  const { notifications, unreadCount, loading, error, markRead, markAllRead } = useContext(NotificationsContext)
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const onDocClick = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  const handleItemClick = async (notification) => {
    if (!notification.read) await markRead(notification._id)
    setOpen(false)
    if (notification.link) navigate(notification.link)
  }

  return (
    <div ref={rootRef} style={{ position: 'relative' }}>
      <button
        type="button"
        className="btn btn-brand-outline btn-sm"
        aria-label="Notifications"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        style={{ padding: '0.45rem 0.65rem', position: 'relative' }}
      >
        <Icon name="bell" size={16} />
        {unreadCount > 0 ? (
          <span
            style={{
              position: 'absolute',
              top: -6,
              right: -6,
              minWidth: 18,
              height: 18,
              padding: '0 4px',
              borderRadius: 999,
              background: '#d9534f',
              color: '#fff',
              fontSize: '0.68rem',
              lineHeight: '18px',
              textAlign: 'center',
              fontWeight: 700,
            }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          className="surface-card"
          style={{
            position: 'absolute',
            right: 0,
            top: 'calc(100% + 10px)',
            width: 320,
            maxWidth: '80vw',
            zIndex: 50,
            padding: 0,
            overflow: 'hidden',
          }}
        >
          <div className="d-flex align-items-center justify-content-between gap-2 p-3 border-bottom">
            <div className="fw-semibold" style={{ color: '#1f352b' }}>Notifications</div>
            <button type="button" className="btn btn-link btn-sm p-0 text-decoration-none" onClick={markAllRead}>
              Mark all as read
            </button>
          </div>

          <div style={{ maxHeight: 340, overflowY: 'auto' }}>
            {loading ? <div className="p-3 text-muted small">Loading notifications...</div> : null}
            {error ? <div className="p-3 text-danger small">{error}</div> : null}
            {!loading && !error && notifications.length === 0 ? (
              <div className="p-3 text-muted small">No notifications yet.</div>
            ) : null}
            {!error && notifications.map((n) => (
              <button
                type="button"
                key={n._id}
                onClick={() => handleItemClick(n)}
                className="w-100 text-start border-0 border-bottom bg-white p-3"
                style={{ display: 'block' }}
              >
                <div className="d-flex align-items-start gap-2">
                  <span
                    aria-hidden="true"
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 999,
                      marginTop: 6,
                      background: n.read ? 'transparent' : '#198754',
                      flex: '0 0 8px',
                    }}
                  />
                  <div>
                    <div className="small" style={{ color: '#1f352b' }}>{n.message}</div>
                    <div className="small text-muted mt-1">{timeAgo(n.createdAt)}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default NotificationBell
