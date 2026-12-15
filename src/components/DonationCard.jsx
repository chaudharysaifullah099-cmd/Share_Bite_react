import { memo } from 'react'
import { Link } from 'react-router-dom'

// memo: the card re-renders only when its own props (item, saved, onToggle) change.
// "saved" and "onToggle" come from the parent page (which reads the SavedContext).
const DonationCard = memo(function DonationCard({ item, saved, onToggle }) {
  return (
    <div className="card h-100 shadow-sm">
      <img
        src={item.img}
        alt={item.title}
        className="card-img-top"
        style={{ height: 180, objectFit: 'cover' }}
      />
      <div className="card-body d-flex flex-column">
        <span className="badge bg-success-subtle text-success-emphasis align-self-start mb-2">
          {item.category}
        </span>
        <h5 className="card-title">{item.title}</h5>
        <p className="text-muted mb-1">{item.donor} · {item.place}</p>
        <p className="mb-2"><strong>{item.quantity}</strong></p>
        <p className="small text-muted mb-3">
          Pickup: {item.pickup} · {item.km} km away
        </p>
        <div className="d-flex gap-2 mt-auto">
          <Link to={`/details/${item.id}`} className="btn btn-outline-success btn-sm flex-grow-1">
            View details
          </Link>
          <button
            type="button"
            className={saved ? 'btn btn-sm btn-success' : 'btn btn-sm btn-outline-secondary'}
            onClick={() => onToggle(item.id)}
          >
            {saved ? '♥ Saved' : '♡ Save'}
          </button>
        </div>
      </div>
    </div>
  )
})

export default DonationCard