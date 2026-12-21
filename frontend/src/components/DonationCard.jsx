import { memo, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon'

const DonationCard = memo(function DonationCard({ item, saved, onToggle }) {
  const [imgError, setImgError] = useState(false)
  const initial = (item?.category || item?.title || 'F').trim().charAt(0).toUpperCase()

  return (
    <div className="donation-card">
      {!imgError && item?.img ? (
        <img
          src={item.img}
          alt={item.title}
          className="donation-card-img"
          onError={() => setImgError(true)}
        />
      ) : (
        <div className="img-fallback" aria-label={item?.title || 'Food listing'}>
          <span>{initial}</span>
        </div>
      )}

      <div className="donation-card-body">
        <div className="d-flex justify-content-between align-items-start gap-2">
          <span className="category-pill">{item.category}</span>
          {item.status ? (
            <span className="small text-muted">{item.status}</span>
          ) : null}
        </div>

        <h3 className="donation-card-title">{item.title}</h3>
        <p className="card-meta">{item.donor?.name || 'Donor'} · {item.place}</p>

        <div className="card-meta-row mt-1">
          <Icon name="box" size={15} />
          <span><strong>{item.quantity}</strong></span>
        </div>
        <div className="card-meta-row">
          <Icon name="clock" size={15} />
          <span>Pickup: {item.pickup}</span>
        </div>
        <div className="card-meta-row">
          <Icon name="mapPin" size={15} />
          <span>{item.km} km away</span>
        </div>

        <div className="d-flex gap-2 mt-auto pt-3">
          <Link to={`/details/${item._id}`} className="btn btn-brand-outline btn-sm flex-grow-1 justify-content-center">
            View details
          </Link>
          <button
            type="button"
            className={saved ? 'btn btn-brand btn-sm' : 'btn btn-soft btn-sm'}
            onClick={() => onToggle(item._id)}
            aria-label={saved ? 'Unsave donation' : 'Save donation'}
            title={saved ? 'Saved' : 'Save'}
          >
            <Icon name="bookmark" size={16} />
            <span className="d-none d-sm-inline">{saved ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>
    </div>
  )
})

export default DonationCard
