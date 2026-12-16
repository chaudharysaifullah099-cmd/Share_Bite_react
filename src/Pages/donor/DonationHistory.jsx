import { useState, useMemo } from 'react'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { donorHistory } from '../../Data/data'

function DonationHistory() {
  const [filter, setFilter] = useState('All')

  const filtered = useMemo(() => {
    if (filter === 'All') return donorHistory
    return donorHistory.filter((row) => row.status === filter)
  }, [filter])

  return (
    <div>
      <PageHeader title="Donation history" description="A record of your past donations and outcomes." />
      <div className="filter-bar mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-12 col-md-4">
            <label htmlFor="historyFilter" className="form-label">Filter by status</label>
            <select id="historyFilter" className="form-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="All">All statuses</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
          <div className="col-12 col-md-8">
            <p className="small-note mb-0">Showing {filtered.length} record{filtered.length === 1 ? '' : 's'}.</p>
          </div>
        </div>
      </div>

      <div className="table-card">
        <div className="table-responsive">
          <table className="table table-clean mb-0">
            <thead>
              <tr>
                <th>Food item</th>
                <th>Date</th>
                <th>Receiver</th>
                <th>Quantity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id}>
                  <td className="fw-semibold">{row.title}</td>
                  <td>{row.date}</td>
                  <td>{row.receiver}</td>
                  <td>{row.quantity}</td>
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

export default DonationHistory
