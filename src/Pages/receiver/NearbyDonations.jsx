import { useContext, useMemo, useState } from 'react'
import { DonationsContext } from '../../context/DonationsContext'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import Icon from '../../components/Icon'

function NearbyDonations() {
  const { donations } = useContext(DonationsContext)
  const [requestedIds, setRequestedIds] = useState([])

  const nearby = useMemo(() => {
    return [...donations]
      .filter((d) => (d.status || 'Active') === 'Active')
      .sort((a, b) => a.km - b.km)
  }, [donations])

  const handleRequest = (id) => {
    setRequestedIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }

  return (
    <div>
      <PageHeader title="Nearby donations" description="Food available near you, sorted by distance in Karachi." />
      <div className="row g-4">
        {nearby.map((item) => (
          <div key={item.id} className="col-12 col-md-6 col-xl-4">
            <div className="surface-card p-4 h-100 d-flex flex-column">
              <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                <span className="category-pill">{item.category}</span>
                <StatusBadge status={item.status || 'Active'} />
              </div>
              <h3 className="h5 mb-1" style={{ color: '#1f352b', fontWeight: 700 }}>{item.title}</h3>
              <p className="text-muted small mb-3">{item.donor} · {item.place}</p>
              <div className="card-meta-row mb-2"><Icon name="box" size={15} /><span>{item.quantity}</span></div>
              <div className="card-meta-row mb-2"><Icon name="clock" size={15} /><span>{item.pickup}</span></div>
              <div className="card-meta-row mb-3"><Icon name="mapPin" size={15} /><span>{item.km} km away</span></div>
              <button
                type="button"
                className={requestedIds.includes(item.id) ? 'btn btn-soft mt-auto' : 'btn btn-brand mt-auto'}
                onClick={() => handleRequest(item.id)}
                disabled={requestedIds.includes(item.id)}
              >
                {requestedIds.includes(item.id) ? 'Requested' : 'Request'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default NearbyDonations
