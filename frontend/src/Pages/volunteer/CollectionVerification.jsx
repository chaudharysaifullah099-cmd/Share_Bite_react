import { useContext, useEffect, useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Icon from '../../components/Icon'
import { AuthContext } from '../../context/AuthContext'
import { getMyPickups, collectRequest } from '../../api/requestsApi'

function CollectionVerification() {
  const { token } = useContext(AuthContext)
  const [code, setCode] = useState('')
  const [pickups, setPickups] = useState([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    getMyPickups(token)
      .then((rows) => setPickups(rows.filter((row) => row.status === 'Approved')))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [token])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!code) {
      setError('Select an accepted pickup.')
      return
    }
    setError('')
    setBusy(true)
    try {
      await collectRequest(code, token)
      setSuccess('Collection verified and marked collected.')
      setPickups((prev) => prev.filter((row) => row._id !== code))
      setCode('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <PageHeader title="Collection verification" description="Confirm a pickup by entering the verification code from the donor." />
      <div className="form-shell p-4 p-md-5" style={{ maxWidth: 720 }}>
        {success ? (
          <div className="inline-alert-success mb-4" role="status">
            <strong>Verified!</strong> {success}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="code" className="form-label">Accepted pickup</label>
            <select id="code" className="form-select" value={code} onChange={(e) => setCode(e.target.value)} disabled={loading}>
              <option value="">Select a pickup</option>
              {pickups.map((pickup) => (
                <option key={pickup._id} value={pickup._id}>{pickup.donation?.title} - {pickup.donation?.place}</option>
              ))}
            </select>
            {error ? <div className="input-error">{error}</div> : null}
          </div>
          <button type="submit" className="btn btn-brand" disabled={busy || loading || pickups.length === 0}>
            <Icon name="badgeCheck" size={16} />
            {busy ? 'Confirming...' : 'Confirm collection'}
          </button>
        </form>

      </div>
    </div>
  )
}

export default CollectionVerification
