import { useContext, useEffect, useState } from 'react'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import EmptyState from '../../components/EmptyState'
import { AuthContext } from '../../context/AuthContext'
import { getMyPickups, collectRequest, deliverRequest } from '../../api/requestsApi'

function MyPickups() {
  const { token } = useContext(AuthContext)
  const [myPickups, setMyPickups] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const load = async () => {
    setLoading(true); setError('')
    try { setMyPickups(await getMyPickups(token)) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])
  const updatePickup = async (id, action) => {
    setBusy(id); setError('')
    try {
      const updated = action === 'collect' ? await collectRequest(id, token) : await deliverRequest(id, token)
      setMyPickups((prev) => prev.map((p) => p._id === id ? updated : p))
    } catch (err) { setError(err.message) } finally { setBusy('') }
  }

  return (
    <div>
      <PageHeader title="My pickups" description="Assignments you accepted. Mark them collected when picked up." />
      {loading ? <p className="text-muted">Loading pickups...</p> : null}
      {error ? <div className="alert alert-danger d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={load}>Try again</button></div> : null}
      {!loading && !error && myPickups.length === 0 ? (
        <EmptyState icon="truck" title="No active pickups" message="Accept an available assignment to see it here." />
      ) : (
        <div className="d-flex flex-column gap-3">
          {myPickups.map((p) => (
            <div key={p._id} className="surface-card p-4">
              <div className="d-flex flex-column flex-md-row justify-content-between gap-3">
                <div>
                  <div className="d-flex flex-wrap gap-2 align-items-center mb-2">
                    <h3 className="h5 mb-0" style={{ color: '#1f352b', fontWeight: 700 }}>{p.donation?.donor?.name} → {p.receiver?.name}</h3>
                    <StatusBadge status={p.status} />
                  </div>
                  <p className="mb-1 text-muted small">Pickup: {p.donation?.place}, Karachi · Drop-off: {p.receiver?.area || 'Receiver area'}, Karachi</p>
                  <p className="mb-0 fw-semibold small" style={{ color: '#516056' }}>{p.donation?.pickup}</p>
                </div>
                <div className="flex-shrink-0">
                  {p.status === 'Approved' ? (
                    <button type="button" className="btn btn-brand" onClick={() => updatePickup(p._id, 'collect')} disabled={busy === p._id}>Mark collected</button>
                  ) : p.status === 'Collected' ? (
                    <button type="button" className="btn btn-brand" onClick={() => updatePickup(p._id, 'deliver')} disabled={busy === p._id}>Mark delivered</button>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MyPickups
