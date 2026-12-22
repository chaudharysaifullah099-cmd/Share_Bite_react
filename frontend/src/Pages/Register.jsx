import { useState, useContext, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import Icon from '../components/Icon'

const emptyForm = {
  name: '',
  organization: '',
  email: '',
  phone: '',
  area: '',
  availability: 'Weekdays',
  password: '',
  confirm: '',
}

function Register() {
  const { register } = useContext(AuthContext)
  const navigate = useNavigate()

  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  // Always open with a clean form (prevents previous user's credentials/autofill).
  useEffect(() => {
    setForm(emptyForm)
    setErrors({})
    setServerError('')
  }, [])

  const onChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const validate = () => {
    const next = {}
    if (!form.name.trim()) next.name = 'Full name is required.'
    if (!form.email.trim()) next.email = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email address.'
    if (!form.phone.trim()) next.phone = 'Phone number is required.'
    else if (!/^\+92\s?\d{3}\s?\d{7}$/.test(form.phone.trim())) next.phone = 'Use format +92 3XX XXXXXXX.'
    if (!form.area.trim()) next.area = 'Area is required.'
    if (!form.password) next.password = 'Password is required.'
    else if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      next.password = 'Password must be at least 8 characters and include a letter and a number'
    }
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match.'
    return next
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) return
    setLoading(true)
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim(),
        area: form.area.trim(),
      })
      // Clear sensitive fields before navigating away.
      setForm(emptyForm)
      navigate('/login', { state: { registered: true, message: 'Account created successfully. Please log in and choose your role (Donor, Receiver, or Volunteer).' } })
    } catch (error) {
      setServerError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="auth-wrap">
      <div className="container">
        <div className="auth-card" style={{ maxWidth: 760 }}>
          <div className="auth-icon"><Icon name="users" size={26} /></div>
          <h1 className="h3 text-center mb-2" style={{ color: '#183a2a', fontWeight: 800 }}>Create your ShareBite account</h1>
          <p className="text-center text-muted mb-4">Join the Karachi community sharing food with care. You'll choose your role when you log in.</p>
          {serverError ? <div className="alert alert-danger" role="alert">{serverError}</div> : null}

          <form onSubmit={handleSubmit} noValidate autoComplete="off">
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label htmlFor="register-name" className="form-label">Full name</label>
                <input id="register-name" name="name" className="form-control" value={form.name} onChange={onChange} placeholder="Your full name" autoComplete="off" />
                {errors.name ? <div className="input-error">{errors.name}</div> : null}
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="register-organization" className="form-label">Organization / group (optional)</label>
                <input id="register-organization" name="organization" className="form-control" value={form.organization} onChange={onChange} placeholder="e.g. Al-Noor Bakery" autoComplete="off" />
                {errors.organization ? <div className="input-error">{errors.organization}</div> : null}
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="register-email" className="form-label">Email address</label>
                <input id="register-email" name="email" type="email" className="form-control" value={form.email} onChange={onChange} placeholder="you@example.com" autoComplete="off" />
                {errors.email ? <div className="input-error">{errors.email}</div> : null}
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="register-phone" className="form-label">Phone number</label>
                <input id="register-phone" name="phone" className="form-control" value={form.phone} onChange={onChange} placeholder="+92 3XX XXXXXXX" autoComplete="off" />
                {errors.phone ? <div className="input-error">{errors.phone}</div> : null}
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="register-area" className="form-label">Area in Karachi</label>
                <input id="register-area" name="area" className="form-control" value={form.area} onChange={onChange} placeholder="e.g. Gulshan-e-Iqbal" autoComplete="off" />
                {errors.area ? <div className="input-error">{errors.area}</div> : null}
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="register-availability" className="form-label">Preferred contact time</label>
                <select id="register-availability" name="availability" className="form-select" value={form.availability} onChange={onChange}>
                  <option value="Weekdays">Weekdays</option>
                  <option value="Weekends">Weekends</option>
                  <option value="Evenings">Evenings</option>
                  <option value="Daily, 2-6 PM">Daily, 2-6 PM</option>
                </select>
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="register-password" className="form-label">Password</label>
                <input id="register-password" name="password" type="password" className="form-control" value={form.password} onChange={onChange} placeholder="Create a password" autoComplete="new-password" />
                <div className="form-text">At least 8 characters, with a letter and a number.</div>
                {errors.password ? <div className="input-error">{errors.password}</div> : null}
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="register-confirm" className="form-label">Confirm password</label>
                <input id="register-confirm" name="confirm" type="password" className="form-control" value={form.confirm} onChange={onChange} placeholder="Repeat password" autoComplete="new-password" />
                {errors.confirm ? <div className="input-error">{errors.confirm}</div> : null}
              </div>
            </div>

            <button type="submit" className="btn btn-brand w-100 justify-content-center mt-4" disabled={loading}>
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="text-center text-muted mt-4 mb-0">
            Already have an account? <Link to="/login" className="fw-semibold">Log in</Link>
          </p>
        </div>
      </div>
    </section>
  )
}

export default Register
