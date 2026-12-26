import { useCallback, useContext, useEffect } from 'react'
import { SavedContext } from './SavedContext'
import { AuthContext } from './AuthContext'
import useLocalStorage from '../hooks/useLocalStorage'

function SavedState({ storageKey, children }) {
  // When logged out (storageKey is null), keep an empty in-memory list and do not persist.
  const [storedIds, setSavedIds] = useLocalStorage(storageKey, [])
  const isLoggedIn = Boolean(storageKey)

  const savedIds = isLoggedIn && Array.isArray(storedIds)
    ? storedIds.filter((id) => typeof id === 'string')
    : []

  // Adds the id if it is not saved, removes it if it is already saved.
  const toggleSaved = useCallback(
    (id) => {
      if (!isLoggedIn) return
      setSavedIds((prev) => {
        const list = Array.isArray(prev) ? prev.filter((savedId) => typeof savedId === 'string') : []
        return list.includes(id) ? list.filter((savedId) => savedId !== id) : [...list, id]
      })
    },
    [isLoggedIn, setSavedIds]
  )

  return (
    <SavedContext.Provider value={{ savedIds, toggleSaved }}>
      {children}
    </SavedContext.Provider>
  )
}

function SavedProvider({ children }) {
  const { user } = useContext(AuthContext)
  // Each account gets its own saved list. No guest list.
  const storageKey = user?.id ? `sharebite-saved-${user.id}` : null

  // Remove the old shared key once so it never leaks into accounts.
  useEffect(() => {
    localStorage.removeItem('sharebite-saved')
  }, [])

  // key={storageKey} remounts SavedState when the user logs in/out or switches account,
  // so useLocalStorage re-reads the correct per-account list without a page reload.
  return (
    <SavedState key={storageKey ?? 'guest'} storageKey={storageKey}>
      {children}
    </SavedState>
  )
}

export default SavedProvider