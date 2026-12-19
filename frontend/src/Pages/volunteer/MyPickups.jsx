import useLocalStorage from '../../hooks/useLocalStorage'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import EmptyState from '../../components/EmptyState'

function MyPickups() {
  const [myPickups, setMyPickups] = useLocalStorage('sharebite-volunteer-pickups', [])
  const [completed, setCompleted] = useLocalStorage('sharebite-volunteer-completed', [])

  const markCollected = (pickup) => {
    setMyPickups((prev) => prev.filter((p) => !(p.time === pickup.time && p.from === pickup.from && p.to === pickup.to)))
    setCompleted((prev) => [{ ...pickup, status: 'Delivered', date: 'Dec 16, 2026' }, ...prev])
  }

  return (
    <div>
      <PageHeader title="My pickups" description="Assignments you accepted. Mark them collected when picked up." />
      {myPickups.length === 0 ? (
        <EmptyState icon="truck" title="No active pickups" message="Accept an available assignment to see it here." />
      ) : (
        <div className="d-flex flex-column gap-3">
          {myPickups.map((p) => (
            <div key={`${p.from}-${p.to}-${p.time}`} className="surface-card p-4">
              <div className="d-flex flex-column flex-md-row justify-content-between gap-3">
                <div>
                  <div className="d-flex flex-wrap gap-2 align-items-center mb-2">
                    <h3 className="h5 mb-0" style={{ color: '#1f352b', fontWeight: 700 }}>{p.from} → {p.to}</h3>
                    <StatusBadge status={p.status || 'Accepted'} />
                  </div>
                  <p className="mb-1 text-muted small">Pickup: {p.fromPlace}, Karachi · Drop-off: {p.toPlace}, Karachi</p>
                  <p className="mb-0 fw-semibold small" style={{ color: '#516056' }}>{p.time}</p>
                </div>
                <div className="flex-shrink-0">
                  <button type="button" className="btn btn-brand" onClick={() => markCollected(p)}>Mark collected</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {completed.length > 0 ? <p className="small-note mt-3">{completed.length} delivery{completed.length === 1 ? '' : 'ies'} completed in this session.</p> : null}
    </div>
  )
}

export default MyPickups
