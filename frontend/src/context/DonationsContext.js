import { createContext } from 'react'

export const DonationsContext = createContext({
  donations: [],
  loading: true,
  error: '',
  reload: () => {},
  setDonations: () => {},
})
