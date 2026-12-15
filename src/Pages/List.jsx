import { useState, useRef, useContext, useMemo } from 'react'
import DonationCard from '../components/DonationCard'
import { SavedContext } from '../context/SavedContext'
import { donations, categories } from '../Data/data'

function List() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const searchRef = useRef(null)
  const { savedIds, toggleSaved } = useContext(SavedContext)

  // useMemo: the list is re-calculated only when the search text or category changes.
  const filtered = useMemo(() => {
    return donations.filter((item) => {
      const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase())
      const matchesCategory = category === 'All' || item.category === category
      return matchesSearch && matchesCategory
    })
  }, [search, category])

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0">All donations</h1>
        {/* useRef: puts the cursor in the search box, no page reload */}
        <button
          type="button"
          className="btn btn-outline-success"
          onClick={() => searchRef.current.focus()}
        >
          Go to Search
        </button>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-8">
          <input
            ref={searchRef}
            type="text"
            className="form-control"
            placeholder="Search donations..."
            aria-label="Search donations"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="col-12 col-md-4">
          <select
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

      {filtered.length === 0 ? (
        <p className="text-muted">No donations found.</p>
      ) : (
        <div className="row g-4">
          {filtered.map((item) => (
            <div key={item.id} className="col-12 col-md-6 col-lg-4">
              <DonationCard
                item={item}
                saved={savedIds.includes(item.id)}
                onToggle={toggleSaved}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default List