import { Suspense, lazy, useState, useRef, useContext, useMemo, useCallback } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import DonationCard from '../components/DonationCard'
import { SavedContext } from '../context/SavedContext'
import { DonationsContext } from '../context/DonationsContext'
import { AuthContext } from '../context/AuthContext'
import { categories } from '../Data/data'
import Icon from '../components/Icon'
const MapView = lazy(() => import('../components/MapView'))

function List() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [view, setView] = useState('list')
  const searchRef = useRef(null)
  const { savedIds, toggleSaved } = useContext(SavedContext)
  const { donations, loading, error, reload } = useContext(DonationsContext)
  const { user } = useContext(AuthContext)
  const navigate = useNavigate()
  const location = useLocation()

  const handleToggleSave = useCallback((id) => {
    if (!user) {
      navigate('/login', { state: { from: location.pathname, message: 'Please log in to save donations.' } })
      return
    }
    toggleSaved(id)
  }, [user, navigate, location.pathname, toggleSaved])

  // useMemo: the list is re-calculated only when the search text or category changes.
  const filtered = useMemo(() => {
    return donations.filter((item) => {
      const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase())
      const matchesCategory = category === 'All' || item.category === category
      return matchesSearch && matchesCategory
    })
  }, [search, category, donations])

  const mapMarkers = useMemo(() => (
    filtered
      .filter((item) => typeof item.lat === 'number' && typeof item.lng === 'number')
      .map((item) => ({
        lat: item.lat,
        lng: item.lng,
        title: item.title,
        link: `/details/${item._id}`,
      }))
  ), [filtered])

  return (
    <div>
      <section className="page-hero-sm">
        <div className="container">
          <span className="section-kicker">Browse food</span>
          <h1 className="section-heading mb-2">Find fresh food near you</h1>
          <p className="section-sub">Search active listings from donors across Karachi and request what your community needs.</p>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="filter-bar mb-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h2 className="h5 mb-1" style={{ color: '#1f352b', fontWeight: 700 }}>All donations</h2>
                <p className="small-note mb-0">{filtered.length} listing{filtered.length === 1 ? '' : 's'} available</p>
              </div>
              <div className="d-flex gap-2 flex-wrap">
                <div className="btn-group" role="group" aria-label="View mode">
                  <button type="button" className={`btn btn-sm ${view === 'list' ? 'btn-brand' : 'btn-brand-outline'}`} onClick={() => setView('list')}>List</button>
                  <button type="button" className={`btn btn-sm ${view === 'map' ? 'btn-brand' : 'btn-brand-outline'}`} onClick={() => setView('map')}>Map</button>
                </div>
                {/* useRef: puts the cursor in the search box, no page reload */}
                <button
                  type="button"
                  className="btn btn-brand-outline btn-sm"
                  onClick={() => searchRef.current.focus()}
                >
                  <Icon name="search" size={16} />
                  Go to Search
                </button>
              </div>
            </div>

            <div className="row g-3">
              <div className="col-12 col-md-8">
                <label htmlFor="searchDonations" className="form-label visually-hidden">Search donations</label>
                <input
                  ref={searchRef}
                  id="searchDonations"
                  type="text"
                  className="form-control"
                  placeholder="Search donations by title..."
                  aria-label="Search donations"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="col-12 col-md-4">
                <label htmlFor="categoryFilter" className="form-label visually-hidden">Filter by category</label>
                <select
                  id="categoryFilter"
                  className="form-select"
                  aria-label="Filter by category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="All">All categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <p className="text-muted">Loading donations...</p>
          ) : error ? (
            <div className="alert alert-danger d-flex align-items-center justify-content-between">
              <span>{error}</span>
              <button type="button" className="btn btn-brand-outline btn-sm" onClick={reload}>Try again</button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><Icon name="search" size={26} /></div>
              <h3>No donations found</h3>
              <p>Try a different search term or category to see more listings.</p>
            </div>
          ) : view === 'map' ? (
            <div>
              {mapMarkers.length === 0 ? (
                <div className="alert alert-info mb-3">No donations with map coordinates in this view.</div>
              ) : null}
              <Suspense fallback={<p className="text-muted small">Loading map...</p>}>
                <MapView markers={mapMarkers} height={420} />
              </Suspense>
            </div>
          ) : (
            <div className="row g-4">
              {filtered.map((item) => (
                <div key={item._id} className="col-12 col-md-6 col-lg-4">
                  <DonationCard
                    item={item}
                    saved={savedIds.includes(item._id)}
                    onToggle={handleToggleSave}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default List
