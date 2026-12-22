import { useContext, useEffect, useState } from 'react'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import EmptyState from '../../components/EmptyState'
import { AuthContext } from '../../context/AuthContext'
import { getIncomingRequests, updateRequestStatus } from '../../api/requestsApi'

function IncomingRequests() {
  const { token } = useContext(AuthContext)
  const [mine, setMine] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const load = async () => {
    setLoading(true); setError('')
    try { setMine(await getIncomingRequests(token)) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])
  const update = async (id, status) => {
    setBusy(id); setError('')
    try {
      const updated = await updateRequestStatus(id, status, token)
      setMine((prev) => prev.map((item) => item._id === id ? updated : item))
    } catch (err) { setError(err.message) } finally { setBusy('') }
  }

  return (
    <div>
      <PageHeader title="Incoming requests" description="Review and respond to receivers who requested your food." />
      {loading ? <p className="text-muted">Loading requests...</p> : null}
      {error ? <div className="alert alert-danger d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={load}>Try again</button></div> : null}
      {!loading && !error && mine.length === 0 ? (
        <EmptyState icon="heart" title="No requests yet" message="When receivers request your donations, they will appear here." />
      ) : (
        <div className="d-flex flex-column gap-3">
          {mine.map((req) => (
            <div key={req._id} className="surface-card p-4">
              <div className="d-flex flex-column flex-md-row justify-content-between gap-3">
                <div>
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                    <h3 className="h5 mb-0" style={{ color: '#1f352b', fontWeight: 700 }}>{req.donation?.title}</h3>
                    <StatusBadge status={req.status} />
                  </div>
                  <p className="mb-1"><span className="text-muted">Receiver:</span> <span className="fw-semibold">{req.receiver?.name}</span></p>
                  <p className="mb-1 text-muted">Pickup: {req.donation?.pickup} · {req.donation?.place}</p>
                  <p className="mb-0 text-muted small">Note: {req.note || 'No note provided.'}</p>
                </div>
                <div className="d-flex gap-2 align-items-start flex-shrink-0">
                  <button type="button" className="btn btn-brand btn-sm" onClick={() => update(req._id, 'Approved')} disabled={busy === req._id || req.status !== 'Pending'}>
                    Approve
                  </button>
                  <button type="button" className="btn btn-danger-soft btn-sm" onClick={() => update(req._id, 'Declined')} disabled={busy === req._id || req.status !== 'Pending'}>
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
