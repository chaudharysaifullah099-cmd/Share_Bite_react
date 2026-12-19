import { useContext, useMemo } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import EmptyState from '../../components/EmptyState'
import { AuthContext } from '../../context/AuthContext'
import { RequestsContext } from '../../context/RequestsContext'

function MyRequests() {
  const { user } = useContext(AuthContext)
  const { requests, cancelRequest } = useContext(RequestsContext)

  const mine = useMemo(() => {
    if (!user?.name) return []
    return requests.filter((r) => (r.receiverName || r.receiver) === user.name)
  }, [requests, user])

  return (
    <div>
      <PageHeader title="My requests" description="Track the status of food you have requested." />
      {mine.length === 0 ? (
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
                  <tr key={r.id}>
                    <td className="fw-semibold">{r.food}</td>
                    <td>{r.donor}</td>
                    <td>{r.pickup}</td>
                    <td>{r.place}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>
                      {r.status !== 'Cancelled' && r.status !== 'Completed' && r.status !== 'Declined' ? (
                        <button type="button" className="listing-action-btn danger" onClick={() => cancelRequest(r.id)}>Cancel</button>
                      ) : (
                        <span className="text-muted small">-</span>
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
