import { useState, useContext } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import Icon from '../components/Icon'

const demoUsers = {
  donor: { name: 'Ayesha at Al-Noor Bakery', role: 'donor' },
  receiver: { name: 'Umeed Welfare Center', role: 'receiver' },
  volunteer: { name: 'Ali Raza', role: 'volunteer' },
  admin: { name: 'Platform Operations', role: 'admin' },
}

function Login() {
  const { login } = useContext(AuthContext)
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '', role: 'donor' })
  const [errors, setErrors] = useState({})

  const onChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const next = {}
    if (!form.email.trim()) next.email = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email.'
    if (!form.password.trim()) next.password = 'Password is required.'
    else if (form.password.trim().length < 6) next.password = 'Password must be at least 6 characters.'
    if (!form.role) next.role = 'Please select a role.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    const baseName = form.email.split('@')[0].replace(/[._-]/g, ' ').trim()
    const name = baseName ? baseName.replace(/\b\w/g, (c) => c.toUpperCase()) : demoUsers[form.role].name
    login({ name, role: form.role, email: form.email })
    const from = location.state?.from
    navigate(from || `/${form.role}/overview`)
  }

  const handleDemo = () => {
    const demo = demoUsers[form.role]
    login({ ...demo, email: `${form.role}@sharebite.pk` })
    navigate(`/${form.role}/overview`)
  }

  return (
    <section className="auth-wrap">
      <div className="container">
        <div className="auth-card">
          <div className="auth-icon"><Icon name="user" size={26} /></div>
          <h1 className="h3 text-center mb-2" style={{ color: '#183a2a', fontWeight: 800 }}>Welcome back</h1>
          <p className="text-center text-muted mb-4">Log in to manage your ShareBite account.</p>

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

            <div className="mb-3">
              <label htmlFor="role" className="form-label">Login as</label>
              <select id="role" name="role" className="form-select" value={form.role} onChange={onChange}>
                <option value="donor">Donor</option>
                <option value="receiver">Receiver</option>
                <option value="volunteer">Volunteer</option>
                <option value="admin">Admin</option>
              </select>
              {errors.role ? <div className="input-error">{errors.role}</div> : null}
            </div>

            <div className="d-flex justify-content-end mb-4">
              <Link to="/forgot-password" className="small fw-semibold">Forgot password?</Link>
            </div>

            <button type="submit" className="btn btn-brand w-100 justify-content-center mb-3">Log in</button>
            <button type="button" className="btn btn-brand-outline w-100 justify-content-center" onClick={handleDemo}>
              Use demo account
            </button>
          </form>

          <div className="auth-note mt-4">
            <strong>Demo tip:</strong> choose a role and click &quot;Use demo account&quot; to explore the dashboard instantly.
          </div>

          <p className="text-center text-muted mt-4 mb-0">
            Don&apos;t have an account? <Link to="/register" className="fw-semibold">Sign up</Link>
          </p>
        </div>
      </div>
    </section>
  )
}

export default Login
