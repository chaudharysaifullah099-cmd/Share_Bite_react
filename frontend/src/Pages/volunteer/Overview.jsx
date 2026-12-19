import { assignments } from '../../Data/data'
import useLocalStorage from '../../hooks/useLocalStorage'
import PageHeader from '../../components/PageHeader'
import StatCard from '../../components/StatCard'
import Icon from '../../components/Icon'

function VolunteerOverview() {
  const [myPickups] = useLocalStorage('sharebite-volunteer-pickups', [])
  const [completed] = useLocalStorage('sharebite-volunteer-completed', [])

  const next = myPickups[0] || assignments[0]

  return (
    <div>
      <PageHeader title="Volunteer overview" description="Your assignments and delivery activity at a glance." />

      <div className="row g-4 mb-4">
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="list" value={assignments.length + myPickups.length} label="Total assignments" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="check" value={completed.length + 4} label="Completed" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="clock" value={myPickups.length} label="Pending pickups" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="heart" value="18" label="Volunteer hours" /></div>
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
              <div className="fw-semibold">{next.from}</div>
              <div className="text-muted small">{next.fromPlace}, Karachi</div>
            </div>
            <div className="col-12 col-md-4">
              <div className="small text-muted mb-1">Drop-off</div>
              <div className="fw-semibold">{next.to}</div>
              <div className="text-muted small">{next.toPlace}, Karachi</div>
            </div>
            <div className="col-12 col-md-4">
              <div className="small text-muted mb-1">Time</div>
              <div className="fw-semibold">{next.time}</div>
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
