import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import EmptyState from '../../components/EmptyState'

const initial = [
  { id: 1, food: 'Chicken biryani lunch boxes', donor: 'Dastarkhwan Kitchen', pickup: 'Today, 7:30 PM', place: 'Gulshan-e-Iqbal', status: 'Approved' },
  { id: 2, food: 'Fresh naan & bread baskets', donor: 'Al-Noor Bakery', pickup: 'Today, 6:30 PM', place: 'Clifton', status: 'Awaiting response' },
  { id: 3, food: 'Fresh sabzi crates', donor: 'Subzi Mandi Fresh', pickup: 'Tomorrow, 10:00 AM', place: 'Saddar', status: 'Ready for pickup' },
  { id: 4, food: 'Family karahi & rice trays', donor: 'Zaiqa Kitchen', pickup: 'Today, 7:45 PM', place: 'North Nazimabad', status: 'Pending' },
]

function MyRequests() {
  const [requests, setRequests] = useState(initial)

  const cancel = (id) => {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'Cancelled' } : r)))
  }

  return (
    <div>
      <PageHeader title="My requests" description="Track the status of food you have requested." />
      {requests.length === 0 ? (
        <EmptyState icon="heart" title="No requests yet" message="Browse nearby donations to make your first request." />
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="table table-clean mb-0">
              <thead>
                <tr>
                  <th>Food item</th>
                  <th>Donor</th>
                  <th>Pickup</th>
                  <th>Area</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td className="fw-semibold">{r.food}</td>
                    <td>{r.donor}</td>
                    <td>{r.pickup}</td>
                    <td>{r.place}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>
                      {r.status !== 'Cancelled' && r.status !== 'Completed' ? (
                        <button type="button" className="listing-action-btn danger" onClick={() => cancel(r.id)}>Cancel</button>
                      ) : (
                        <span className="text-muted small">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default MyRequests
