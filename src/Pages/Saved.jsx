import { useContext } from 'react'
import { Link } from 'react-router-dom'
import DonationCard from '../components/DonationCard'
import { SavedContext } from '../context/SavedContext'
import { donations } from '../Data/data'

function Saved() {
  const { savedIds, toggleSaved } = useContext(SavedContext)

  // Only the saved items.
  const savedItems = donations.filter((item) => savedIds.includes(item.id))

  return (
    <div>
      <h1 className="h3 mb-2">Saved donations</h1>
      <p className="text-muted mb-4">{savedItems.length} saved</p>

      {savedItems.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-muted">You have not saved any donations yet.</p>
          <Link to="/list" className="btn btn-success">Browse donations</Link>
        </div>
      ) : (
        <div className="row g-4">
          {savedItems.map((item) => (
            <div key={item.id} className="col-12 col-md-6 col-lg-4">
              <DonationCard item={item} saved={true} onToggle={toggleSaved} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Saved