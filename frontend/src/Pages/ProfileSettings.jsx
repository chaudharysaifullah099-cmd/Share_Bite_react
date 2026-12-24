import { useContext, useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import { AuthContext } from '../context/AuthContext'
import { apiRequest } from '../api/client'

const roleLabels = {
  donor: 'Donor',
  receiver: 'Receiver',
  volunteer: 'Volunteer',
  admin: 'Admin',
}

function ProfileSettings({ role }) {
  const { user, token, updateUser, setToken } = useContext(AuthContext)
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    area: user?.area || '',
  })
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [profileError, setProfileError] = useState('')
  const [profileSuccess, setProfileSuccess] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  useEffect(() => {
    setForm({
      name: user?.name || '',
      phone: user?.phone || '',
      area: user?.area || '',
    })
  }, [user?.name, user?.phone, user?.area])

  const onChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const onPasswordChange = (e) => {
    const { name, value } = e.target
    setPasswordForm((prev) => ({ ...prev, [name]: value }))
  }

  const saveProfile = async (e) => {
    e.preventDefault()
    setProfileError('')
    setProfileSuccess('')

    const name = form.name.trim()
    const phone = form.phone.trim()
    const area = form.area.trim()

    if (name.length < 2 || name.length > 60) {
      setProfileError('Name must be between 2 and 60 characters.')
      return
    }
    if (phone && (!/^[\d\s+-]+$/.test(phone) || phone.length > 20)) {
      setProfileError('Phone can contain only digits, spaces, + and - (max 20 characters).')
      return
    }
    if (area.length > 60) {
      setProfileError('Area must be 60 characters or less.')
      return
    }

    setSavingProfile(true)
    try {
      const data = await apiRequest('/auth/profile', {
        method: 'PUT',
        token,
        body: { name, phone, area },
      })
      if (data?.user) updateUser(data.user)
      setProfileSuccess('Profile updated successfully.')
    } catch (err) {
      setProfileError(err.message || 'Could not update profile.')
    } finally {
      setSavingProfile(false)
    }
  }

  const changePassword = async (e) => {
    e.preventDefault()
    setPasswordError('')
    setPasswordSuccess('')

    if (!passwordForm.currentPassword) {
      setPasswordError('Current password is required.')
      return
    }
    if (passwordForm.newPassword.length < 8 || !/[A-Za-z]/.test(passwordForm.newPassword) || !/\d/.test(passwordForm.newPassword)) {
      setPasswordError('New password must be at least 8 characters and include a letter and a number.')
      return
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New passwords do not match.')
      return
    }

    setSavingPassword(true)
    try {
      const data = await apiRequest('/auth/password', {
        method: 'PUT',
        token,
        body: {
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        },
      })
      if (data?.token) setToken(data.token)
      setPasswordSuccess(data?.message || 'Password updated successfully.')
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      setPasswordError(err.message || 'Could not update password.')
    } finally {
      setSavingPassword(false)
    }
  }

  const rolesText = (user?.roles || []).map((entry) => `${roleLabels[entry.role] || entry.role} (${entry.status})`).join(', ')

  return (
    <div>
      <PageHeader title="Profile settings" description={`Manage your ${(roleLabels[role] || 'account').toLowerCase()} account details.`} />

      <div className="form-shell p-4 p-md-5 mb-4" style={{ maxWidth: 760 }}>
        <h2 className="h5 mb-3" style={{ color: '#183a2a', fontWeight: 700 }}>Account details</h2>
        {profileError ? <div className="alert alert-danger" role="alert">{profileError}</div> : null}
        {profileSuccess ? <div className="inline-alert-success mb-3" role="status">{profileSuccess}</div> : null}

        <form onSubmit={saveProfile} noValidate>
          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label htmlFor="name" className="form-label">Full name / display name</label>
              <input id="name" name="name" className="form-control" value={form.name} onChange={onChange} />
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="email" className="form-label">Email</label>
              <input id="email" name="email" type="email" className="form-control" value={user?.email || ''} readOnly disabled />
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="phone" className="form-label">Phone</label>
              <input id="phone" name="phone" className="form-control" value={form.phone} onChange={onChange} placeholder="e.g. +92 300 1234567" />
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="area" className="form-label">Area</label>
              <input id="area" name="area" className="form-control" value={form.area} onChange={onChange} placeholder="e.g. Gulshan-e-Iqbal" />
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="role" className="form-label">Active role</label>
              <input id="role" name="role" className="form-control" value={roleLabels[user?.role] || user?.role || ''} readOnly disabled />
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="profile-status" className="form-label">Account status</label>
              <input id="profile-status" className="form-control" value={user?.status || ''} readOnly disabled />
            </div>
            <div className="col-12">
              <label htmlFor="roles" className="form-label">Roles</label>
              <input id="roles" className="form-control" value={rolesText} readOnly disabled />
            </div>
          </div>
          <button type="submit" className="btn btn-brand mt-4" disabled={savingProfile}>
            {savingProfile ? 'Saving...' : 'Save changes'}
          </button>
        </form>
      </div>

      <div className="form-shell p-4 p-md-5" style={{ maxWidth: 760 }}>
        <h2 className="h5 mb-3" style={{ color: '#183a2a', fontWeight: 700 }}>Change password</h2>
        <p className="text-muted small mb-3">Use at least 8 characters, including a letter and a number.</p>
        {passwordError ? <div className="alert alert-danger" role="alert">{passwordError}</div> : null}
        {passwordSuccess ? <div className="inline-alert-success mb-3" role="status">{passwordSuccess}</div> : null}

        <form onSubmit={changePassword} noValidate>
          <div className="row g-3">
            <div className="col-12">
              <label htmlFor="currentPassword" className="form-label">Current password</label>
              <input
                id="currentPassword"
                name="currentPassword"
                type="password"
                className="form-control"
                value={passwordForm.currentPassword}
                onChange={onPasswordChange}
                autoComplete="current-password"
              />
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="newPassword" className="form-label">New password</label>
              <input
                id="newPassword"
                name="newPassword"
                type="password"
                className="form-control"
                value={passwordForm.newPassword}
                onChange={onPasswordChange}
                autoComplete="new-password"
              />
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="confirmPassword" className="form-label">Confirm new password</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                className="form-control"
                value={passwordForm.confirmPassword}
                onChange={onPasswordChange}
                autoComplete="new-password"
              />
            </div>
          </div>
          <button type="submit" className="btn btn-brand mt-4" disabled={savingPassword}>
            {savingPassword ? 'Updating...' : 'Update password'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default ProfileSettings
