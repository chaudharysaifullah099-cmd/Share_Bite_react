import { useContext, useEffect, useState } from 'react'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { AuthContext } from '../../context/AuthContext'
import { getAdminDonations } from '../../api/adminApi'
import { deleteDonation } from '../../api/donationsApi'

function FoodListings() {
  const { token } = useContext(AuthContext)
  const [donations, setDonations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = async () => {
    setLoading(true); setError('')
    try { setDonations(await getAdminDonations(token)) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])
  const remove = async (id) => {
    if (!window.confirm('Remove this listing?')) return
    setError('')
    try { await deleteDonation(id, token); setDonations((prev) => prev.filter((item) => item._id !== id)) }
    catch (err) { setError(err.message) }
  }

  return (
    <div>
      <PageHeader title="Food listings" description="Review and manage all food listings on the platform." />
      {loading ? <p className="text-muted">Loading listings...</p> : null}
      {error ? <div className="alert alert-danger d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={load}>Try again</button></div> : null}
      <div className="table-card">
        <div className="table-responsive">
          <table className="table table-clean mb-0">
            <thead>
              <tr>
                <th>Title</th>
                <th>Donor</th>
                <th>Category</th>
                <th>Area</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {donations.map((item) => (
                <tr key={item._id}>
                  <td className="fw-semibold">{item.title}</td>
                  <td>{item.donor?.name}</td>
                  <td>{item.category}</td>
                  <td>{item.place}</td>
                  <td><StatusBadge status={item.status || 'Active'} /></td>
                  <td>
                    <button type="button" className="listing-action-btn danger" onClick={() => remove(item._id)}>Remove</button>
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

export default FoodListings
