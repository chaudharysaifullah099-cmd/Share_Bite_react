import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { DonationsContext } from '../../context/DonationsContext'
import { requestStatus } from '../../Data/data'
import StatCard from '../../components/StatCard'
import StatusBadge from '../../components/StatusBadge'
import PageHeader from '../../components/PageHeader'
import Icon from '../../components/Icon'

function ReceiverOverview() {
  const { donations } = useContext(DonationsContext)
  const recommended = [...donations].sort((a, b) => a.km - b.km).slice(0, 3)

  return (
    <div>
      <PageHeader
        title="Receiver overview"
        description="Find nearby food, track requests, and plan pickups."
        action={<Link to="/list" className="btn btn-brand">Browse food</Link>}
      />

      <div className="row g-4 mb-4">
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="heart" value="5" label="Requests made" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="check" value="2" label="Approved" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="clock" value="2" label="Awaiting response" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="box" value="12" label="Meals received" /></div>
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
              {requestStatus.map((r) => (
                <div key={r[0]} className="mini-list-row">
                  <div>
                    <div className="fw-semibold" style={{ color: '#1f352b' }}>{r[0]}</div>
                    <div className="small text-muted">{r[2]}</div>
                  </div>
                  <StatusBadge status={r[1]} />
                </div>
              ))}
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
                <div key={item.id} className="mini-list-row align-items-center">
                  <div className="d-flex gap-3 align-items-start">
                    <div className="stat-icon mb-0" style={{ width: 40, height: 40 }}>
                      <Icon name="mapPin" size={18} />
                    </div>
                    <div>
                      <div className="fw-semibold" style={{ color: '#1f352b' }}>{item.title}</div>
                      <div className="small text-muted">{item.donor} · {item.place} · {item.km} km</div>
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
