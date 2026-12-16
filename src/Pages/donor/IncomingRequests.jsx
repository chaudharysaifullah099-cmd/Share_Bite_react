import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { incomingRequests as initialRequests } from '../../Data/data'

function IncomingRequests() {
  const [requests, setRequests] = useState(initialRequests)

  const updateStatus = (id, status) => {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)))
  }

  return (
    <div>
      <PageHeader title="Incoming requests" description="Review and respond to receivers who requested your food." />
      <div className="d-flex flex-column gap-3">
        {requests.map((req) => (
          <div key={req.id} className="surface-card p-4">
            <div className="d-flex flex-column flex-md-row justify-content-between gap-3">
              <div>
                <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                  <h3 className="h5 mb-0" style={{ color: '#1f352b', fontWeight: 700 }}>{req.food}</h3>
                  <StatusBadge status={req.status} />
                </div>
                <p className="mb-1"><span className="text-muted">Receiver:</span> <span className="fw-semibold">{req.receiver}</span></p>
                <p className="mb-1 text-muted">People to feed: {req.people}</p>
                <p className="mb-0 text-muted small">Note: {req.note}</p>
              </div>
              <div className="d-flex gap-2 align-items-start flex-shrink-0">
                <button type="button" className="btn btn-brand btn-sm" onClick={() => updateStatus(req.id, 'Approved')} disabled={req.status === 'Approved'}>
                  Approve
                </button>
                <button type="button" className="btn btn-danger-soft btn-sm" onClick={() => updateStatus(req.id, 'Declined')} disabled={req.status === 'Declined'}>
                  Decline
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default IncomingRequests
