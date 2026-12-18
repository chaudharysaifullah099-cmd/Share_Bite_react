import { useContext, useMemo, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { DonationsContext } from '../context/DonationsContext'
import { SavedContext } from '../context/SavedContext'
import { AuthContext } from '../context/AuthContext'
import { RequestsContext } from '../context/RequestsContext'
import Icon from '../components/Icon'
import StatusBadge from '../components/StatusBadge'

function Details() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { donations } = useContext(DonationsContext)
  const { savedIds, toggleSaved } = useContext(SavedContext)
  const { user } = useContext(AuthContext)
  const { requests, addRequest } = useContext(RequestsContext)
  const [imgError, setImgError] = useState(false)
  const [justRequested, setJustRequested] = useState(false)

  const item = donations.find((d) => d.id === Number(id))

  const existingRequest = useMemo(() => {
    if (!item || !user) return null
    return requests.find((r) => r.donationId === item.id && r.receiverName === user.name && r.status !== 'Cancelled' && r.status !== 'Declined') || null
  }, [requests, item, user])

  if (!item) {
    return (
      <section className="page-section">
        <div className="container text-center py-5">
          <div className="empty-state mx-auto" style={{ maxWidth: 520 }}>
            <div className="empty-state-icon"><Icon name="alert" size={26} /></div>
            <h3>Donation not found</h3>
            <p>The listing you are looking for may have been removed or the link is incorrect.</p>
            <button className="btn btn-brand" onClick={() => navigate('/list')}>Back to listings</button>
          </div>
        </div>
      </section>
    )
  }

  const saved = savedIds.includes(item.id)
  const initial = (item.category || item.title || 'F').trim().charAt(0).toUpperCase()
  const contact = item.phone || '+92 300 1234567'
  const alreadyRequested = Boolean(existingRequest) || justRequested

  const handleRequest = () => {
    if (!user) {
      navigate('/login', { state: { from: /details/ } })
      return
    }
    if (user.role !== 'receiver') {
      window.alert('Please log in as a receiver to request food.')
      return
    }
    if (alreadyRequested) return

    addRequest({
      id: Date.now(),
      donationId: item.id,
      food: item.title,
      donor: item.donor,
      receiver: user.name,
      receiverName: user.name,
      pickup: item.pickup,
      place: item.place,
      people: 1,
      note: 'Requested from listing details.',
      status: 'Pending',
      requestedAt: new Date().toISOString().slice(0, 10),
    })
    setJustRequested(true)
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
                  <div className="fw-semibold">{item.donor}</div>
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
                  <div className="fw-semibold">{contact}</div>
                </div>
              </div>
            </div>

            {alreadyRequested ? (
              <div className="inline-alert-success mb-3">
                <strong>Request sent!</strong> {existingRequest ? `Status: ${existingRequest.status}.` : 'The donor has been notified.'} You can track it from your receiver dashboard.
              </div>
            ) : null}

            <div className="d-flex flex-wrap gap-3">
              <button type="button" className="btn btn-brand" onClick={handleRequest} disabled={alreadyRequested || item.status === 'Collected'}>
                <Icon name="heart" size={16} />
                {alreadyRequested ? 'Requested' : 'Request this food'}
              </button>
              <button
                type="button"
                className={saved ? 'btn btn-brand-outline' : 'btn btn-soft'}
                onClick={() => toggleSaved(item.id)}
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
