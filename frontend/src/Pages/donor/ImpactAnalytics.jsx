import PageHeader from '../../components/PageHeader'
import StatCard from '../../components/StatCard'
import { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../../context/AuthContext'
import { getMyDonations } from '../../api/donationsApi'

const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
function ImpactAnalytics() {
  const { token } = useContext(AuthContext)
  const [donations, setDonations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = async () => {
    setLoading(true); setError('')
    try { setDonations(await getMyDonations(token)) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])
  const monthly = Array.from({ length: 12 }, (_, month) => donations.filter((d) => d.createdAt && new Date(d.createdAt).getMonth() === month).length)
  const max = Math.max(1, ...monthly)
  const categoryBreakdown = ['Bakery','Prepared Meals','Produce'].map((label, index) => ({
    label, value: donations.filter((d) => d.category === label).length, color: ['#198754','#F59E0B','#5B9BD5'][index]
  }))
  const total = categoryBreakdown.reduce((sum, c) => sum + c.value, 0)

  return (
    <div>
      <PageHeader title="Impact analytics" description="See how your donations are helping communities across Karachi." />
      {loading ? <p className="text-muted">Loading analytics...</p> : null}
      {error ? <div className="alert alert-danger d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={load}>Try again</button></div> : null}

      <div className="row g-4 mb-4">
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="heart" value={donations.length} label="Listings shared" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="leaf" value={donations.filter((d) => d.status === 'Collected').length} label="Collected listings" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="chart" value={new Set(donations.map((d) => d.category)).size} label="Categories" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="users" value={new Set(donations.map((d) => d.place)).size} label="Areas served" /></div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-xl-7">
          <div className="table-card h-100">
            <div className="table-card-header">
              <div>
                <h3>Monthly donations</h3>
                <p>Donation activity over the last 12 months.</p>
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
                    <div className="activity-label">{monthLabels[index]}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-5">
          <div className="table-card h-100">
            <div className="table-card-header">
              <div>
                <h3>Category breakdown</h3>
                <p>Share of donations by food category.</p>
              </div>
            </div>
            <div className="p-4">
              <div className="d-flex flex-column gap-4">
                {categoryBreakdown.map((cat) => (
                  <div key={cat.label}>
                    <div className="d-flex justify-content-between mb-2">
                      <span className="fw-semibold" style={{ color: '#1f352b' }}>{cat.label}</span>
                      <span className="text-muted">{cat.value}%</span>
                    </div>
                    <div style={{ height: 12, background: '#edf2ee', borderRadius: 999, overflow: 'hidden' }}>
                      <div style={{ width: `${(cat.value / total) * 100}%`, height: '100%', background: cat.color, borderRadius: 999 }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="soft-panel mt-4">
                <div className="small text-muted">Top impact area</div>
                <div className="fw-bold" style={{ color: '#183a2a' }}>Bakery items are your most shared category in Karachi.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ImpactAnalytics
