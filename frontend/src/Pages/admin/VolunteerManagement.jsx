import { useContext, useEffect, useState } from 'react'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { AuthContext } from '../../context/AuthContext'
import { getAdminUsers, updateAdminUser } from '../../api/adminApi'

function VolunteerManagement() {
  const { token } = useContext(AuthContext)
  const [volunteers, setVolunteers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const load = async () => {
    setLoading(true); setError('')
    try { setVolunteers(await getAdminUsers(token, { role: 'volunteer' })) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])
  const update = async (id, status) => {
    setBusy(id); setError('')
    try {
      const updated = await updateAdminUser(id, status, token)
      setVolunteers((prev) => prev.map((v) => v._id === id ? { ...v, status: updated.status } : v))
    } catch (err) { setError(err.message) } finally { setBusy('') }
  }

  return (
    <div>
      <PageHeader title="Volunteer management" description="Approve, review, and manage volunteers." />
      {loading ? <p className="text-muted">Loading volunteers...</p> : null}
      {error ? <div className="alert alert-danger d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={load}>Try again</button></div> : null}
      <div className="table-card">
        <div className="table-responsive">
          <table className="table table-clean mb-0">
            <thead>
              <tr>
                <th>Name</th>
                <th>Area</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {volunteers.map((v) => (
                <tr key={v._id}>
                  <td className="fw-semibold">{v.name}</td>
                  <td>{v.area}</td>
                  <td>{v.phone}</td>
                  <td><StatusBadge status={v.status} /></td>
                  <td>
                    <div className="d-flex gap-2 flex-wrap">
                      {v.status === 'pending' ? (
                        <button type="button" className="btn btn-brand btn-sm" onClick={() => update(v._id, 'verified')} disabled={busy === v._id}>Approve</button>
                      ) : null}
                      {v.status !== 'blocked' ? (
                        <button type="button" className="btn btn-danger-soft btn-sm" onClick={() => update(v._id, 'blocked')} disabled={busy === v._id}>Suspend</button>
                      ) : (
                        <button type="button" className="btn btn-soft btn-sm" onClick={() => update(v._id, 'verified')} disabled={busy === v._id}>Reactivate</button>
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
