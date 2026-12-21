import { useState, useContext, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import Icon from '../components/Icon'

const roleOptions = [
  { value: 'donor', label: 'Donor' },
  { value: 'receiver', label: 'Receiver' },
  { value: 'volunteer', label: 'Volunteer' },
]

function Login() {
  const { login } = useContext(AuthContext)
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '', role: 'donor' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  // Always start with a clean form (prevents stale autofill/state).
  useEffect(() => {
    setForm({ email: '', password: '', role: 'donor' })
    setErrors({})
    setServerError('')
  }, [])

  const onChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    const next = {}
    if (!form.email.trim()) next.email = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email.'
    if (!form.password.trim()) next.password = 'Password is required.'
    else if (form.password.trim().length < 6) next.password = 'Password must be at least 6 characters.'
    if (!form.role) next.role = 'Please select a role.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setLoading(true)
    try {
      // The backend checks the password and sets the selected role for this account.
      const user = await login(form.email.trim(), form.password, form.role)
      navigate(`/${user.role}/overview`)
    } catch (error) {
      setServerError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="auth-wrap">
      <div className="container">
        <div className="auth-card">
          <div className="auth-icon"><Icon name="user" size={26} /></div>
          <h1 className="h3 text-center mb-2" style={{ color: '#183a2a', fontWeight: 800 }}>Welcome back</h1>
          <p className="text-center text-muted mb-4">Log in to manage your ShareBite account.</p>

          {location.state?.message ? (
            <div className="inline-alert-success mb-4" role="status">{location.state.message}</div>
          ) : null}

          {serverError ? (
            <div className="alert alert-danger" role="alert">{serverError}</div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate autoComplete="off">
            <div className="mb-4">
              <div className="form-label mb-2">Continue as</div>
              <div className="row g-2">
                {roleOptions.map((option) => (
                  <div key={option.value} className="col-4">
                    <label className={`role-select-card ${form.role === option.value ? 'selected' : ''}`}>
                      <input
                        type="radio"
                        name="role"
                        value={option.value}
                        checked={form.role === option.value}
                        onChange={onChange}
                      />
                      <div className="fw-bold" style={{ color: '#1f352b' }}>{option.label}</div>
                    </label>
                  </div>
                ))}
              </div>
              {errors.role ? <div className="input-error">{errors.role}</div> : null}
            </div>

            <div className="mb-3">
              <label htmlFor="login-email" className="form-label">Email address</label>
              <input id="login-email" name="email" type="email" className="form-control" placeholder="you@example.com" value={form.email} onChange={onChange} autoComplete="username" />
              {errors.email ? <div className="input-error">{errors.email}</div> : null}
            </div>

            <div className="mb-3">
              <label htmlFor="login-password" className="form-label">Password</label>
              <input id="login-password" name="password" type="password" className="form-control" placeholder="Enter your password" value={form.password} onChange={onChange} autoComplete="current-password" />
              {errors.password ? <div className="input-error">{errors.password}</div> : null}
            </div>

            <div className="d-flex justify-content-end mb-4">
              <Link to="/forgot-password" className="small fw-semibold">Forgot password?</Link>
            </div>

            <button type="submit" className="btn btn-brand w-100 justify-content-center" disabled={loading}>
              {loading ? 'Logging in...' : 'Log in'}
            </button>
          </form>

          <p className="text-center text-muted mt-4 mb-0">
            Don&apos;t have an account? <Link to="/register" className="fw-semibold">Sign up</Link>
          </p>
        </div>
      </div>
    </section>
  )
}

export default Login