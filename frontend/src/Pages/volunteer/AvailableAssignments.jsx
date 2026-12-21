import { useContext, useEffect, useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Icon from '../../components/Icon'
import { AuthContext } from '../../context/AuthContext'
import { getAssignments, acceptRequest } from '../../api/requestsApi'

function AvailableAssignments() {
  const { token } = useContext(AuthContext)
  const [available, setAvailable] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const load = async () => {
    setLoading(true); setError('')
    try { setAvailable(await getAssignments(token)) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])
  const accept = async (id) => {
    setBusy(id); setError('')
    try { await acceptRequest(id, token); setAvailable((prev) => prev.filter((a) => a._id !== id)) }
    catch (err) { setError(err.message) } finally { setBusy('') }
  }

  return (
    <div>
      <PageHeader title="Available assignments" description="Pickups that need a volunteer across Karachi." />
      {loading ? <p className="text-muted">Loading assignments...</p> : null}
      {error ? <div className="alert alert-danger d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={load}>Try again</button></div> : null}
      {!loading && !error && available.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Icon name="check" size={26} /></div>
          <h3>All caught up</h3>
          <p>No available assignments right now. Check back soon.</p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {available.map((a) => (
            <div key={a._id} className="surface-card p-4">
              <div className="d-flex flex-column flex-lg-row justify-content-between gap-3">
                <div className="row g-3 flex-grow-1">
                  <div className="col-12 col-md-4">
                    <div className="small text-muted mb-1">Time</div>
                    <div className="fw-semibold">{a.donation?.pickup}</div>
                  </div>
                  <div className="col-12 col-md-4">
                    <div className="small text-muted mb-1">From (donor)</div>
                    <div className="fw-semibold">{a.donation?.donor?.name}</div>
                    <div className="small text-muted">{a.donation?.place}, Karachi</div>
                  </div>
                  <div className="col-12 col-md-4">
                    <div className="small text-muted mb-1">To (receiver)</div>
                    <div className="fw-semibold">{a.receiver?.name}</div>
                    <div className="small text-muted">{a.receiver?.area || 'Receiver area'}, Karachi</div>
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <button type="button" className="btn btn-brand" onClick={() => accept(a._id)} disabled={busy === a._id}>{busy === a._id ? 'Accepting...' : 'Accept'}</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AvailableAssignments
