import { useContext } from 'react'
import { Link } from 'react-router-dom'
import DonationCard from '../components/DonationCard'
import { SavedContext } from '../context/SavedContext'
import { DonationsContext } from '../context/DonationsContext'
import Icon from '../components/Icon'

function Saved() {
  const { savedIds, toggleSaved } = useContext(SavedContext)
  const { donations, loading, error, reload } = useContext(DonationsContext)

  // Only the saved items.
  const savedItems = donations.filter((item) => savedIds.includes(item._id))

  return (
    <div>
      <section className="page-hero-sm">
        <div className="container">
          <span className="section-kicker">Your saved list</span>
          <h1 className="section-heading mb-2">Saved donations</h1>
          <p className="section-sub">Keep track of listings you want to come back to.</p>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <p className="text-muted mb-4">{savedItems.length} saved item{savedItems.length === 1 ? '' : 's'}</p>
          {loading ? (
            <p className="text-muted">Loading saved donations...</p>
          ) : error ? (
            <div className="alert alert-danger d-flex align-items-center justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={reload}>Try again</button></div>
          ) : savedItems.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><Icon name="bookmark" size={26} /></div>
              <h3>No saved donations yet</h3>
              <p>Browse available food and save listings you want to request later.</p>
              <Link to="/list" className="btn btn-brand">Browse donations</Link>
            </div>
          ) : (
            <div className="row g-4">
              {savedItems.map((item) => (
                <div key={item._id} className="col-12 col-md-6 col-lg-4">
                  <DonationCard item={item} saved={true} onToggle={toggleSaved} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default Saved
