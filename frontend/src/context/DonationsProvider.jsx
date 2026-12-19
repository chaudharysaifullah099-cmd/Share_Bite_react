import { useCallback, useMemo } from 'react'
import { DonationsContext } from './DonationsContext'
import useLocalStorage from '../hooks/useLocalStorage'
import { donations as initialDonations } from '../Data/data'

function DonationsProvider({ children }) {
  const [donations, setDonations] = useLocalStorage('sharebite-donations', initialDonations)

  const addDonation = useCallback((donation) => {
    setDonations((prev) => [donation, ...prev])
  }, [setDonations])

  const updateDonation = useCallback((id, updates) => {
    setDonations((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)))
  }, [setDonations])

  const updateDonationStatus = useCallback((id, status) => {
    setDonations((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)))
  }, [setDonations])

  const deleteDonation = useCallback((id) => {
    setDonations((prev) => prev.filter((item) => item.id !== id))
  }, [setDonations])

  const value = useMemo(() => ({ donations, addDonation, updateDonation, updateDonationStatus, deleteDonation }), [donations, addDonation, updateDonation, updateDonationStatus, deleteDonation])

  return <DonationsContext.Provider value={value}>{children}</DonationsContext.Provider>
}

export default DonationsProvider
