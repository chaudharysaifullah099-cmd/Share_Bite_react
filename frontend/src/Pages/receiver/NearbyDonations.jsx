import { Suspense, lazy, useContext, useMemo, useState } from 'react'
import { DonationsContext } from '../../context/DonationsContext'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import Icon from '../../components/Icon'
const MapView = lazy(() => import('../../components/MapView'))
import { AuthContext } from '../../context/AuthContext'
import { createRequest } from '../../api/requestsApi'
import { haversineKm, formatKm } from '../../utils/geo'

function NearbyDonations() {
  const { donations, loading, error, reload } = useContext(DonationsContext)
  const { user, token } = useContext(AuthContext)
  const [requestedIds, setRequestedIds] = useState([])
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState('')
  const [view, setView] = useState('list')
  const [myLocation, setMyLocation] = useState(null)
  const [locationError, setLocationError] = useState('')
  const [locating, setLocating] = useState(false)

  const nearby = useMemo(() => {
    return [...donations]
      .filter((d) => (d.status || 'Active') === 'Active')
      .map((d) => {
        const hasCoords = typeof d.lat === 'number' && typeof d.lng === 'number'
        const realKm = myLocation && hasCoords ? haversineKm(myLocation, { lat: d.lat, lng: d.lng }) : null
        return { ...d, realKm }
      })
      .sort((a, b) => {
        const aKm = typeof a.realKm === 'number' ? a.realKm : (typeof a.km === 'number' ? a.km : Number.POSITIVE_INFINITY)
        const bKm = typeof b.realKm === 'number' ? b.realKm : (typeof b.km === 'number' ? b.km : Number.POSITIVE_INFINITY)
        return aKm - bKm
      })
  }, [donations, myLocation])

  const mapMarkers = useMemo(() => (
    nearby
      .filter((item) => typeof item.lat === 'number' && typeof item.lng === 'number')
      .map((item) => ({
        lat: item.lat,
        lng: item.lng,
        title: item.title,
        link: `/details/${item._id}`,
      }))
  ), [nearby])

  const handleRequest = async (id) => {
    setBusy(id); setServerError('')
    try {
      await createRequest(id, '', token)
      setRequestedIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
    } catch (err) { setServerError(err.message) } finally { setBusy('') }
  }

  const useMyLocation = () => {
    setLocationError('')
    if (!navigator.geolocation) {
      setLocationError('Location is not supported by your browser.')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMyLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setLocating(false)
      },
      () => {
        setLocationError('Could not access your location. Please allow location permission and try again.')
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  return (
    <div>
      <PageHeader
        title="Nearby donations"
        description="Food available near you, sorted by distance in Karachi."
        action={(
          <div className="d-flex gap-2 flex-wrap">
            <button type="button" className="btn btn-brand-outline btn-sm" onClick={useMyLocation} disabled={locating}>
              <Icon name="location" size={16} />
              {locating ? 'Getting location...' : 'Use my location'}
            </button>
            <div className="btn-group" role="group" aria-label="View mode">
              <button type="button" className={`btn btn-sm ${view === 'list' ? 'btn-brand' : 'btn-brand-outline'}`} onClick={() => setView('list')}>List</button>
              <button type="button" className={`btn btn-sm ${view === 'map' ? 'btn-brand' : 'btn-brand-outline'}`} onClick={() => setView('map')}>Map</button>
            </div>
          </div>
        )}
      />
      {locationError ? <div className="alert alert-warning">{locationError}</div> : null}
      {myLocation ? <div className="inline-alert-success mb-3" role="status">Showing real distance from your current location when coordinates are available.</div> : null}
      {loading ? <p className="text-muted">Loading nearby donations...</p> : null}
      {error ? <div className="alert alert-danger d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={reload}>Try again</button></div> : null}
      {serverError ? <div className="alert alert-danger">{serverError}</div> : null}

      {!loading && !error && view === 'map' ? (
        <div>
          {mapMarkers.length === 0 ? <div className="alert alert-info mb-3">No donations with map coordinates available right now.</div> : null}
          <Suspense fallback={<p className="text-muted small">Loading map...</p>}>
            <MapView markers={mapMarkers} height={420} />
          </Suspense>
        </div>
      ) : null}

      {!loading && !error && view === 'list' ? (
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
                <div className="card-meta-row mb-3">
                  <Icon name="mapPin" size={15} />
                  <span>{typeof item.realKm === 'number' ? formatKm(item.realKm) : `${item.km} km away`}</span>
                </div>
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
      ) : null}
    </div>
  )
}

export default NearbyDonations
