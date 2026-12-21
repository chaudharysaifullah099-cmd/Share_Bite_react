import { useContext, useMemo, useState } from 'react'
import { DonationsContext } from '../../context/DonationsContext'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import Icon from '../../components/Icon'
import { AuthContext } from '../../context/AuthContext'
import { createRequest } from '../../api/requestsApi'

function NearbyDonations() {
  const { donations, loading, error, reload } = useContext(DonationsContext)
  const { user, token } = useContext(AuthContext)
  const [requestedIds, setRequestedIds] = useState([])
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState('')

  const nearby = useMemo(() => {
    return [...donations]
      .filter((d) => (d.status || 'Active') === 'Active')
      .sort((a, b) => a.km - b.km)
  }, [donations])

  const handleRequest = async (id) => {
    setBusy(id); setServerError('')
    try {
      await createRequest(id, '', token)
      setRequestedIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
    } catch (err) { setServerError(err.message) } finally { setBusy('') }
  }

  return (
    <div>
      <PageHeader title="Nearby donations" description="Food available near you, sorted by distance in Karachi." />
      {loading ? <p className="text-muted">Loading nearby donations...</p> : null}
      {error ? <div className="alert alert-danger d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={reload}>Try again</button></div> : null}
      {serverError ? <div className="alert alert-danger">{serverError}</div> : null}
      <div className="row g-4">
        {nearby.map((item) => (
          <div key={item._id} className="col-12 col-md-6 col-xl-4">
            <div className="surface-card p-4 h-100 d-flex flex-column">
              <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                <span className="category-pill">{item.category}</span>
                <StatusBadge status={item.status || 'Active'} />
              </div>
              <h3 className="h5 mb-1" style={{ color: '#1f352b', fontWeight: 700 }}>{item.title}</h3>
              <p className="text-muted small mb-3">{item.donor?.name} · {item.place}</p>
              <div className="card-meta-row mb-2"><Icon name="box" size={15} /><span>{item.quantity}</span></div>
              <div className="card-meta-row mb-2"><Icon name="clock" size={15} /><span>{item.pickup}</span></div>
              <div className="card-meta-row mb-3"><Icon name="mapPin" size={15} /><span>{item.km} km away</span></div>
              <button
                type="button"
                className={requestedIds.includes(item._id) ? 'btn btn-soft mt-auto' : 'btn btn-brand mt-auto'}
                onClick={() => handleRequest(item._id)}
                disabled={!user || busy === item._id || requestedIds.includes(item._id)}
              >
                {busy === item._id ? 'Sending...' : requestedIds.includes(item._id) ? 'Requested' : 'Request'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default NearbyDonations
