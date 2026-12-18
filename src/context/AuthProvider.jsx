import { useCallback, useMemo } from 'react'
import { AuthContext } from './AuthContext'
import useLocalStorage from '../hooks/useLocalStorage'

function AuthProvider({ children }) {
  const [user, setUser] = useLocalStorage('sharebite-user', null)

  const login = useCallback((nextUser) => {
    setUser(nextUser)
  }, [setUser])

  const logout = useCallback(() => {
    setUser(null)
  }, [setUser])

  const value = useMemo(() => ({ user, login, logout }), [user, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
