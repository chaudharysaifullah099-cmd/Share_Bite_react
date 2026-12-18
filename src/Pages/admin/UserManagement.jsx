import { useMemo, useState } from 'react'
import useLocalStorage from '../../hooks/useLocalStorage'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import { usersList } from '../../Data/data'

function UserManagement() {
  const [users, setUsers] = useLocalStorage('sharebite-admin-users', usersList)
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('All')

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchSearch = `${u.name} ${u.area} ${u.phone}`.toLowerCase().includes(search.toLowerCase())
      const matchRole = role === 'All' || u.role === role
      return matchSearch && matchRole
    })
  }, [users, search, role])

  const toggleBlock = (id) => {
    setUsers((prev) => prev.map((u) => {
      if (u.id !== id) return u
      return { ...u, status: u.status === 'Blocked' ? 'Active' : 'Blocked' }
    }))
  }

  return (
    <div>
      <PageHeader title="User management" description="Search, filter, and manage platform users." />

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
              <option value="Donor">Donor</option>
              <option value="Receiver">Receiver</option>
              <option value="Volunteer">Volunteer</option>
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
                <tr key={u.id}>
                  <td className="fw-semibold">{u.name}</td>
                  <td>{u.role}</td>
                  <td>{u.area}</td>
                  <td>{u.phone}</td>
                  <td><StatusBadge status={u.status} /></td>
                  <td>
                    <button type="button" className={`listing-action-btn ${u.status === 'Blocked' ? '' : 'danger'}`} onClick={() => toggleBlock(u.id)}>
                      {u.status === 'Blocked' ? 'Unblock' : 'Block'}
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
