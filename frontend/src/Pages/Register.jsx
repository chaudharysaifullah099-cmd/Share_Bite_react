import { useState, useContext } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import Icon from '../components/Icon'

const roleOptions = [
  { value: 'donor', label: 'Donor', desc: 'Share surplus food from your home or business.' },
  { value: 'receiver', label: 'Receiver', desc: 'Request food for your family or community.' },
  { value: 'volunteer', label: 'Volunteer', desc: 'Help collect and deliver food across Karachi.' },
]

function Register() {
  const { register } = useContext(AuthContext)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const initialRole = roleOptions.some((r) => r.value === searchParams.get('role')) ? searchParams.get('role') : 'donor'

  const [form, setForm] = useState({
    role: initialRole,
    name: '',
    organization: '',
    email: '',
    phone: '',
    area: '',
    availability: 'Weekdays',
    password: '',
    confirm: '',
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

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
    if (!form.password.trim()) next.password = 'Password is required.'
    else if (form.password.length < 6) next.password = 'Password must be at least 6 characters.'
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
        role: form.role,
        phone: form.phone.trim(),
        area: form.area.trim(),
      })
      navigate('/login', { state: { registered: true, message: 'Account created successfully. Please log in.' } })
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
          <p className="text-center text-muted mb-4">Join the Karachi community sharing food with care.</p>
          {serverError ? <div className="alert alert-danger" role="alert">{serverError}</div> : null}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-4">
              <div className="form-label mb-2">I want to join as</div>
              <div className="row g-3">
                {roleOptions.map((option) => (
                  <div key={option.value} className="col-12 col-md-4">
                    <label className={`role-select-card ${form.role === option.value ? 'selected' : ''}`}>
                      <input
                        type="radio"
                        name="role"
                        value={option.value}
                        checked={form.role === option.value}
                        onChange={onChange}
                      />
                      <div className="fw-bold mb-1" style={{ color: '#1f352b' }}>{option.label}</div>
                      <div className="small text-muted">{option.desc}</div>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label htmlFor="name" className="form-label">Full name</label>
                <input id="name" name="name" className="form-control" value={form.name} onChange={onChange} placeholder="Your full name" />
                {errors.name ? <div className="input-error">{errors.name}</div> : null}
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="organization" className="form-label">
                  {form.role === 'volunteer' ? 'Volunteer group / reference' : form.role === 'receiver' ? 'Organization / family name' : 'Business / donor name'}
                </label>
                <input id="organization" name="organization" className="form-control" value={form.organization} onChange={onChange} placeholder={form.role === 'volunteer' ? 'e.g. Clifton Volunteers' : 'e.g. Al-Noor Bakery'} />
                {errors.organization ? <div className="input-error">{errors.organization}</div> : null}
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="email" className="form-label">Email address</label>
                <input id="email" name="email" type="email" className="form-control" value={form.email} onChange={onChange} placeholder="you@example.com" />
                {errors.email ? <div className="input-error">{errors.email}</div> : null}
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="phone" className="form-label">Phone number</label>
                <input id="phone" name="phone" className="form-control" value={form.phone} onChange={onChange} placeholder="+92 3XX XXXXXXX" />
                {errors.phone ? <div className="input-error">{errors.phone}</div> : null}
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="area" className="form-label">Area in Karachi</label>
                <input id="area" name="area" className="form-control" value={form.area} onChange={onChange} placeholder="e.g. Gulshan-e-Iqbal" />
                {errors.area ? <div className="input-error">{errors.area}</div> : null}
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="availability" className="form-label">{form.role === 'volunteer' ? 'Availability' : 'Preferred contact time'}</label>
                <select id="availability" name="availability" className="form-select" value={form.availability} onChange={onChange}>
                  <option value="Weekdays">Weekdays</option>
                  <option value="Weekends">Weekends</option>
                  <option value="Evenings">Evenings</option>
                  <option value="Daily, 2-6 PM">Daily, 2-6 PM</option>
                </select>
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="password" className="form-label">Password</label>
                <input id="password" name="password" type="password" className="form-control" value={form.password} onChange={onChange} placeholder="Create a password" />
                {errors.password ? <div className="input-error">{errors.password}</div> : null}
              </div>
              <div className="col-12 col-md-6">
                <label htmlFor="confirm" className="form-label">Confirm password</label>
                <input id="confirm" name="confirm" type="password" className="form-control" value={form.confirm} onChange={onChange} placeholder="Repeat password" />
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
