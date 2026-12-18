import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { DonationsContext } from '../../context/DonationsContext'
import { recentDonations, activity } from '../../Data/data'
import StatCard from '../../components/StatCard'
import StatusBadge from '../../components/StatusBadge'
import PageHeader from '../../components/PageHeader'

const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function DonorOverview() {
  const { donations } = useContext(DonationsContext)
  const myDonations = donations.filter((d) => d.donor === 'Al-Noor Bakery' || ['1','4','6'].includes(String(d.id)))
  const total = myDonations.length
  const active = myDonations.filter((d) => d.status === 'Active').length
  const collected = myDonations.filter((d) => d.status === 'Collected' || d.status === 'Completed').length
  const max = Math.max(...activity)

  return (
    <div>
      <PageHeader
        title="Donor overview"
        description="Track your food donations, requests, and impact across Karachi."
        action={<Link to="/donor/add-donation" className="btn btn-brand">Add donation</Link>}
      />

      <div className="row g-4 mb-4">
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="box" value={total} label="Total donations" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="clock" value={active} label="Active listings" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="check" value={collected} label="Collected" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="users" value="86" label="People helped" /></div>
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
                  {recentDonations.map((row) => (
                    <tr key={row[0]}>
                      <td className="fw-semibold">{row[0]}</td>
                      <td>{row[1]}</td>
                      <td>{row[2]}</td>
                      <td>{row[3]}</td>
                      <td><StatusBadge status={row[4]} /></td>
                    </tr>
                  ))}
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
                {activity.map((value, index) => (
                  <div key={monthLabels[index]} className="activity-col">
                    <div className="activity-value">{value}</div>
                    <div className="activity-bar-wrap">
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

export default DonorOverview
