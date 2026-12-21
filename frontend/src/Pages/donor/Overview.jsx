import { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import StatCard from '../../components/StatCard'
import StatusBadge from '../../components/StatusBadge'
import PageHeader from '../../components/PageHeader'
import { AuthContext } from '../../context/AuthContext'
import { getMyDonations } from '../../api/donationsApi'
import { getIncomingRequests } from '../../api/requestsApi'

function DonorOverview() {
  const { token } = useContext(AuthContext)
  const [donations, setDonations] = useState([])
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = async () => {
    setLoading(true); setError('')
    try {
      const [mine, incoming] = await Promise.all([getMyDonations(token), getIncomingRequests(token)])
      setDonations(mine); setRequests(incoming)
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])
  const total = donations.length
  const active = donations.filter((d) => d.status === 'Active').length
  const collected = donations.filter((d) => d.status === 'Collected').length
  const monthly = Array.from({ length: 12 }, (_, month) => donations.filter((d) => d.createdAt && new Date(d.createdAt).getMonth() === month).length)
  const max = Math.max(1, ...monthly)

  return (
    <div>
      <PageHeader
        title="Donor overview"
        description="Track your food donations, requests, and impact across Karachi."
        action={<Link to="/donor/add-donation" className="btn btn-brand">Add donation</Link>}
      />

      {loading ? <p className="text-muted">Loading overview...</p> : null}
      {error ? <div className="alert alert-danger d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={load}>Try again</button></div> : null}

      <div className="row g-4 mb-4">
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="box" value={total} label="Total donations" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="clock" value={active} label="Active listings" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="check" value={collected} label="Collected" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="users" value={requests.filter((r) => r.status === 'Delivered').length} label="Deliveries" /></div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-xl-7">
          <div className="table-card h-100">
            <div className="table-card-header">
              <div>
                <h3>Recent donations</h3>
                <p>Your latest listings and their status.</p>
              </div>
              <Link to="/donor/my-listings" className="btn btn-soft btn-sm">View all</Link>
            </div>
            <div className="table-responsive">
              <table className="table table-clean mb-0">
                <thead>
                  <tr>
                    <th>Food item</th>
                    <th>Qty</th>
                    <th>Pickup</th>
                    <th>Requests</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {donations.slice(0, 5).map((item) => (
                    <tr key={item._id}>
                      <td className="fw-semibold">{item.title}</td>
                      <td>{item.quantity}</td>
                      <td>{item.pickup}</td>
                      <td>{requests.filter((r) => r.donation?._id === item._id).length}</td>
                      <td><StatusBadge status={item.status} /></td>
                    </tr>
                  ))}
                  {donations.length === 0 && !loading ? <tr><td colSpan="5" className="text-center text-muted py-4">No donations yet.</td></tr> : null}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-5">
          <div className="table-card h-100">
            <div className="table-card-header">
              <div>
                <h3>Monthly activity</h3>
                <p>Donations shared over the last 12 months.</p>
              </div>
            </div>
            <div className="p-3 p-md-4">
              <div className="activity-chart">
                {monthly.map((value, index) => (
                  <div key={index} className="activity-col">
                    <div className="activity-value">{value}</div>
                    <div className="activity-bar-wrap">
                      <div className="activity-bar" style={{ height: `${Math.max(6, (value / max) * 100)}%` }} />
                    </div>
                    <div className="activity-label">{['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][index]}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DonorOverview
