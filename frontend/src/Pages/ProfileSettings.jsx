import { useContext } from 'react'
import PageHeader from '../components/PageHeader'
import { AuthContext } from '../context/AuthContext'

const roleLabels = {
  donor: 'Donor',
  receiver: 'Receiver',
  volunteer: 'Volunteer',
  admin: 'Admin',
}

function ProfileSettings({ role }) {
  const { user } = useContext(AuthContext)

  return (
    <div>
      <PageHeader title="Profile settings" description={`Manage your ${ (roleLabels[role] || 'Account').toLowerCase() } account details.`} />
      <div className="form-shell p-4 p-md-5" style={{ maxWidth: 760 }}>
        <p className="small-note">Profile updates are not available because the backend has no update profile endpoint.</p>
        <form>
          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label htmlFor="name" className="form-label">Full name / display name</label>
              <input id="name" name="name" className="form-control" value={user?.name || ''} readOnly />
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="email" className="form-label">Email</label>
              <input id="email" name="email" type="email" className="form-control" value={user?.email || ''} readOnly />
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="phone" className="form-label">Phone</label>
              <input id="phone" name="phone" className="form-control" value={user?.phone || ''} readOnly />
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="area" className="form-label">Area</label>
              <input id="area" name="area" className="form-control" value={user?.area || ''} readOnly />
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="organization" className="form-label">Organization (optional)</label>
              <input id="organization" name="organization" className="form-control" value="" readOnly />
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="availability" className="form-label">Availability / preferred time</label>
              <input id="status" className="form-control" value={user?.status || ''} readOnly />
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ProfileSettings
