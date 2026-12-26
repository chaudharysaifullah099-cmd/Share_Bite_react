import { Suspense, lazy, useContext, useEffect, useState } from 'react'
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom'
import { SavedContext } from '../context/SavedContext'
import { AuthContext } from '../context/AuthContext'
import { getDonation } from '../api/donationsApi'
import { createRequest } from '../api/requestsApi'
import Icon from '../components/Icon'
import StatusBadge from '../components/StatusBadge'
const MapView = lazy(() => import('../components/MapView'))

function Details() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { savedIds, toggleSaved } = useContext(SavedContext)
  const { user, token } = useContext(AuthContext)
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [imgError, setImgError] = useState(false)
  const [justRequested, setJustRequested] = useState(false)
  const [requestLoading, setRequestLoading] = useState(false)
  const [requestError, setRequestError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setImgError(false)
    setJustRequested(false)
    setRequestError('')
    getDonation(id)
      .then((data) => { if (active) setItem(data) })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id])

  if (loading) return <section className="page-section"><div className="container"><p className="text-muted">Loading donation...</p></div></section>
  if (error || !item) {
    return (
      <section className="page-section">
        <div className="container text-center py-5">
          <div className="empty-state mx-auto" style={{ maxWidth: 520 }}>
            <div className="empty-state-icon"><Icon name="alert" size={26} /></div>
            <h3>Donation not found</h3>
            <p>{error || 'The listing may have been removed or the link is incorrect.'}</p>
            <button className="btn btn-brand" onClick={() => navigate('/list')}>Back to listings</button>
          </div>
        </div>
      </section>
    )
  }

  const saved = savedIds.includes(item._id)
  const initial = (item.category || item.title || 'F').trim().charAt(0).toUpperCase()
  const alreadyRequested = justRequested

  const handleRequest = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/details/${id}` } })
      return
    }
    if (user.role !== 'receiver') {
      return
    }
    if (alreadyRequested) return
    setRequestLoading(true)
    setRequestError('')
    try {
      await createRequest(item._id, 'Requested from listing details.', token)
      setJustRequested(true)
    } catch (err) {
      if (err.message && err.message.toLowerCase().includes('already requested')) {
        setJustRequested(true)
      } else {
        setRequestError(err.message)
      }
    } finally {
      setRequestLoading(false)
    }
  }

  return (
    <section className="page-section">
      <div className="container">
        <button className="btn btn-brand-outline mb-4" onClick={() => navigate('/list')}>
          <Icon name="arrowLeft" size={16} />
          Back to listings
        </button>

        <div className="row g-4 g-lg-5 align-items-start">
          <div className="col-12 col-lg-6">
            {!imgError && item.img ? (
              <img
                src={item.img}
                alt={item.title}
                className="details-image"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="img-fallback lg">
                <span>{initial}</span>
              </div>
            )}
          </div>

          <div className="col-12 col-lg-6">
            <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
              <span className="category-pill">{item.category}</span>
              <StatusBadge status={item.status || 'Active'} />
            </div>

            <h1 className="section-heading mb-3" style={{ fontSize: 'clamp(1.7rem, 3vw, 2.4rem)' }}>{item.title}</h1>
            <p className="text-muted mb-4" style={{ fontSize: '1.02rem' }}>{item.description}</p>

            <div className="surface-card p-4 mb-4">
              <div className="row g-3">
                <div className="col-12 col-sm-6">
                  <div className="small text-muted mb-1">Donor</div>
                  <div className="fw-semibold">{item.donor?.name || 'Donor'}</div>
                </div>
                <div className="col-12 col-sm-6">
                  <div className="small text-muted mb-1">Quantity</div>
                  <div className="fw-semibold">{item.quantity}</div>
                </div>
                <div className="col-12 col-sm-6">
                  <div className="small text-muted mb-1">Pickup time</div>
                  <div className="fw-semibold">{item.pickup}</div>
                </div>
                <div className="col-12 col-sm-6">
                  <div className="small text-muted mb-1">Location</div>
                  <div className="fw-semibold">{item.place}, Karachi</div>
                </div>
                <div className="col-12 col-sm-6">
                  <div className="small text-muted mb-1">Distance</div>
                  <div className="fw-semibold">{item.km} km away</div>
                </div>
                <div className="col-12 col-sm-6">
                  <div className="small text-muted mb-1">Contact</div>
                  <div className="fw-semibold">Available after pickup approval</div>
                </div>
              </div>
            </div>

            {typeof item.lat === 'number' && typeof item.lng === 'number' ? (
              <div className="mb-4">
                <h2 className="h6 mb-2" style={{ color: '#1f352b', fontWeight: 700 }}>Pickup location</h2>
                <Suspense fallback={<p className="text-muted small">Loading map...</p>}>
                  <MapView markers={[{ lat: item.lat, lng: item.lng, title: item.title }]} height={260} />
                </Suspense>
              </div>
            ) : null}

            {alreadyRequested ? (
              <div className="inline-alert-success mb-3">
                <strong>Request sent!</strong> You can track it from your receiver dashboard.
              </div>
            ) : null}
            {requestError ? <div className="alert alert-danger" role="alert">{requestError}</div> : null}

            <div className="d-flex flex-wrap gap-3">
              <button type="button" className="btn btn-brand" onClick={handleRequest} disabled={requestLoading || alreadyRequested || item.status === 'Collected' || (user && user.role !== 'receiver')}>
                <Icon name="heart" size={16} />
                {requestLoading ? 'Sending...' : alreadyRequested ? 'Requested' : 'Request this food'}
              </button>
              <button
                type="button"
                className={saved ? 'btn btn-brand-outline' : 'btn btn-soft'}
                onClick={() => {
                  if (!user) {
                    navigate('/login', { state: { from: location.pathname, message: 'Please log in to save donations.' } })
                    return
                  }
                  toggleSaved(item._id)
                }}
              >
                <Icon name="bookmark" size={16} />
                {saved ? 'Saved' : 'Save listing'}
              </button>
            </div>

            {!user ? (
              <p className="small-note mt-3 mb-0">
                You&apos;ll be asked to <Link to="/login">log in</Link> as a receiver before requesting food.
              </p>
            ) : null}
            {user && user.role !== 'receiver' ? (
              <p className="small-note mt-3 mb-0">
                Food requests are available for receiver accounts.
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Details
