import { useState } from 'react'
import useLocalStorage from '../../hooks/useLocalStorage'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { volunteerList } from '../../Data/data'

function VolunteerManagement() {
  const [volunteers, setVolunteers] = useLocalStorage('sharebite-admin-volunteers', volunteerList)

  const update = (id, status) => {
    setVolunteers((prev) => prev.map((v) => (v.id === id ? { ...v, status } : v)))
  }

  return (
    <div>
      <PageHeader title="Volunteer management" description="Approve, review, and manage volunteers." />
      <div className="table-card">
        <div className="table-responsive">
          <table className="table table-clean mb-0">
            <thead>
              <tr>
                <th>Name</th>
                <th>Area</th>
                <th>Phone</th>
                <th>Availability</th>
                <th>Completed</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {volunteers.map((v) => (
                <tr key={v.id}>
                  <td className="fw-semibold">{v.name}</td>
                  <td>{v.area}</td>
                  <td>{v.phone}</td>
                  <td>{v.availability}</td>
                  <td>{v.completed}</td>
                  <td><StatusBadge status={v.status} /></td>
                  <td>
                    <div className="d-flex gap-2 flex-wrap">
                      {v.status === 'Pending' ? (
                        <button type="button" className="btn btn-brand btn-sm" onClick={() => update(v.id, 'Active')}>Approve</button>
                      ) : null}
                      {v.status !== 'Suspended' ? (
                        <button type="button" className="btn btn-danger-soft btn-sm" onClick={() => update(v.id, 'Suspended')}>Suspend</button>
                      ) : (
                        <button type="button" className="btn btn-soft btn-sm" onClick={() => update(v.id, 'Active')}>Reactivate</button>
                      )}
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

export default VolunteerManagement
