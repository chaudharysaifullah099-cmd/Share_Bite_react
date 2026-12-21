import { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import EmptyState from '../../components/EmptyState'
import { AuthContext } from '../../context/AuthContext'
import { getMyRequests } from '../../api/requestsApi'

function MyRequests() {
  const { token } = useContext(AuthContext)
  const [mine, setMine] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = async () => {
    setLoading(true); setError('')
    try { setMine(await getMyRequests(token)) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  return (
    <div>
      <PageHeader title="My requests" description="Track the status of food you have requested." />
      {loading ? <p className="text-muted">Loading requests...</p> : null}
      {error ? <div className="alert alert-danger d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={load}>Try again</button></div> : null}
      {!loading && !error && mine.length === 0 ? (
        <EmptyState icon="heart" title="No requests yet" message="Browse nearby donations to make your first request." action={<Link to="/list" className="btn btn-brand mt-3">Browse food</Link>} />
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
                {mine.map((r) => (
                  <tr key={r._id}>
                    <td className="fw-semibold">{r.donation?.title}</td>
                    <td>{r.donation?.donor?.name}</td>
                    <td>{r.donation?.pickup}</td>
                    <td>{r.donation?.place}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>
                      <span className="text-muted small">-</span>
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
