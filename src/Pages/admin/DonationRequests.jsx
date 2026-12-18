import { useContext, useMemo, useState } from 'react'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { RequestsContext } from '../../context/RequestsContext'

function DonationRequests() {
  const { requests } = useContext(RequestsContext)
  const [filter, setFilter] = useState('All')
  const filtered = useMemo(() => {
    if (filter === 'All') return requests
    return requests.filter((r) => r.status === filter)
  }, [filter])

  return (
    <div>
      <PageHeader title="Donation requests" description="Track all requests across the platform." />
      <div className="filter-bar mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-12 col-md-4">
            <label htmlFor="statusFilter" className="form-label">Status</label>
            <select id="statusFilter" className="form-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="All">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Declined">Declined</option>
              <option value="Cancelled">Cancelled</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      <div className="table-card">
        <div className="table-responsive">
          <table className="table table-clean mb-0">
            <thead>
              <tr>
                <th>Food</th>
                <th>Receiver</th>
                <th>Donor</th>
                <th>Area</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td className="fw-semibold">{r.food}</td>
                  <td>{r.receiverName || r.receiver}</td>
                  <td>{r.donor}</td>
                  <td>{r.place || r.area || '-'}</td>
                  <td><StatusBadge status={r.status} /></td>
                </tr>
              ))}
              {filtered.length === 0 ? (
                <tr><td colSpan="5" className="text-muted py-4 text-center">No requests found.</td></tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default DonationRequests
