import { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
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

function Notifications() {
  const { notifications, loading, error, markRead, markAllRead, refresh } = useContext(NotificationsContext)
  const navigate = useNavigate()

  const handleClick = async (notification) => {
    if (!notification.read) await markRead(notification._id)
    if (notification.link) navigate(notification.link)
  }

  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Recent updates for your account."
        action={(
          <div className="d-flex gap-2 flex-wrap">
            <button type="button" className="btn btn-brand-outline btn-sm" onClick={refresh}>Refresh</button>
            <button type="button" className="btn btn-brand btn-sm" onClick={markAllRead}>Mark all as read</button>
          </div>
        )}
      />

      {loading ? <p className="text-muted">Loading notifications...</p> : null}
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {!loading && !error && notifications.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔔</div>
          <h3>No notifications yet</h3>
          <p>When something happens, you will see it here.</p>
        </div>
      ) : null}

      {!error && notifications.length > 0 ? (
        <div className="table-card">
          <div className="table-card-header">
            <div>
              <h3>Latest notifications</h3>
              <p>Newest first.</p>
            </div>
          </div>
          <div className="list-group list-group-flush">
            {notifications.map((n) => (
              <button
                type="button"
                key={n._id}
                className="list-group-item list-group-item-action d-flex justify-content-between align-items-start gap-3"
                onClick={() => handleClick(n)}
              >
                <div className="d-flex gap-2 align-items-start">
                  <span
                    aria-hidden="true"
                    style={{ width: 8, height: 8, borderRadius: 999, marginTop: 8, background: n.read ? 'transparent' : '#198754', flex: '0 0 8px' }}
                  />
                  <div>
                    <div className="fw-semibold" style={{ color: '#1f352b' }}>{n.message}</div>
                    <div className="small text-muted mt-1">{timeAgo(n.createdAt)}</div>
                  </div>
                </div>
                {!n.read ? <span className="status-badge status-pending">New</span> : null}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default Notifications
