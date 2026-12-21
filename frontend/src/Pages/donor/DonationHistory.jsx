import { useContext, useEffect, useState, useMemo } from 'react'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { AuthContext } from '../../context/AuthContext'
import { getIncomingRequests } from '../../api/requestsApi'

function DonationHistory() {
  const { token } = useContext(AuthContext)
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('All')
  const load = async () => {
    setLoading(true); setError('')
    try { setRows(await getIncomingRequests(token)) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    return filter === 'All' ? rows : rows.filter((row) => row.status === filter)
  }, [filter, rows])

  return (
    <div>
      <PageHeader title="Donation history" description="A record of your past donations and outcomes." />
      <div className="filter-bar mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-12 col-md-4">
            <label htmlFor="historyFilter" className="form-label">Filter by status</label>
            <select id="historyFilter" className="form-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="All">All statuses</option>
              <option value="Collected">Collected</option>
              <option value="Delivered">Delivered</option>
              <option value="Declined">Declined</option>
            </select>
          </div>
          <div className="col-12 col-md-8">
            <p className="small-note mb-0">Showing {filtered.length} record{filtered.length === 1 ? '' : 's'}.</p>
          </div>
        </div>
      </div>

      <div className="table-card">
        {loading ? <p className="text-muted p-4 mb-0">Loading history...</p> : null}
        {error ? <div className="alert alert-danger m-4 d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={load}>Try again</button></div> : null}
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
                <tr key={row._id}>
                  <td className="fw-semibold">{row.donation?.title}</td>
                  <td>{row.createdAt ? new Date(row.createdAt).toLocaleDateString() : '-'}</td>
                  <td>{row.receiver?.name}</td>
                  <td>{row.donation?.quantity}</td>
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
