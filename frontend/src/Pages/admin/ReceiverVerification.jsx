import { useContext, useEffect, useState } from 'react'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { AuthContext } from '../../context/AuthContext'
import { getAdminUsers, updateAdminUser } from '../../api/adminApi'

function ReceiverVerification() {
  const { token } = useContext(AuthContext)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      setItems(await getAdminUsers(token, { role: 'receiver', status: 'pending' }))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const update = async (id, status) => {
    setBusy(id)
    setError('')
    try {
      await updateAdminUser(id, { role: 'receiver', status }, token)
      setItems((prev) => prev.filter((item) => item._id !== id))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  const roleStatus = (item) => (item.roles || []).find((r) => r.role === 'receiver')?.status || 'pending'

  return (
    <div>
      <PageHeader title="Receiver verification" description="Review and approve receiver organizations." />
      {loading ? <p className="text-muted">Loading pending receivers...</p> : null}
      {error ? <div className="alert alert-danger d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={load}>Try again</button></div> : null}
      {!loading && !error && items.length === 0 ? <p className="text-muted">No pending receiver accounts.</p> : null}
      <div className="table-card">
        <div className="table-responsive">
          <table className="table table-clean mb-0">
            <thead>
              <tr>
                <th>Receiver</th>
                <th>Area</th>
                <th>Phone</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  <td className="fw-semibold">{item.name}</td>
                  <td>{item.area || '-'}</td>
                  <td>{item.phone || '-'}</td>
                  <td>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '-'}</td>
                  <td><StatusBadge status={roleStatus(item)} /></td>
                  <td>
                    <div className="d-flex gap-2 flex-wrap">
                      <button type="button" className="btn btn-brand btn-sm" onClick={() => update(item._id, 'verified')} disabled={busy === item._id}>Approve</button>
                      <button type="button" className="btn btn-danger-soft btn-sm" onClick={() => update(item._id, 'blocked')} disabled={busy === item._id}>Reject</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default ReceiverVerification
