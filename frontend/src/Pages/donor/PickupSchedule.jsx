import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import Icon from '../../components/Icon'
import { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../../context/AuthContext'
import { getIncomingRequests } from '../../api/requestsApi'

function PickupSchedule() {
  const { token } = useContext(AuthContext)
  const [pickups, setPickups] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = async () => {
    setLoading(true); setError('')
    try {
      const requests = await getIncomingRequests(token)
      setPickups(requests.filter((r) => r.status === 'Approved' || r.status === 'Collected'))
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])
  return (
    <div>
      <PageHeader title="Pickup schedule" description="Upcoming pickups for your approved donations." />
      <div className="surface-card p-4">
        <div className="d-flex align-items-center gap-2 mb-3">
          <Icon name="calendar" size={18} className="text-success" />
          <h2 className="h5 mb-0" style={{ color: '#1f352b', fontWeight: 700 }}>Upcoming pickups</h2>
        </div>
        {loading ? <p className="text-muted">Loading schedule...</p> : null}
        {error ? <div className="alert alert-danger d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={load}>Try again</button></div> : null}
        {!loading && !error && pickups.length === 0 ? <p className="text-muted mb-0">No approved pickups scheduled.</p> : null}
        <div>
          {pickups.map((p) => (
            <div key={p._id} className="timeline-item">
              <div className="timeline-dot" />
              <div className="flex-grow-1">
                <div className="d-flex flex-wrap justify-content-between gap-2">
                  <div>
                    <div className="fw-semibold" style={{ color: '#1f352b' }}>{p.donation?.title}</div>
                    <div className="text-muted small">{p.receiver?.name} · {p.donation?.place}</div>
                  </div>
                  <div className="text-md-end">
                    <div className="small fw-semibold text-muted mb-1">{p.donation?.pickup}</div>
                    <StatusBadge status={p.status} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default PickupSchedule
