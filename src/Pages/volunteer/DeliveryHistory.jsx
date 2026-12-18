import useLocalStorage from '../../hooks/useLocalStorage'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { volunteerDeliveries } from '../../Data/data'

function DeliveryHistory() {
  const [completed] = useLocalStorage('sharebite-volunteer-completed', [])
  const rows = [...completed.map((c, idx) => ({
    id: `local-${idx}`,
    food: 'Picked up assignment',
    from: `${c.from}, ${c.fromPlace}`,
    to: `${c.to}, ${c.toPlace}`,
    date: c.date || 'Dec 16, 2026',
    status: c.status || 'Delivered',
  })), ...volunteerDeliveries]

  return (
    <div>
      <PageHeader title="Delivery history" description="Completed pickups and deliveries you have handled." />
      <div className="table-card">
        <div className="table-responsive">
          <table className="table table-clean mb-0">
            <thead>
              <tr>
                <th>Food</th>
                <th>From</th>
                <th>To</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td className="fw-semibold">{row.food}</td>
                  <td>{row.from}</td>
                  <td>{row.to}</td>
                  <td>{row.date}</td>
                  <td><StatusBadge status={row.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default DeliveryHistory
