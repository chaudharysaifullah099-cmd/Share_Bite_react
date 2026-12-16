import { assignments as initialAssignments } from '../../Data/data'
import useLocalStorage from '../../hooks/useLocalStorage'
import PageHeader from '../../components/PageHeader'
import Icon from '../../components/Icon'

function AvailableAssignments() {
  const [available, setAvailable] = useLocalStorage('sharebite-volunteer-available', initialAssignments)
  const [myPickups, setMyPickups] = useLocalStorage('sharebite-volunteer-pickups', [])

  const accept = (assignment) => {
    setMyPickups((prev) => [{ ...assignment, status: 'Accepted', acceptedAt: 'Just now' }, ...prev])
    setAvailable((prev) => prev.filter((a) => !(a.time === assignment.time && a.from === assignment.from && a.to === assignment.to)))
  }

  return (
    <div>
      <PageHeader title="Available assignments" description="Pickups that need a volunteer across Karachi." />
      {available.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Icon name="check" size={26} /></div>
          <h3>All caught up</h3>
          <p>No available assignments right now. Check back soon.</p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {available.map((a) => (
            <div key={`${a.from}-${a.to}-${a.time}`} className="surface-card p-4">
              <div className="d-flex flex-column flex-lg-row justify-content-between gap-3">
                <div className="row g-3 flex-grow-1">
                  <div className="col-12 col-md-4">
                    <div className="small text-muted mb-1">Time</div>
                    <div className="fw-semibold">{a.time}</div>
                  </div>
                  <div className="col-12 col-md-4">
                    <div className="small text-muted mb-1">From (donor)</div>
                    <div className="fw-semibold">{a.from}</div>
                    <div className="small text-muted">{a.fromPlace}, Karachi</div>
                  </div>
                  <div className="col-12 col-md-4">
                    <div className="small text-muted mb-1">To (receiver)</div>
                    <div className="fw-semibold">{a.to}</div>
                    <div className="small text-muted">{a.toPlace}, Karachi</div>
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <button type="button" className="btn btn-brand" onClick={() => accept(a)}>Accept</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {myPickups.length > 0 ? <p className="small-note mt-3">You have {myPickups.length} accepted pickup{myPickups.length === 1 ? '' : 's'} in My Pickups.</p> : null}
    </div>
  )
}

export default AvailableAssignments
