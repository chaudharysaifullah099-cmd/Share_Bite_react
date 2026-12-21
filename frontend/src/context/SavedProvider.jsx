import { useCallback } from 'react'
import { SavedContext } from './SavedContext'
import useLocalStorage from '../hooks/useLocalStorage'
function SavedProvider({ children }) {
  // Only the ids of saved donations are stored (kept in localStorage).
  const [storedIds, setSavedIds] = useLocalStorage('sharebite-saved', [])
  const savedIds = Array.isArray(storedIds)
    ? storedIds.filter((id) => typeof id === 'string')
    : []

  // Adds the id if it is not saved, removes it if it is already saved.
  const toggleSaved = useCallback(
    (id) => {
      setSavedIds((prev) =>
        prev.includes(id) ? prev.filter((savedId) => savedId !== id) : [...prev, id]
      )
    },
    [setSavedIds]
  )

  return (
    <SavedContext.Provider value={{ savedIds, toggleSaved }}>
      {children}
    </SavedContext.Provider>
  )
}

export default SavedProvider