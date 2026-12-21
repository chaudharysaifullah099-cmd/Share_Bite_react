import { useContext, useEffect, useState } from 'react'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { AuthContext } from '../../context/AuthContext'
import { getMyPickups } from '../../api/requestsApi'

function DeliveryHistory() {
  const { token } = useContext(AuthContext)
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = async () => {
    setLoading(true); setError('')
    try { setRows((await getMyPickups(token)).filter((row) => row.status === 'Delivered')) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  return (
    <div>
      <PageHeader title="Delivery history" description="Completed pickups and deliveries you have handled." />
      <div className="table-card">
        {loading ? <p className="text-muted p-4 mb-0">Loading history...</p> : null}
        {error ? <div className="alert alert-danger m-4 d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={load}>Try again</button></div> : null}
        {!loading && !error && rows.length === 0 ? <p className="text-muted p-4 mb-0">No deliveries completed yet.</p> : null}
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
                <tr key={row._id}>
                <td className="fw-semibold">{row.donation?.title}</td>
                <td>{row.donation?.donor?.name}, {row.donation?.place}</td>
                <td>{row.receiver?.name}, {row.receiver?.area}</td>
                <td>{row.updatedAt ? new Date(row.updatedAt).toLocaleDateString() : '-'}</td>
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
