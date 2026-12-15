import { useNavigate } from 'react-router-dom'

function NotFound() {
  const navigate = useNavigate()

  return (
    <div className="text-center py-5">
      <h1 className="display-3 fw-bold">404</h1>
      <h2 className="h4">Page Not Found</h2>
      <p className="text-muted">The page you are looking for does not exist.</p>
      <button className="btn btn-success" onClick={() => navigate('/')}>
        Go to Home
      </button>
    </div>
  )
}

export default NotFound