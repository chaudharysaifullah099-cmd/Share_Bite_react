import { useCallback, useEffect, useMemo, useState } from 'react'
import { DonationsContext } from './DonationsContext'
import { getDonations } from '../api/donationsApi'

function DonationsProvider({ children }) {
  const [donations, setDonations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDonations = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setDonations(await getDonations())
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    getDonations()
      .then((data) => { if (active) setDonations(data) })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const value = useMemo(
    () => ({ donations, loading, error, reload: loadDonations, setDonations }),
    [donations, loading, error, loadDonations]
  )

  return <DonationsContext.Provider value={value}>{children}</DonationsContext.Provider>
}

export default DonationsProvider