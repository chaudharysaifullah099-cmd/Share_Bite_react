import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import Icon from '../../components/Icon'

const pickups = [
  { title: 'Fresh naan & bread baskets', receiver: 'Umeed Welfare Center', area: 'Gulshan-e-Iqbal', time: 'Today, 6:30 PM', status: 'Approved' },
  { title: 'Chicken biryani lunch boxes', receiver: 'Rizq Food Pantry', area: 'North Nazimabad', time: 'Today, 8:00 PM', status: 'Pending' },
  { title: 'Morning bun & rusk selection', receiver: 'Sahara Shelter Home', area: 'Saddar', time: 'Tomorrow, 9:00 PM', status: 'Approved' },
]

function PickupSchedule() {
  return (
    <div>
      <PageHeader title="Pickup schedule" description="Upcoming pickups for your approved donations." />
      <div className="surface-card p-4">
        <div className="d-flex align-items-center gap-2 mb-3">
          <Icon name="calendar" size={18} className="text-success" />
          <h2 className="h5 mb-0" style={{ color: '#1f352b', fontWeight: 700 }}>Upcoming pickups</h2>
        </div>
        <div>
          {pickups.map((p) => (
            <div key={p.title + p.time} className="timeline-item">
              <div className="timeline-dot" />
              <div className="flex-grow-1">
                <div className="d-flex flex-wrap justify-content-between gap-2">
                  <div>
                    <div className="fw-semibold" style={{ color: '#1f352b' }}>{p.title}</div>
                    <div className="text-muted small">{p.receiver} · {p.area}</div>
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
    </div>
  )
}

export default PickupSchedule
