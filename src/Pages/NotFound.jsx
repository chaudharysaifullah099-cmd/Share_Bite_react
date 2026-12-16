import { useNavigate } from 'react-router-dom'

function NotFound() {
  const navigate = useNavigate()

  return (
    <section className="page-section">
      <div className="container">
        <div className="empty-state mx-auto" style={{ maxWidth: 560 }}>
          <p className="section-kicker mb-2">404</p>
          <h1 className="display-5 fw-bold" style={{ color: '#183a2a' }}>Page not found</h1>
          <p className="text-muted mb-4">The page you are looking for does not exist or may have moved.</p>
          <button className="btn btn-brand" onClick={() => navigate('/')}>
            Go to Home
          </button>
        </div>
      </div>
    </section>
  )
}

export default NotFound
