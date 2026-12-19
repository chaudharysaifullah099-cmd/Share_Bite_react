import { useCallback, useMemo } from 'react'
import { RequestsContext } from './RequestsContext'
import useLocalStorage from '../hooks/useLocalStorage'

const initialRequests = [
  { id: 1, donationId: 2, food: 'Chicken biryani lunch boxes', donor: 'Dastarkhwan Kitchen', receiver: 'Umeed Welfare Center', receiverName: 'Umeed Welfare Center', pickup: 'Today, 8:00 PM', place: 'Gulshan-e-Iqbal', people: 18, note: 'Can pick up before 8:30 PM.', status: 'Approved', requestedAt: '2026-12-14' },
  { id: 2, donationId: 1, food: 'Fresh naan & bread baskets', donor: 'Al-Noor Bakery', receiver: 'Rizq Food Pantry', receiverName: 'Rizq Food Pantry', pickup: 'Today, 6:30 PM', place: 'Clifton', people: 24, note: 'Needed for evening distribution in Gulshan.', status: 'Pending', requestedAt: '2026-12-15' },
  { id: 3, donationId: 3, food: 'Fresh sabzi crates', donor: 'Subzi Mandi Fresh', receiver: 'Aasra Family Trust', receiverName: 'Aasra Family Trust', pickup: 'Tomorrow, 10:00 AM', place: 'Saddar', people: 30, note: 'For weekly community kitchen prep.', status: 'Pending', requestedAt: '2026-12-15' },
  { id: 4, donationId: 6, food: 'Morning bun & rusk selection', donor: 'Sunrise Bakers', receiver: 'Sahara Shelter Home', receiverName: 'Sahara Shelter Home', pickup: 'Today, 9:00 PM', place: 'DHA Phase 5', people: 15, note: 'For breakfast service tomorrow.', status: 'Declined', requestedAt: '2026-12-13' },
]

function RequestsProvider({ children }) {
  const [requests, setRequests] = useLocalStorage('sharebite-requests', initialRequests)

  const addRequest = useCallback((request) => {
    setRequests((prev) => {
      const exists = prev.some((r) => r.donationId === request.donationId && r.receiverName === request.receiverName && r.status !== 'Cancelled' && r.status !== 'Declined')
      if (exists) return prev
      return [{ ...request, id: request.id || Date.now() }, ...prev]
    })
  }, [setRequests])

  const updateRequestStatus = useCallback((id, status) => {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)))
  }, [setRequests])

  const cancelRequest = useCallback((id) => {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'Cancelled' } : r)))
  }, [setRequests])

  const value = useMemo(() => ({ requests, addRequest, updateRequestStatus, cancelRequest }), [requests, addRequest, updateRequestStatus, cancelRequest])

  return <RequestsContext.Provider value={value}>{children}</RequestsContext.Provider>
}

export default RequestsProvider
