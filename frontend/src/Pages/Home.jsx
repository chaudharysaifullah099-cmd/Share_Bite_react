import { useState, useEffect, useContext, useCallback } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import DonationCard from '../components/DonationCard'
import { SavedContext } from '../context/SavedContext'
import { DonationsContext } from '../context/DonationsContext'
import { AuthContext } from '../context/AuthContext'
import Icon from '../components/Icon'

function Home() {
  const [now, setNow] = useState(new Date())
  const { savedIds, toggleSaved } = useContext(SavedContext)
  const { donations, loading, error, reload } = useContext(DonationsContext)
  const { user } = useContext(AuthContext)
  const navigate = useNavigate()
  const location = useLocation()
  const items = donations.slice(0, 3)

  const handleToggleSave = useCallback((id) => {
    if (!user) {
      navigate('/login', { state: { from: location.pathname, message: 'Please log in to save donations.' } })
      return
    }
    toggleSaved(id)
  }, [user, navigate, location.pathname, toggleSaved])

  // Live clock. The cleanup stops the timer when we leave this page.
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div>
      <section className="hero-section">
        <div className="container">
          <div className="row align-items-center g-4 g-lg-5">
            <div className="col-12 col-lg-6">
              <span className="hero-eyebrow">
                <Icon name="leaf" size={16} />
                Karachi&apos;s food sharing community
              </span>
              <h1 className="hero-title">
                Share food. <span className="text-brand">Reduce waste.</span>
              </h1>
              <p className="hero-lead">
                ShareBite connects donors, receivers, and volunteers across Karachi so surplus food reaches people who need it, safely and on time.
              </p>
              <div className="d-flex flex-wrap gap-3 mb-4">
                <Link to="/list" className="btn btn-brand">Browse food</Link>
                <Link to="/register" className="btn btn-brand-outline">Become a donor</Link>
              </div>
              <div className="d-flex flex-wrap gap-3 align-items-center small text-muted">
                <span className="d-inline-flex align-items-center gap-2">
                  <Icon name="clock" size={16} />
                  Local time: <strong className="text-dark">{now.toLocaleTimeString()}</strong>
                </span>
                <span className="d-inline-flex align-items-center gap-2">
                  <Icon name="mapPin" size={16} />
                  Serving Clifton to North Nazimabad
                </span>
              </div>
            </div>

            <div className="col-12 col-lg-6">
              <div className="hero-image-wrap">
                <img src="/hero.jpg" alt="Volunteers sharing food in Karachi" className="hero-image" />
                <div className="hero-float-card">
                  <div className="d-flex align-items-center gap-3">
                    <div className="stat-icon mb-0" style={{ width: 46, height: 46 }}>
                      <Icon name="heart" size={20} />
                    </div>
                    <div>
                      <div className="fw-bold" style={{ color: '#183a2a' }}>{donations.length} active listings</div>
                      <div className="small text-muted">shared through ShareBite</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="text-center mb-4">
            <span className="section-kicker">How it works</span>
            <h2 className="section-heading">A simple way to make a real difference</h2>
            <p className="section-sub mx-auto">From listing extra food to safe pickup, ShareBite keeps the process clear for everyone involved.</p>
          </div>
          <div className="row g-4">
            <div className="col-12 col-md-4">
              <div className="step-card">
                <div className="step-num">1</div>
                <h3>Donors list food</h3>
                <p>Restaurants, bakeries, and households post surplus food with quantity, pickup time, and location in Karachi.</p>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="step-card">
                <div className="step-num">2</div>
                <h3>Receivers request</h3>
                <p>Community centers and families browse nearby listings and request food that fits their needs.</p>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="step-card">
                <div className="step-num">3</div>
                <h3>Volunteers deliver</h3>
                <p>Volunteers accept pickups, collect food safely, and confirm delivery to the right place.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-5">
        <div className="container">
          <div className="kpi-strip">
            <div className="row g-0">
              <div className="col-6 col-lg-3 kpi-item border-end">
                <div className="kpi-value">{donations.length}</div>
                <div className="kpi-label">Meals shared</div>
              </div>
              <div className="col-6 col-lg-3 kpi-item border-end">
                <div className="kpi-value">{new Set(donations.map((item) => item.donor?._id).filter(Boolean)).size}</div>
                <div className="kpi-label">Food saved</div>
              </div>
              <div className="col-6 col-lg-3 kpi-item border-end">
                <div className="kpi-value">{new Set(donations.map((item) => item.place)).size}</div>
                <div className="kpi-label">Areas represented</div>
              </div>
              <div className="col-6 col-lg-3 kpi-item">
                <div className="kpi-value">{donations.filter((item) => item.category === 'Produce').length}</div>
                <div className="kpi-label">Produce listings</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad pt-0">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
            <div>
              <span className="section-kicker">Latest donations</span>
              <h2 className="section-heading mb-0">Fresh food available near you</h2>
            </div>
            <Link to="/list" className="btn btn-brand-outline">View all listings</Link>
          </div>

          {loading ? (
            <p className="text-muted">Loading...</p>
          ) : error ? (
            <div className="alert alert-danger d-flex align-items-center justify-content-between">
              <span>{error}</span>
              <button type="button" className="btn btn-brand-outline btn-sm" onClick={reload}>Try again</button>
            </div>
          ) : items.length === 0 ? (
            <p className="text-muted">No active donations available.</p>
          ) : (
            <div className="row g-4">
              {items.map((item) => (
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

      <section className="section-pad bg-soft-green">
        <div className="container">
          <div className="text-center mb-4">
            <span className="section-kicker">Built for every role</span>
            <h2 className="section-heading">One platform, three ways to help</h2>
            <p className="section-sub mx-auto">Whether you have food to share, need support, or can help with pickup, ShareBite gives you a clear place to start.</p>
          </div>
          <div className="row g-4">
            <div className="col-12 col-md-4">
              <div className="role-card">
                <div className="role-icon"><Icon name="box" size={24} /></div>
                <h3>Donor</h3>
                <p>List surplus food from your bakery, kitchen, or home and track every donation from listing to collection.</p>
                <Link to="/register?role=donor" className="btn btn-soft">Start as donor</Link>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="role-card">
                <div className="role-icon"><Icon name="heart" size={24} /></div>
                <h3>Receiver</h3>
                <p>Find nearby food, send requests, and coordinate pickups for your family or community center.</p>
                <Link to="/register?role=receiver" className="btn btn-soft">Start as receiver</Link>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="role-card">
                <div className="role-icon"><Icon name="truck" size={24} /></div>
                <h3>Volunteer</h3>
                <p>Accept assignments, collect food safely, and deliver it where it matters across Karachi neighborhoods.</p>
                <Link to="/register?role=volunteer" className="btn btn-soft">Join as volunteer</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="cta-band">
            <div className="row align-items-center g-4">
              <div className="col-12 col-lg-8">
                <h2>Ready to turn extra food into real help?</h2>
                <p>Join ShareBite today and be part of a Karachi community that shares responsibly, wastes less, and supports neighbors.</p>
                <div className="d-flex flex-wrap gap-3">
                  <Link to="/register" className="btn btn-white">Create an account</Link>
                  <Link to="/how-it-works" className="btn btn-white-outline">See how it works</Link>
                </div>
              </div>
              <div className="col-12 col-lg-4">
                <div className="soft-panel" style={{ background: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.2)' }}>
                  <div className="fw-bold mb-2">Today in Karachi</div>
                  <div className="small" style={{ color: 'rgba(255,255,255,0.86)' }}>
                    Fresh listings are active in Clifton, Gulshan-e-Iqbal, Saddar, PECHS, and DHA Phase 5.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
