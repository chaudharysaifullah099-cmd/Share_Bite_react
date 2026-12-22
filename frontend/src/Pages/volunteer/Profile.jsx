import { useContext, useEffect, useState } from 'react'
import PageHeader from '../../components/PageHeader'
import { AuthContext } from '../../context/AuthContext'
import { apiRequest } from '../../api/client'

function Profile() {
  const { token } = useContext(AuthContext)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    apiRequest('/auth/me', { token })
      .then((data) => setProfile(data.user))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [token])

  return (
    <div>
      <PageHeader title="Profile" description="Manage your volunteer details and availability." />
      <div className="form-shell p-4 p-md-5" style={{ maxWidth: 760 }}>
        {loading ? <p className="text-muted">Loading profile...</p> : null}
        {error ? <div className="alert alert-danger">{error}</div> : null}
        {profile ? <form>
          <p className="small-note">Profile updates are not available because the backend has no update profile endpoint.</p>
          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label htmlFor="name" className="form-label">Full name</label>
              <input id="name" name="name" className="form-control" value={profile.name} readOnly />
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="phone" className="form-label">Phone</label>
              <input id="phone" name="phone" className="form-control" value={profile.phone || ''} readOnly />
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="area" className="form-label">Area</label>
              <input id="area" name="area" className="form-control" value={profile.area || ''} readOnly />
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="profile-status" className="form-label">Account status</label>
              <input id="profile-status" className="form-control" value={profile.status} readOnly />
            </div>
          </div>
        </form> : null}
      </div>
    </div>
  )
}

export default Profile
