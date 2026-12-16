import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { SavedContext } from '../../context/SavedContext'
import { DonationsContext } from '../../context/DonationsContext'
import PageHeader from '../../components/PageHeader'
import EmptyState from '../../components/EmptyState'
import Icon from '../../components/Icon'
import StatusBadge from '../../components/StatusBadge'

function SavedListings() {
  const { savedIds, toggleSaved } = useContext(SavedContext)
  const { donations } = useContext(DonationsContext)
  const savedItems = donations.filter((item) => savedIds.includes(item.id))

  return (
    <div>
      <PageHeader title="Saved listings" description="Listings you saved for later. This is the same saved list as the public Saved page." />
      {savedItems.length === 0 ? (
        <EmptyState
          icon="bookmark"
          title="No saved listings"
          message="Save food listings while browsing to keep them here."
          action={<Link to="/list" className="btn btn-brand">Browse food</Link>}
        />
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="table table-clean mb-0">
              <thead>
                <tr>
                  <th>Food item</th>
                  <th>Donor</th>
                  <th>Pickup</th>
                  <th>Area</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {savedItems.map((item) => (
                  <tr key={item.id}>
                    <td className="fw-semibold">{item.title}</td>
                    <td>{item.donor}</td>
                    <td>{item.pickup}</td>
                    <td>{item.place}</td>
                    <td><StatusBadge status={item.status || 'Active'} /></td>
                    <td>
                      <div className="d-flex gap-2 flex-wrap">
                        <Link to={`/details/${item.id}`} className="listing-action-btn">View</Link>
                        <button type="button" className="listing-action-btn danger" onClick={() => toggleSaved(item.id)}>
                          <Icon name="x" size={14} /> Remove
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

export default SavedListings
