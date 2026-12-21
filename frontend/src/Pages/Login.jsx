import { useState, useContext } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import Icon from '../components/Icon'

function Login() {
  const { login } = useContext(AuthContext)
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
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
    if (!form.email.trim()) next.email = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email.'
    if (!form.password.trim()) next.password = 'Password is required.'
    else if (form.password.trim().length < 6) next.password = 'Password must be at least 6 characters.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setLoading(true)
    try {
      // The backend checks the password and tells us the real role of this account.
      const user = await login(form.email.trim(), form.password)
      const from = location.state?.from
      navigate(from || `/${user.role}/overview`)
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

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="email" className="form-label">Email address</label>
              <input id="email" name="email" type="email" className="form-control" placeholder="you@example.com" value={form.email} onChange={onChange} />
              {errors.email ? <div className="input-error">{errors.email}</div> : null}
            </div>

            <div className="mb-3">
              <label htmlFor="password" className="form-label">Password</label>
              <input id="password" name="password" type="password" className="form-control" placeholder="Enter your password" value={form.password} onChange={onChange} />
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