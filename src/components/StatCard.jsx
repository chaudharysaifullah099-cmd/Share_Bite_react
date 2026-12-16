import Icon from './Icon'

function StatCard({ icon = 'chart', value, label, tone = 'green' }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={tone === 'amber' ? { background: '#FFF7E6', color: '#B7791F' } : tone === 'red' ? { background: '#FDEBEC', color: '#C03545' } : undefined}>
        <Icon name={icon} size={20} />
      </div>
      <div className="stat-value">{value}</div>
      <p className="stat-label">{label}</p>
    </div>
  )
}

export default StatCard
