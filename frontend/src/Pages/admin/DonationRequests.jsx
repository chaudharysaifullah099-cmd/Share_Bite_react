import { useContext, useEffect, useMemo, useState } from 'react'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { AuthContext } from '../../context/AuthContext'
import { getAdminRequests } from '../../api/adminApi'

function DonationRequests() {
  const { token } = useContext(AuthContext)
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('All')
  const load = async () => {
    setLoading(true); setError('')
    try { setRequests(await getAdminRequests(token, filter === 'All' ? '' : filter)) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [filter])
  const filtered = useMemo(() => requests, [requests])

  return (
    <div>
      <PageHeader title="Donation requests" description="Track all requests across the platform." />
      {loading ? <p className="text-muted">Loading requests...</p> : null}
      {error ? <div className="alert alert-danger d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={load}>Try again</button></div> : null}
      <div className="filter-bar mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-12 col-md-4">
            <label htmlFor="statusFilter" className="form-label">Status</label>
            <select id="statusFilter" className="form-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="All">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Declined">Declined</option>
              <option value="Collected">Collected</option>
              <option value="Delivered">Delivered</option>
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
                <tr key={r._id}>
                  <td className="fw-semibold">{r.donation?.title}</td>
                  <td>{r.receiver?.name}</td>
                  <td>{r.donation?.donor?.name}</td>
                  <td>{r.donation?.place || r.receiver?.area || '-'}</td>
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
