import { useContext, useState } from 'react'
import { DonationsContext } from '../../context/DonationsContext'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import EmptyState from '../../components/EmptyState'
import Icon from '../../components/Icon'

function MyListings() {
  const { donations, deleteDonation, updateDonation } = useContext(DonationsContext)
  const [editingId, setEditingId] = useState(null)
  const [editValue, setEditValue] = useState('')

  const mine = donations.filter((d) => d.donor === 'Al-Noor Bakery')

  const startEdit = (item) => {
    setEditingId(item.id)
    setEditValue(item.title)
  }

  const saveEdit = (id) => {
    if (!editValue.trim()) return
    updateDonation(id, { title: editValue.trim() })
    setEditingId(null)
  }

  return (
    <div>
      <PageHeader title="My listings" description="Manage the food listings you have shared." />
      {mine.length === 0 ? (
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
                  <tr key={item.id}>
                    <td className="fw-semibold" style={{ minWidth: 220 }}>
                      {editingId === item.id ? (
                        <div className="d-flex gap-2">
                          <input className="form-control form-control-sm" value={editValue} onChange={(e) => setEditValue(e.target.value)} />
                          <button type="button" className="btn btn-brand btn-sm" onClick={() => saveEdit(item.id)}>Save</button>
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
                        <button type="button" className="listing-action-btn danger" onClick={() => deleteDonation(item.id)} aria-label={`Delete ${item.title}`}>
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
