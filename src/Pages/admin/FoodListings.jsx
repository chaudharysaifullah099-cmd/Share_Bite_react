import { useContext } from 'react'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { DonationsContext } from '../../context/DonationsContext'

function FoodListings() {
  const { donations, deleteDonation } = useContext(DonationsContext)

  return (
    <div>
      <PageHeader title="Food listings" description="Review and manage all food listings on the platform." />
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
                <tr key={item.id}>
                  <td className="fw-semibold">{item.title}</td>
                  <td>{item.donor}</td>
                  <td>{item.category}</td>
                  <td>{item.place}</td>
                  <td><StatusBadge status={item.status || 'Active'} /></td>
                  <td>
                    <button type="button" className="listing-action-btn danger" onClick={() => deleteDonation(item.id)}>Remove</button>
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
