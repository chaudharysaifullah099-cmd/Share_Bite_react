import { useContext, useEffect, useMemo, useState } from 'react'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { AuthContext } from '../../context/AuthContext'
import { getAdminUsers, updateAdminUser } from '../../api/adminApi'

function UserManagement() {
  const { token } = useContext(AuthContext)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('All')
  const load = async () => {
    setLoading(true); setError('')
    try { setUsers(await getAdminUsers(token)) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchSearch = `${u.name} ${u.area} ${u.phone}`.toLowerCase().includes(search.toLowerCase())
      const matchRole = role === 'All' || u.role === role
      return matchSearch && matchRole
    })
  }, [users, search, role])

  const updateStatus = async (id, status) => {
    setBusy(id); setError('')
    try {
      const updated = await updateAdminUser(id, status, token)
      setUsers((prev) => prev.map((u) => u._id === id ? { ...u, status: updated.status } : u))
    } catch (err) { setError(err.message) } finally { setBusy('') }
  }

  return (
    <div>
      <PageHeader title="User management" description="Search, filter, and manage platform users." />
      {loading ? <p className="text-muted">Loading users...</p> : null}
      {error ? <div className="alert alert-danger d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={load}>Try again</button></div> : null}

      <div className="filter-bar mb-4">
        <div className="row g-3">
          <div className="col-12 col-md-7">
            <label htmlFor="userSearch" className="form-label">Search users</label>
            <input id="userSearch" className="form-control" placeholder="Search by name, area, or phone" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="col-12 col-md-5">
            <label htmlFor="roleFilter" className="form-label">Role</label>
            <select id="roleFilter" className="form-select" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="All">All roles</option>
              <option value="donor">Donor</option>
              <option value="receiver">Receiver</option>
              <option value="volunteer">Volunteer</option>
            </select>
          </div>
        </div>
      </div>

      <div className="table-card">
        <div className="table-responsive">
          <table className="table table-clean mb-0">
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Area</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u._id}>
                  <td className="fw-semibold">{u.name}</td>
                  <td>{u.role}</td>
                  <td>{u.area}</td>
                  <td>{u.phone}</td>
                  <td><StatusBadge status={u.status} /></td>
                  <td>
                    <button type="button" className={`listing-action-btn ${u.status === 'blocked' ? '' : 'danger'}`} onClick={() => updateStatus(u._id, u.status === 'blocked' ? 'verified' : 'blocked')} disabled={busy === u._id}>
                      {u.status === 'blocked' ? 'Unblock' : 'Block'}
                    </button>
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

export default UserManagement
