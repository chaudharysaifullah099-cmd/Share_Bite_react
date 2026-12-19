import PageHeader from '../../components/PageHeader'
import StatCard from '../../components/StatCard'
import { activity, impactStats } from '../../Data/data'

const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const categoryBreakdown = [
  { label: 'Bakery', value: 38, color: '#198754' },
  { label: 'Prepared Meals', value: 34, color: '#F59E0B' },
  { label: 'Produce', value: 28, color: '#5B9BD5' },
]

function ImpactAnalytics() {
  const max = Math.max(...activity)
  const total = categoryBreakdown.reduce((sum, c) => sum + c.value, 0)

  return (
    <div>
      <PageHeader title="Impact analytics" description="See how your donations are helping communities across Karachi." />

      <div className="row g-4 mb-4">
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="heart" value={impactStats.mealsShared.toLocaleString()} label="Meals shared" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="leaf" value={`${impactStats.foodSavedKg} kg`} label="Food saved" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="chart" value={`${impactStats.co2SavedKg} kg`} label="CO₂ avoided" /></div>
        <div className="col-12 col-sm-6 col-xl-3"><StatCard icon="users" value="86" label="People helped" /></div>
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
