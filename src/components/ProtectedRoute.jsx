import { useContext } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'

function ProtectedRoute({ allowedRole, children }) {
  const { user } = useContext(AuthContext)
  const location = useLocation()

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={`/${user.role}/overview`} replace />
  }

  return children
}

export default ProtectedRoute
