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
    setLoading(true)
    setError('')
    try {
      setUsers(await getAdminUsers(token))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const rolesText = (u.roles || []).map((r) => `${r.role} ${r.status}`).join(' ')
      const matchSearch = `${u.name || ''} ${u.email || ''} ${u.area || ''} ${u.phone || ''} ${rolesText}`.toLowerCase().includes(search.toLowerCase())
      const matchRole = role === 'All' || (u.roles || []).some((r) => r.role === role)
      return matchSearch && matchRole
    })
  }, [users, search, role])

  const updateStatus = async (id, roleName, status) => {
    const key = `${id}:${roleName}:${status}`
    setBusy(key)
    setError('')
    try {
      const updated = await updateAdminUser(id, { role: roleName, status }, token)
      setUsers((prev) => prev.map((u) => (u._id === id ? { ...u, roles: updated.roles } : u)))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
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
            <input id="userSearch" className="form-control" placeholder="Search by name, email, area, or phone" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="col-12 col-md-5">
            <label htmlFor="roleFilter" className="form-label">Role</label>
            <select id="roleFilter" className="form-select" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="All">All roles</option>
              <option value="donor">Donor</option>
              <option value="receiver">Receiver</option>
              <option value="volunteer">Volunteer</option>
              <option value="admin">Admin</option>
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
                <th>Email</th>
                <th>Roles</th>
                <th>Area</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u._id}>
                  <td className="fw-semibold">{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <div className="d-flex gap-2 flex-wrap">
                      {(u.roles || []).length ? (u.roles || []).map((r) => (
                        <span key={`${u._id}-${r.role}`} className="d-inline-flex align-items-center gap-2">
                          <span className="status-badge status-active" style={{ textTransform: 'capitalize' }}>{r.role}</span>
                          <StatusBadge status={r.status} />
                        </span>
                      )) : <span className="text-muted">No roles yet</span>}
                    </div>
                  </td>
                  <td>{u.area || '-'}</td>
                  <td>
                    <div className="d-flex gap-2 flex-wrap">
                      {(u.roles || []).filter((r) => r.role !== 'admin').map((r) => (
                        <div key={`${u._id}-${r.role}-actions`} className="d-flex gap-1 flex-wrap align-items-center">
                          <span className="small text-muted me-1" style={{ textTransform: 'capitalize' }}>{r.role}:</span>
                          {r.status !== 'verified' ? (
                            <button type="button" className="listing-action-btn" onClick={() => updateStatus(u._id, r.role, 'verified')} disabled={busy === `${u._id}:${r.role}:verified`}>
                              Verify
                            </button>
                          ) : null}
                          {r.status !== 'blocked' ? (
                            <button type="button" className="listing-action-btn danger" onClick={() => updateStatus(u._id, r.role, 'blocked')} disabled={busy === `${u._id}:${r.role}:blocked`}>
                              Block
                            </button>
                          ) : (
                            <button type="button" className="listing-action-btn" onClick={() => updateStatus(u._id, r.role, 'verified')} disabled={busy === `${u._id}:${r.role}:verified`}>
                              Unblock
                            </button>
                          )}
                        </div>
                      ))}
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

export default UserManagement
