import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import { apiRequest } from '../api/client'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [serverError, setServerError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    setSuccess('')

    if (!email.trim()) {
      setError('Email is required.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.')
      return
    }
    setError('')
    setLoading(true)

    try {
      const data = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: { email: email.trim() },
      })
      setSuccess(data?.message || 'If an account with that email exists, a reset link has been sent.')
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
          <div className="auth-icon"><Icon name="mail" size={26} /></div>
          <h1 className="h3 text-center mb-2" style={{ color: '#183a2a', fontWeight: 800 }}>Reset your password</h1>
          <p className="text-center text-muted mb-4">Enter your email and we&apos;ll send you a reset link.</p>

          {success ? (
            <div className="inline-alert-success mb-4" role="status">
              {success}
            </div>
          ) : null}
          {serverError ? (
            <div className="alert alert-danger mb-4" role="alert">{serverError}</div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-4">
              <label htmlFor="resetEmail" className="form-label">Email address</label>
              <input
                id="resetEmail"
                type="email"
                className="form-control"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
              {error ? <div className="input-error">{error}</div> : null}
            </div>
            <button type="submit" className="btn btn-brand w-100 justify-content-center" disabled={loading}>
              {loading ? 'Sending...' : 'Send reset link'}
            </button>
          </form>

          <p className="text-center text-muted mt-4 mb-0">
            Remembered it? <Link to="/login" className="fw-semibold">Back to login</Link>
          </p>
        </div>
      </div>
    </section>
  )
}

export default ForgotPassword
