import { usersList, pendingVerification, recentUsers, activity } from '../../Data/data'
import PageHeader from '../../components/PageHeader'
import StatCard from '../../components/StatCard'
import Icon from '../../components/Icon'

const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function AdminOverview() {
  const donors = usersList.filter((u) => u.role === 'Donor').length
  const receivers = usersList.filter((u) => u.role === 'Receiver').length
  const volunteers = usersList.filter((u) => u.role === 'Volunteer').length
  const max = Math.max(...activity)

  return (
    <div>
      <PageHeader title="Admin overview" description="Monitor platform activity, users, and verifications." />

      <div className="row g-4 mb-4">
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="users" value={usersList.length} label="Total users" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="box" value={donors} label="Donors" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="heart" value={receivers} label="Receivers" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="truck" value={volunteers} label="Volunteers" /></div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-xl-4">
          <div className="table-card h-100">
            <div className="table-card-header">
              <div>
                <h3>Pending verifications</h3>
                <p>Accounts waiting for review.</p>
              </div>
            </div>
            <div className="p-4">
              {pendingVerification.map((item) => (
                <div key={item[0]} className="mini-list-row">
                  <div>
                    <div className="fw-semibold" style={{ color: '#1f352b' }}>{item[0]}</div>
                    <div className="small text-muted">{item[1]}</div>
                  </div>
                  <span className="status-badge status-pending">Pending</span>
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
                <p>Latest activity on the platform.</p>
              </div>
            </div>
            <div className="p-4">
              {recentUsers.map((item) => (
                <div key={item[0]} className="mini-list-row align-items-center">
                  <div className="d-flex align-items-center gap-3">
                    <div className="stat-icon mb-0" style={{ width: 40, height: 40 }}>
                      <Icon name={item[2] === 'user' ? 'user' : 'box'} size={18} />
                    </div>
                    <div>
                      <div className="fw-semibold" style={{ color: '#1f352b' }}>{item[0]}</div>
                      <div className="small text-muted">{item[1]}</div>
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
                <p>Monthly donation volume.</p>
              </div>
            </div>
            <div className="p-3 p-md-4">
              <div className="activity-chart" style={{ minHeight: 220 }}>
                {activity.map((value, index) => (
                  <div key={monthLabels[index]} className="activity-col">
                    <div className="activity-bar-wrap" style={{ height: 160 }}>
                      <div className="activity-bar" style={{ height: `${Math.max(6, (value / max) * 100)}%` }} />
                    </div>
                    <div className="activity-label">{monthLabels[index]}</div>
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
