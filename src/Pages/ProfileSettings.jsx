import { useContext, useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import { AuthContext } from '../context/AuthContext'
import useLocalStorage from '../hooks/useLocalStorage'

const roleLabels = {
  donor: 'Donor',
  receiver: 'Receiver',
  volunteer: 'Volunteer',
  admin: 'Admin',
}

function ProfileSettings({ role }) {
  const { user, login } = useContext(AuthContext)
  const storageKey = `sharebite-profile-${role || user?.role || 'user'}`;
  const [profile, setProfile] = useLocalStorage(storageKey, {
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    area: user?.area || '',
    organization: '',
    availability: user?.availability || 'Weekdays',
  })
  const [form, setForm] = useState(profile)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setForm(profile)
  }, [profile])

  const onChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setSaved(false)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    const nextProfile = { ...form, name: form.name.trim() }
    setProfile(nextProfile)
    // keep auth display name in sync for the current session
    if (user && (role ? user.role === role : true)) {
      login({ ...user, name: nextProfile.name, email: nextProfile.email, phone: nextProfile.phone, area: nextProfile.area, availability: nextProfile.availability })
    }
    setSaved(true)
  }

  const label = roleLabels[role] || 'Account'

  return (
    <div>
      <PageHeader title="Profile settings" description={`Manage your ${ (roleLabels[role] || 'Account').toLowerCase() } account details.`} />
      <div className="form-shell p-4 p-md-5" style={{ maxWidth: 760 }}>
        {saved ? <div className="inline-alert-success mb-4" role="status">Profile saved successfully.</div> : null}
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label htmlFor="name" className="form-label">Full name / display name</label>
              <input id="name" name="name" className="form-control" value={form.name} onChange={onChange} placeholder="Your name" />
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="email" className="form-label">Email</label>
              <input id="email" name="email" type="email" className="form-control" value={form.email} onChange={onChange} placeholder="you@example.com" />
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="phone" className="form-label">Phone</label>
              <input id="phone" name="phone" className="form-control" value={form.phone} onChange={onChange} placeholder="+92 3XX XXXXXXX" />
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="area" className="form-label">Area</label>
              <input id="area" name="area" className="form-control" value={form.area} onChange={onChange} placeholder="e.g. Clifton, Karachi" />
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="organization" className="form-label">Organization (optional)</label>
              <input id="organization" name="organization" className="form-control" value={form.organization} onChange={onChange} placeholder="Organization or group" />
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="availability" className="form-label">Availability / preferred time</label>
              <select id="availability" name="availability" className="form-select" value={form.availability} onChange={onChange}>
                <option value="Weekdays">Weekdays</option>
                <option value="Weekends">Weekends</option>
                <option value="Evenings">Evenings</option>
                <option value="Daily, 2-6 PM">Daily, 2-6 PM</option>
                <option value="Mon/Wed/Fri">Mon/Wed/Fri</option>
              </select>
            </div>
          </div>
          <button type="submit" className="btn btn-brand mt-4">Save profile</button>
        </form>
      </div>
    </div>
  )
}

export default ProfileSettings
