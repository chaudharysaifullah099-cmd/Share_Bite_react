import { useParams, useNavigate } from 'react-router-dom'
import { donations } from '../Data/data'

function Details() {
  const { id } = useParams()
  const navigate = useNavigate()
  const item = donations.find((d) => d.id === Number(id))

  if (!item) {
    return (
      <div className="text-center py-5">
        <h1 className="h3">Donation not found</h1>
        <button className="btn btn-success mt-3" onClick={() => navigate('/list')}>
          Back to List
        </button>
      </div>
    )
  }

  return (
    <div>
      <button className="btn btn-outline-secondary mb-4" onClick={() => navigate('/list')}>
        ← Back to List
      </button>

      <div className="row g-4">
        <div className="col-12 col-md-6">
          <img src={item.img} alt={item.title} className="img-fluid rounded shadow-sm w-100" />
        </div>
        <div className="col-12 col-md-6">
          <span className="badge bg-success-subtle text-success-emphasis mb-2">{item.category}</span>
          <h1 className="h2">{item.title}</h1>
          <p className="text-muted">{item.description}</p>
          <ul className="list-unstyled">
            <li><strong>Donor:</strong> {item.donor}</li>
            <li><strong>Quantity:</strong> {item.quantity}</li>
            <li><strong>Pickup:</strong> {item.pickup}</li>
            <li><strong>Location:</strong> {item.place} ({item.km} km away)</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default Details