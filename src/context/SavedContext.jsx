import { createContext } from 'react'

// Holds which donation ids are saved. Filled in by SavedProvider.
// `toggleSaved(id)` adds or removes the id. Named export: { SavedContext }.
export const SavedContext = createContext({
  savedIds: [],
  toggleSaved: () => {},
})
