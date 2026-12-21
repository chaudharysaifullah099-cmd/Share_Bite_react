import { useContext, useEffect, useState } from 'react'
import PageHeader from '../../components/PageHeader'
import StatCard from '../../components/StatCard'
import Icon from '../../components/Icon'
import { AuthContext } from '../../context/AuthContext'
import { getAdminStats, getAdminUsers } from '../../api/adminApi'

function AdminOverview() {
  const { token } = useContext(AuthContext)
  const [stats, setStats] = useState(null)
  const [recentUsers, setRecentUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const [nextStats, users] = await Promise.all([getAdminStats(token), getAdminUsers(token)])
      setStats(nextStats)
      setRecentUsers(users.slice(0, 5))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  return (
    <div>
      <PageHeader title="Admin overview" description="Monitor platform activity, users, and verifications." />
      {loading ? <p className="text-muted">Loading overview...</p> : null}
      {error ? <div className="alert alert-danger d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={load}>Try again</button></div> : null}

      <div className="row g-4 mb-4">
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="users" value={stats?.totalAccounts || 0} label="Total accounts" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="box" value={stats?.users?.donor || 0} label="Donor roles" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="heart" value={stats?.users?.receiver || 0} label="Receiver roles" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="truck" value={stats?.users?.volunteer || 0} label="Volunteer roles" /></div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-xl-4">
          <div className="table-card h-100">
            <div className="table-card-header">
              <div>
                <h3>Pending verifications</h3>
                <p>Role entries waiting for review.</p>
              </div>
            </div>
            <div className="p-4">
              <div className="mini-list-row">
                <div>
                  <div className="fw-semibold" style={{ color: '#1f352b' }}>Pending role verifications</div>
                  <div className="small text-muted">Donor/receiver/volunteer roles awaiting verification</div>
                </div>
                <span className="status-badge status-pending">{stats?.pendingVerification || 0}</span>
              </div>
              {Object.entries(stats?.donations || {}).map(([status, count]) => (
                <div key={status} className="mini-list-row">
                  <div>
                    <div className="fw-semibold" style={{ color: '#1f352b' }}>{status} listings</div>
                  </div>
                  <span className="status-badge">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-4">
          <div className="table-card h-100">
            <div className="table-card-header">
              <div>
                <h3>Recent users</h3>
                <p>Latest accounts on the platform.</p>
              </div>
            </div>
            <div className="p-4">
              {recentUsers.map((item) => (
                <div key={item._id} className="mini-list-row align-items-center">
                  <div className="d-flex align-items-center gap-3">
                    <div className="stat-icon mb-0" style={{ width: 40, height: 40 }}>
                      <Icon name="user" size={18} />
                    </div>
                    <div>
                      <div className="fw-semibold" style={{ color: '#1f352b' }}>{item.name}</div>
                      <div className="small text-muted">
                        {(item.roles || []).length
                          ? (item.roles || []).map((r) => `${r.role} (${r.status})`).join(', ')
                          : 'No roles yet'}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-4">
          <div className="table-card h-100">
            <div className="table-card-header">
              <div>
                <h3>Platform activity</h3>
                <p>Request status summary.</p>
              </div>
            </div>
            <div className="p-3 p-md-4">
              <div className="activity-chart" style={{ minHeight: 220 }}>
                {Object.entries(stats?.requests || {}).map(([status, value]) => (
                  <div key={status} className="activity-col">
                    <div className="activity-bar-wrap" style={{ height: 160 }}>
                      <div className="activity-bar" style={{ height: `${value ? Math.max(6, value * 12) : 6}%` }} />
                    </div>
                    <div className="activity-label">{status}</div>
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

export default AdminOverview
