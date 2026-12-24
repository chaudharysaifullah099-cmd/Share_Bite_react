import { useCallback, useEffect, useMemo } from 'react'
import { AuthContext } from './AuthContext'
import useLocalStorage from '../hooks/useLocalStorage'
import { apiRequest } from '../api/client'

function AuthProvider({ children }) {
  // The session keeps the JWT token and the user together: { token, user }
  const [session, setSession] = useLocalStorage('sharebite-session', null)

  const user = session ? session.user : null
  const token = session ? session.token : null

  // Real login: asks the backend, then saves the token and the user.
  const login = useCallback(async (email, password, role) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password, role },
    })
    setSession({ token: data.token, user: data.user })
    return data.user
  }, [setSession])

  // Real register: creates the account (the user must log in afterwards).
  const register = useCallback(async (details) => {
    return apiRequest('/auth/register', { method: 'POST', body: details })
  }, [])

  const logout = useCallback(() => {
    setSession(null)
  }, [setSession])

  const updateUser = useCallback((nextUser) => {
    setSession((prev) => (prev ? { ...prev, user: nextUser } : prev))
  }, [setSession])

  const setToken = useCallback((nextToken) => {
    setSession((prev) => (prev ? { ...prev, token: nextToken } : prev))
  }, [setSession])

  useEffect(() => {
    let handled = false
    const handleUnauthorized = () => {
      if (handled) return
      handled = true
      setSession(null)
      if (window.location.pathname !== '/login') {
        window.location.assign('/login')
      }
    }
    window.addEventListener('sharebite:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('sharebite:unauthorized', handleUnauthorized)
  }, [setSession])

  const value = useMemo(
    () => ({ user, token, login, register, logout, updateUser, setToken }),
    [user, token, login, register, logout, updateUser, setToken]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider