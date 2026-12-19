import { useState } from 'react'
import useLocalStorage from '../../hooks/useLocalStorage'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { receiverVerifications } from '../../Data/data'

function ReceiverVerification() {
  const [items, setItems] = useLocalStorage('sharebite-admin-receiver-verif', receiverVerifications)

  const update = (id, status) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)))
  }

  return (
    <div>
      <PageHeader title="Receiver verification" description="Review and approve receiver organizations." />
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
                <tr key={item.id}>
                  <td className="fw-semibold">{item.name}</td>
                  <td>{item.area}</td>
                  <td>{item.phone}</td>
                  <td>{item.submitted}</td>
                  <td><StatusBadge status={item.status} /></td>
                  <td>
                    <div className="d-flex gap-2 flex-wrap">
                      <button type="button" className="btn btn-brand btn-sm" onClick={() => update(item.id, 'Approved')} disabled={item.status === 'Approved'}>Approve</button>
                      <button type="button" className="btn btn-danger-soft btn-sm" onClick={() => update(item.id, 'Rejected')} disabled={item.status === 'Rejected'}>Reject</button>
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
