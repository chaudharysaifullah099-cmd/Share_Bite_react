import { useState, useEffect, useContext } from 'react'
import DonationCard from '../components/DonationCard'
import { SavedContext } from '../context/SavedContext'
import { donations } from '../Data/data'

function Home() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [now, setNow] = useState(new Date())
  const { savedIds, toggleSaved } = useContext(SavedContext)

  // Load items "as if from a server": wait 1 second, then show them.
  useEffect(() => {
    const timer = setTimeout(() => {
      setItems(donations.slice(0, 3))
      setLoading(false)
    }, 1000)

    return () => clearTimeout(timer)
  }, [])

  // Live clock. The cleanup stops the timer when we leave this page.
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div>
      <section className="text-center py-5">
        <h1 className="display-5 fw-bold">Share food. Reduce waste.</h1>
        <p className="lead text-muted">
          ShareBite connects donors, receivers and volunteers in your city.
        </p>
        <p className="fw-semibold text-success mb-0">Local time: {now.toLocaleTimeString()}</p>
      </section>

      <h2 className="h4 mb-3">Latest donations</h2>

      {loading ? (
        <p className="text-muted">Loading...</p>
      ) : (
        <div className="row g-4">
          {items.map((item) => (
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

export default Home