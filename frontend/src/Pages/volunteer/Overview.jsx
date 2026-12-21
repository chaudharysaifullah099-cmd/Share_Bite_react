import { useContext, useEffect, useState } from 'react'
import PageHeader from '../../components/PageHeader'
import StatCard from '../../components/StatCard'
import Icon from '../../components/Icon'
import { AuthContext } from '../../context/AuthContext'
import { getAssignments, getMyPickups } from '../../api/requestsApi'

function VolunteerOverview() {
  const { token } = useContext(AuthContext)
  const [assignments, setAssignments] = useState([])
  const [pickups, setPickups] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = async () => {
    setLoading(true); setError('')
    try {
      const [available, mine] = await Promise.all([getAssignments(token), getMyPickups(token)])
      setAssignments(available); setPickups(mine)
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])
  const next = pickups.find((p) => p.status === 'Approved' || p.status === 'Collected') || assignments[0]

  return (
    <div>
      <PageHeader title="Volunteer overview" description="Your assignments and delivery activity at a glance." />
      {loading ? <p className="text-muted">Loading overview...</p> : null}
      {error ? <div className="alert alert-danger d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={load}>Try again</button></div> : null}

      <div className="row g-4 mb-4">
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="list" value={assignments.length + pickups.length} label="Total assignments" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="check" value={pickups.filter((p) => p.status === 'Delivered').length} label="Completed" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="clock" value={pickups.filter((p) => p.status === 'Approved' || p.status === 'Collected').length} label="Pending pickups" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="heart" value={pickups.filter((p) => p.status === 'Delivered').length} label="Deliveries" /></div>
      </div>

      <div className="surface-card p-4">
        <div className="d-flex align-items-center gap-2 mb-3">
          <Icon name="truck" size={20} className="text-success" />
          <h2 className="h5 mb-0" style={{ color: '#1f352b', fontWeight: 700 }}>Next assignment</h2>
        </div>
        {next ? (
          <div className="row g-3">
            <div className="col-12 col-md-4">
              <div className="small text-muted mb-1">Pickup</div>
              <div className="fw-semibold">{next.donation?.donor?.name}</div>
              <div className="text-muted small">{next.donation?.place}, Karachi</div>
            </div>
            <div className="col-12 col-md-4">
              <div className="small text-muted mb-1">Drop-off</div>
              <div className="fw-semibold">{next.receiver?.name}</div>
              <div className="text-muted small">{next.receiver?.area || 'Receiver area'}, Karachi</div>
            </div>
            <div className="col-12 col-md-4">
              <div className="small text-muted mb-1">Time</div>
              <div className="fw-semibold">{next.donation?.pickup}</div>
              <div className="text-muted small">Be on time for safe handoff</div>
            </div>
          </div>
        ) : (
          <p className="text-muted mb-0">No upcoming assignment. Check available assignments to accept one.</p>
        )}
      </div>
    </div>
  )
}

export default VolunteerOverview
