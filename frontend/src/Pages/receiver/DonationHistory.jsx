import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../../context/AuthContext'
import { getMyRequests } from '../../api/requestsApi'

function DonationHistory() {
  const { token } = useContext(AuthContext)
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = async () => {
    setLoading(true); setError('')
    try { setRows((await getMyRequests(token)).filter((r) => r.status === 'Delivered')) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])
  return (
    <div>
      <PageHeader title="Donation history" description="Food you have received through ShareBite." />
      <div className="table-card">
        {loading ? <p className="text-muted p-4 mb-0">Loading history...</p> : null}
        {error ? <div className="alert alert-danger m-4 d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={load}>Try again</button></div> : null}
        {!loading && !error && rows.length === 0 ? <p className="text-muted p-4 mb-0">No delivered donations yet.</p> : null}
        <div className="table-responsive">
          <table className="table table-clean mb-0">
            <thead>
              <tr>
                <th>Food item</th>
                <th>Donor</th>
                <th>Date</th>
                <th>Quantity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row._id}>
                  <td className="fw-semibold">{row.donation?.title}</td>
                  <td>{row.donation?.donor?.name}</td>
                  <td>{row.updatedAt ? new Date(row.updatedAt).toLocaleDateString() : '-'}</td>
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
