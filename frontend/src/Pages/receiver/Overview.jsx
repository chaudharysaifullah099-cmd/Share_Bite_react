import { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { DonationsContext } from '../../context/DonationsContext'
import StatCard from '../../components/StatCard'
import StatusBadge from '../../components/StatusBadge'
import PageHeader from '../../components/PageHeader'
import Icon from '../../components/Icon'
import { AuthContext } from '../../context/AuthContext'
import { getMyRequests } from '../../api/requestsApi'

function ReceiverOverview() {
  const { donations, loading: donationsLoading, error: donationsError, reload } = useContext(DonationsContext)
  const { token } = useContext(AuthContext)
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = async () => {
    setLoading(true); setError('')
    try { setRequests(await getMyRequests(token)) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])
  const recommended = [...donations].sort((a, b) => a.km - b.km).slice(0, 3)

  return (
    <div>
      <PageHeader
        title="Receiver overview"
        description="Find nearby food, track requests, and plan pickups."
        action={<Link to="/list" className="btn btn-brand">Browse food</Link>}
      />

      {(loading || donationsLoading) ? <p className="text-muted">Loading overview...</p> : null}
      {(error || donationsError) ? <div className="alert alert-danger d-flex justify-content-between"><span>{error || donationsError}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={() => { load(); reload() }}>Try again</button></div> : null}

      <div className="row g-4 mb-4">
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="heart" value={requests.length} label="Requests made" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="check" value={requests.filter((r) => r.status === 'Approved').length} label="Approved" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="clock" value={requests.filter((r) => r.status === 'Pending').length} label="Awaiting response" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="box" value={requests.filter((r) => r.status === 'Delivered').length} label="Deliveries received" /></div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-xl-5">
          <div className="table-card h-100">
            <div className="table-card-header">
              <div>
                <h3>Request status</h3>
                <p>Your latest food requests.</p>
              </div>
              <Link to="/receiver/my-requests" className="btn btn-soft btn-sm">View all</Link>
            </div>
            <div className="p-4">
              {requests.slice(0, 5).map((r) => (
                <div key={r._id} className="mini-list-row">
                  <div>
                    <div className="fw-semibold" style={{ color: '#1f352b' }}>{r.donation?.title}</div>
                    <div className="small text-muted">{r.donation?.pickup}</div>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
              ))}
              {requests.length === 0 && !loading ? <p className="text-muted mb-0">No requests yet.</p> : null}
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-7">
          <div className="table-card h-100">
            <div className="table-card-header">
              <div>
                <h3>Recommended nearby</h3>
                <p>Closest active listings around your area.</p>
              </div>
              <Link to="/receiver/nearby-donations" className="btn btn-soft btn-sm">See nearby</Link>
            </div>
            <div className="p-4">
              {recommended.map((item) => (
                <div key={item._id} className="mini-list-row align-items-center">
                  <div className="d-flex gap-3 align-items-start">
                    <div className="stat-icon mb-0" style={{ width: 40, height: 40 }}>
                      <Icon name="mapPin" size={18} />
                    </div>
                    <div>
                      <div className="fw-semibold" style={{ color: '#1f352b' }}>{item.title}</div>
                      <div className="small text-muted">{item.donor?.name} · {item.place} · {item.km} km</div>
                    </div>
                  </div>
                  <StatusBadge status={item.status || 'Active'} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReceiverOverview
