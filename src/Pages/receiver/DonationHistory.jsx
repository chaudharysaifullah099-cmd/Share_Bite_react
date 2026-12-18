import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { receiverHistory } from '../../Data/data'

function DonationHistory() {
  return (
    <div>
      <PageHeader title="Donation history" description="Food you have received through ShareBite." />
      <div className="table-card">
        <div className="table-responsive">
          <table className="table table-clean mb-0">
            <thead>
              <tr>
                <th>Food item</th>
                <th>Donor</th>
                <th>Date</th>
                <th>Quantity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {receiverHistory.map((row) => (
                <tr key={row.id}>
                  <td className="fw-semibold">{row.title}</td>
                  <td>{row.donor}</td>
                  <td>{row.date}</td>
                  <td>{row.quantity}</td>
                  <td><StatusBadge status={row.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default DonationHistory
