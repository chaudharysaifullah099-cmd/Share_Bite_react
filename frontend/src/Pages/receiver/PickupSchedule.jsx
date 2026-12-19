import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import Icon from '../../components/Icon'

const pickups = [
  { title: 'Chicken biryani lunch boxes', donor: 'Dastarkhwan Kitchen', place: 'Gulshan-e-Iqbal', time: 'Today, 7:30 PM', status: 'Approved' },
  { title: 'Fresh sabzi crates', donor: 'Subzi Mandi Fresh', place: 'Saddar', time: 'Tomorrow, 10:00 AM', status: 'Ready for pickup' },
]

function PickupSchedule() {
  return (
    <div>
      <PageHeader title="Pickup schedule" description="Your upcoming food pickups." />
      <div className="surface-card p-4">
        <div className="d-flex align-items-center gap-2 mb-3">
          <Icon name="calendar" size={18} className="text-success" />
          <h2 className="h5 mb-0" style={{ color: '#1f352b', fontWeight: 700 }}>Upcoming pickups</h2>
        </div>
        {pickups.map((p) => (
          <div key={p.title} className="timeline-item">
            <div className="timeline-dot" />
            <div className="flex-grow-1">
              <div className="d-flex flex-wrap justify-content-between gap-2">
                <div>
                  <div className="fw-semibold" style={{ color: '#1f352b' }}>{p.title}</div>
                  <div className="text-muted small">{p.donor} · {p.place}, Karachi</div>
                </div>
                <div className="text-md-end">
                  <div className="small fw-semibold text-muted mb-1">{p.time}</div>
                  <StatusBadge status={p.status} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default PickupSchedule
