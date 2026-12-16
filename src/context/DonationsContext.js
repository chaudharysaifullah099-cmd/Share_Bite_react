import { createContext } from 'react'

export const DonationsContext = createContext({
  donations: [],
  addDonation: () => {},
  updateDonation: () => {},
  updateDonationStatus: () => {},
  deleteDonation: () => {},
})
