function StatusBadge({ status }) {
  const key = String(status || '').toLowerCase().replace(/\s+/g, '-')
  const classMap = {
    active: 'status-active',
    pending: 'status-pending',
    'awaiting-response': 'status-pending',
    awaiting: 'status-pending',
    collected: 'status-collected',
    completed: 'status-completed',
    delivered: 'status-delivered',
    received: 'status-received',
    rejected: 'status-rejected',
    cancelled: 'status-cancelled',
    declined: 'status-declined',
    blocked: 'status-blocked',
    suspended: 'status-suspended',
    verified: 'status-verified',
    approved: 'status-approved',
    'ready-for-pickup': 'status-approved',
  }
  const cls = classMap[key] || 'status-pending'
  return <span className={`status-badge ${cls}`}>{status}</span>
}

export default StatusBadge
