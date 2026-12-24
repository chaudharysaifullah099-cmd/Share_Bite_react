import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Icon from '../components/Icon'
import { apiRequest } from '../api/client'

function ResetPassword() {
  const { token } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({ password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  const onChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    const next = {}
    if (!form.password) {
      next.password = 'Password is required.'
    } else if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      next.password = 'Password must be at least 8 characters and include a letter and a number.'
    }
    if (!form.confirmPassword) {
      next.confirmPassword = 'Please confirm your password.'
    } else if (form.password !== form.confirmPassword) {
      next.confirmPassword = 'Passwords do not match.'
    }
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setLoading(true)
    try {
      const data = await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: { token, password: form.password },
      })
      navigate('/login', {
        replace: true,
        state: { message: data?.message || 'Password updated. Please log in.' },
      })
    } catch (err) {
      setServerError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="auth-wrap">
      <div className="container">
        <div className="auth-card">
          <div className="auth-icon"><Icon name="lock" size={26} /></div>
          <h1 className="h3 text-center mb-2" style={{ color: '#183a2a', fontWeight: 800 }}>Choose a new password</h1>
          <p className="text-center text-muted mb-4">Use at least 8 characters, including a letter and a number.</p>

          {serverError ? (
            <div className="alert alert-danger mb-4" role="alert">{serverError}</div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="reset-password" className="form-label">New password</label>
              <input
                id="reset-password"
                name="password"
                type="password"
                className="form-control"
                placeholder="Enter a new password"
                value={form.password}
                onChange={onChange}
                autoComplete="new-password"
              />
              {errors.password ? <div className="input-error">{errors.password}</div> : null}
            </div>

            <div className="mb-4">
              <label htmlFor="reset-confirm-password" className="form-label">Confirm new password</label>
              <input
                id="reset-confirm-password"
                name="confirmPassword"
                type="password"
                className="form-control"
                placeholder="Re-enter your new password"
                value={form.confirmPassword}
                onChange={onChange}
                autoComplete="new-password"
              />
              {errors.confirmPassword ? <div className="input-error">{errors.confirmPassword}</div> : null}
            </div>

            <button type="submit" className="btn btn-brand w-100 justify-content-center" disabled={loading}>
              {loading ? 'Updating...' : 'Update password'}
            </button>
          </form>

          <p className="text-center text-muted mt-4 mb-0">
            <Link to="/login" className="fw-semibold">Back to login</Link>
          </p>
        </div>
      </div>
    </section>
  )
}

export default ResetPassword
