import { useState, useContext } from 'react'
import PageHeader from '../../components/PageHeader'
import { AuthContext } from '../../context/AuthContext'
import useLocalStorage from '../../hooks/useLocalStorage'

function Profile() {
  const { user } = useContext(AuthContext)
  const [profile, setProfile] = useLocalStorage('sharebite-volunteer-profile', {
    name: user?.name || 'Ali Raza',
    phone: '+92 300 1112233',
    area: 'Clifton, Karachi',
    availability: 'Weekdays, 4-8 PM',
  })
  const [form, setForm] = useState(profile)
  const [saved, setSaved] = useState(false)

  const onChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setSaved(false)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.phone.trim() || !form.area.trim()) return
    setProfile(form)
    setSaved(true)
  }

  return (
    <div>
      <PageHeader title="Profile" description="Manage your volunteer details and availability." />
      <div className="form-shell p-4 p-md-5" style={{ maxWidth: 760 }}>
        {saved ? <div className="inline-alert-success mb-4">Profile saved successfully.</div> : null}
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label htmlFor="name" className="form-label">Full name</label>
              <input id="name" name="name" className="form-control" value={form.name} onChange={onChange} />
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
              <label htmlFor="availability" className="form-label">Availability</label>
              <select id="availability" name="availability" className="form-select" value={form.availability} onChange={onChange}>
                <option value="Weekdays, 4-8 PM">Weekdays, 4-8 PM</option>
                <option value="Weekends">Weekends</option>
                <option value="Daily, 2-6 PM">Daily, 2-6 PM</option>
                <option value="Mon/Wed/Fri">Mon/Wed/Fri</option>
                <option value="Evenings">Evenings</option>
              </select>
            </div>
          </div>
          <button type="submit" className="btn btn-brand mt-4">Save profile</button>
        </form>
      </div>
    </div>
  )
}

export default Profile
