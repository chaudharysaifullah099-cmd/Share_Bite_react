import { useContext, useMemo } from 'react'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import EmptyState from '../../components/EmptyState'
import { AuthContext } from '../../context/AuthContext'
import { RequestsContext } from '../../context/RequestsContext'

function matchesDonor(itemDonor, user) {
  if (!user?.name || !itemDonor) return false
  const a = itemDonor.toLowerCase().trim()
  const b = user.name.toLowerCase().trim()
  return a === b || a.includes(b) || b.includes(a)
}

function IncomingRequests() {
  const { user } = useContext(AuthContext)
  const { requests, updateRequestStatus } = useContext(RequestsContext)

  const mine = useMemo(() => requests.filter((r) => matchesDonor(r.donor, user)), [requests, user])

  return (
    <div>
      <PageHeader title="Incoming requests" description="Review and respond to receivers who requested your food." />
      {mine.length === 0 ? (
        <EmptyState icon="heart" title="No requests yet" message="When receivers request your donations, they will appear here." />
      ) : (
        <div className="d-flex flex-column gap-3">
          {mine.map((req) => (
            <div key={req.id} className="surface-card p-4">
              <div className="d-flex flex-column flex-md-row justify-content-between gap-3">
                <div>
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                    <h3 className="h5 mb-0" style={{ color: '#1f352b', fontWeight: 700 }}>{req.food}</h3>
                    <StatusBadge status={req.status} />
                  </div>
                  <p className="mb-1"><span className="text-muted">Receiver:</span> <span className="fw-semibold">{req.receiverName || req.receiver}</span></p>
                  <p className="mb-1 text-muted">Pickup: {req.pickup} • {req.place}</p>
                  <p className="mb-0 text-muted small">Note: {req.note || 'No note provided.'}</p>
                </div>
                <div className="d-flex gap-2 align-items-start flex-shrink-0">
                  <button type="button" className="btn btn-brand btn-sm" onClick={() => updateRequestStatus(req.id, 'Approved')} disabled={req.status === 'Approved' || req.status === 'Cancelled'}>
                    Approve
                  </button>
                  <button type="button" className="btn btn-danger-soft btn-sm" onClick={() => updateRequestStatus(req.id, 'Declined')} disabled={req.status === 'Declined' || req.status === 'Cancelled'}>
                    Decline
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default IncomingRequests
