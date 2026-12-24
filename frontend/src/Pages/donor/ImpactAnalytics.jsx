import { useContext, useEffect, useMemo, useState } from 'react'
import PageHeader from '../../components/PageHeader'
import StatCard from '../../components/StatCard'
import { AuthContext } from '../../context/AuthContext'
import { getMyDonations } from '../../api/donationsApi'
import { getIncomingRequests } from '../../api/requestsApi'

function formatPercent(value) {
  if (!Number.isFinite(value) || value < 0) return '0%'
  return `${Math.round(value * 100)}%`
}

function monthKey(date) {
  return `${date.getFullYear()}-${date.getMonth()}`
}

function buildLastSixMonths() {
  const now = new Date()
  const months = []
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    months.push({
      key: monthKey(d),
      label: d.toLocaleString('en-US', { month: 'short' }),
      count: 0,
    })
  }
  return months
}

function ImpactAnalytics() {
  const { token } = useContext(AuthContext)
  const [donations, setDonations] = useState([])
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const [myDonations, incoming] = await Promise.all([
        getMyDonations(token),
        getIncomingRequests(token),
      ])
      setDonations(Array.isArray(myDonations) ? myDonations : [])
      setRequests(Array.isArray(incoming) ? incoming : [])
    } catch (err) {
      setError(err.message || 'Could not load analytics')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const stats = useMemo(() => {
    const totalDonations = donations.length
    const collectedDonations = donations.filter((d) => d.status === 'Collected').length
    const requestsReceived = requests.length
    const approved = requests.filter((r) => r.status === 'Approved' || r.status === 'Collected' || r.status === 'Delivered').length
    const delivered = requests.filter((r) => r.status === 'Delivered').length
    const deliveryRate = approved > 0 ? delivered / approved : 0

    const monthly = buildLastSixMonths()
    const monthlyMap = new Map(monthly.map((m) => [m.key, m]))
    for (const d of donations) {
      if (!d?.createdAt) continue
      const created = new Date(d.createdAt)
      if (Number.isNaN(created.getTime())) continue
      const bucket = monthlyMap.get(monthKey(created))
      if (bucket) bucket.count += 1
    }
    const maxMonthly = Math.max(1, ...monthly.map((m) => m.count))

    const categories = ['Bakery', 'Prepared Meals', 'Produce']
    const categoryBreakdown = categories.map((label) => {
      const count = donations.filter((d) => d.category === label).length
      return { label, count }
    })
    const categoryTotal = categoryBreakdown.reduce((sum, c) => sum + c.count, 0)

    return {
      totalDonations,
      collectedDonations,
      requestsReceived,
      approved,
      delivered,
      deliveryRate,
      monthly,
      maxMonthly,
      categoryBreakdown,
      categoryTotal,
    }
  }, [donations, requests])

  return (
    <div>
      <PageHeader title="Impact analytics" description="See how your donations are helping communities across Karachi." />
      {loading ? <p className="text-muted">Loading analytics...</p> : null}
      {error ? <div className="alert alert-danger d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={load}>Try again</button></div> : null}

      <div className="row g-4 mb-4">
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="heart" value={stats.totalDonations} label="Total donations" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="box" value={stats.collectedDonations} label="Collected donations" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="users" value={stats.requestsReceived} label="Requests received" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="chart" value={formatPercent(stats.deliveryRate)} label="Delivery rate" /></div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-12 col-md-4">
          <div className="surface-card p-4 h-100">
            <div className="small text-muted mb-1">Approved requests</div>
            <div className="h4 mb-0" style={{ color: '#183a2a', fontWeight: 800 }}>{stats.approved}</div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="surface-card p-4 h-100">
            <div className="small text-muted mb-1">Delivered requests</div>
            <div className="h4 mb-0" style={{ color: '#183a2a', fontWeight: 800 }}>{stats.delivered}</div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="surface-card p-4 h-100">
            <div className="small text-muted mb-1">Delivery rate</div>
            <div className="h4 mb-0" style={{ color: '#183a2a', fontWeight: 800 }}>{formatPercent(stats.deliveryRate)}</div>
            <div className="small text-muted mt-2">Delivered / approved requests</div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-xl-7">
          <div className="table-card h-100">
            <div className="table-card-header">
              <div>
                <h3>Monthly donations</h3>
                <p>Donations created in the last 6 months.</p>
              </div>
            </div>
            <div className="p-3 p-md-4">
              {stats.totalDonations === 0 ? (
                <p className="text-muted mb-0">No donation data yet.</p>
              ) : (
                <div className="activity-chart" aria-label="Monthly donations chart">
                  {stats.monthly.map((month) => (
                    <div key={month.key} className="activity-col">
                      <div className="activity-value">{month.count}</div>
                      <div className="activity-bar-wrap">
                        <div
                          className="activity-bar"
                          style={{ height: `${Math.max(6, (month.count / stats.maxMonthly) * 100)}%` }}
                          aria-label={`${month.label}: ${month.count} donations`}
                        />
                      </div>
                      <div className="activity-label">{month.label}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-5">
          <div className="table-card h-100">
            <div className="table-card-header">
              <div>
                <h3>Category breakdown</h3>
                <p>Share of your donations by food category.</p>
              </div>
            </div>
            <div className="p-4">
              {stats.categoryTotal === 0 ? (
                <p className="text-muted mb-0">No category data yet.</p>
              ) : (
                <div className="d-flex flex-column gap-4">
                  {stats.categoryBreakdown.map((cat) => {
                    const percent = stats.categoryTotal > 0 ? (cat.count / stats.categoryTotal) * 100 : 0
                    return (
                      <div key={cat.label}>
                        <div className="d-flex justify-content-between mb-2">
                          <span className="fw-semibold" style={{ color: '#1f352b' }}>{cat.label}</span>
                          <span className="text-muted">{cat.count} ({Math.round(percent)}%)</span>
                        </div>
                        <div style={{ height: 12, background: '#edf2ee', borderRadius: 999, overflow: 'hidden' }}>
                          <div style={{ width: `${percent}%`, height: '100%', background: '#198754', borderRadius: 999 }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ImpactAnalytics
