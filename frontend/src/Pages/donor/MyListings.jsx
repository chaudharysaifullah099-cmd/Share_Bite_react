import { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../../context/AuthContext'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import EmptyState from '../../components/EmptyState'
import Icon from '../../components/Icon'
import { getMyDonations, updateDonation, deleteDonation } from '../../api/donationsApi'
import { DonationsContext } from '../../context/DonationsContext'

function MyListings() {
  const { token } = useContext(AuthContext)
  const { reload } = useContext(DonationsContext)
  const [mine, setMine] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [serverError, setServerError] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editValue, setEditValue] = useState('')
  const load = async () => {
    setLoading(true); setError('')
    try { setMine(await getMyDonations(token)) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const startEdit = (item) => {
    setEditingId(item._id)
    setEditValue(item.title)
  }

  const saveEdit = async (id) => {
    if (!editValue.trim()) return
    setServerError('')
    try {
      const updated = await updateDonation(id, { title: editValue.trim() }, token)
      setMine((prev) => prev.map((item) => item._id === id ? updated : item))
      setEditingId(null)
      reload()
    } catch (err) { setServerError(err.message) }
  }
  const remove = async (id) => {
    if (!window.confirm('Delete this donation?')) return
    setServerError('')
    try { await deleteDonation(id, token); setMine((prev) => prev.filter((item) => item._id !== id)); reload() }
    catch (err) { setServerError(err.message) }
  }

  return (
    <div>
      <PageHeader title="My listings" description="Manage the food listings you have shared." />
      {loading ? <p className="text-muted">Loading listings...</p> : null}
      {error ? <div className="alert alert-danger d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={load}>Try again</button></div> : null}
      {serverError ? <div className="alert alert-danger">{serverError}</div> : null}
      {!loading && !error && mine.length === 0 ? (
        <EmptyState icon="box" title="No listings yet" message="Add your first donation to see it here." />
      ) : (
        <div className="table-card">
          <div className="table-card-header">
            <div>
              <h3>Your food listings</h3>
              <p>{mine.length} total listing{mine.length === 1 ? '' : 's'}</p>
            </div>
          </div>
          <div className="table-responsive">
            <table className="table table-clean mb-0">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Pickup</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {mine.map((item) => (
                  <tr key={item._id}>
                    <td className="fw-semibold" style={{ minWidth: 220 }}>
                      {editingId === item._id ? (
                        <div className="d-flex gap-2">
                          <input className="form-control form-control-sm" value={editValue} onChange={(e) => setEditValue(e.target.value)} />
                          <button type="button" className="btn btn-brand btn-sm" onClick={() => saveEdit(item._id)}>Save</button>
                        </div>
                      ) : (
                        item.title
                      )}
                    </td>
                    <td>{item.category}</td>
                    <td>{item.quantity}</td>
                    <td>{item.pickup}</td>
                    <td><StatusBadge status={item.status || 'Active'} /></td>
                    <td>
                      <div className="d-flex gap-2 flex-wrap">
                        <button type="button" className="listing-action-btn" onClick={() => startEdit(item)} aria-label={`Edit ${item.title}`}>
                          <Icon name="edit" size={15} /> Edit
                        </button>
                        <button type="button" className="listing-action-btn danger" onClick={() => remove(item._id)} aria-label={`Delete ${item.title}`}>
                          <Icon name="trash" size={15} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default MyListings
