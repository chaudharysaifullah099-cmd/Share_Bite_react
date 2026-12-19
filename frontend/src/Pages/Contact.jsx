import { useState } from 'react'
import Icon from '../components/Icon'

function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)

  const onChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const validate = () => {
    const next = {}
    if (!form.name.trim()) next.name = 'Please enter your name.'
    if (!form.email.trim()) next.email = 'Email is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email address.'
    if (!form.message.trim()) next.message = 'Please write a short message.'
    else if (form.message.trim().length < 10) next.message = 'Message should be at least 10 characters.'
    return next
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) return
    setSent(true)
    setForm({ name: '', email: '', message: '' })
  }

  return (
    <div>
      <section className="page-hero-sm">
        <div className="container">
          <span className="section-kicker">Contact</span>
          <h1 className="section-heading mb-2">Get in touch with ShareBite</h1>
          <p className="section-sub">Have a question, partnership idea, or need help? We&apos;d love to hear from you.</p>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="row g-4">
            <div className="col-12 col-lg-5">
              <div className="surface-card p-4 p-md-5 h-100">
                <h2 className="h4 mb-4" style={{ color: '#183a2a', fontWeight: 700 }}>Contact information</h2>
                <div className="d-flex flex-column gap-4">
                  <div className="contact-info-item">
                    <div className="contact-info-icon"><Icon name="mapPin" size={20} /></div>
                    <div>
                      <div className="fw-semibold mb-1">Office</div>
                      <div className="text-muted">Plot 12, Block 5, Clifton, Karachi, Pakistan</div>
                    </div>
                  </div>
                  <div className="contact-info-item">
                    <div className="contact-info-icon"><Icon name="phone" size={20} /></div>
                    <div>
                      <div className="fw-semibold mb-1">Phone</div>
                      <div className="text-muted">+92 300 1234567</div>
                    </div>
                  </div>
                  <div className="contact-info-item">
                    <div className="contact-info-icon"><Icon name="mail" size={20} /></div>
                    <div>
                      <div className="fw-semibold mb-1">Email</div>
                      <div className="text-muted">hello@sharebite.pk</div>
                    </div>
                  </div>
                  <div className="contact-info-item">
                    <div className="contact-info-icon"><Icon name="clock" size={20} /></div>
                    <div>
                      <div className="fw-semibold mb-1">Support hours</div>
                      <div className="text-muted">Monday to Saturday, 9:00 AM - 6:00 PM</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-7">
              <div className="form-shell p-4 p-md-5">
                <h2 className="h4 mb-3" style={{ color: '#183a2a', fontWeight: 700 }}>Send a message</h2>
                <p className="text-muted mb-4">We usually respond within one business day.</p>

                {sent ? (
                  <div className="inline-alert-success mb-4" role="status">
                    <strong>Message sent!</strong> Thank you for reaching out. Our team in Karachi will get back to you soon.
                  </div>
                ) : null}

                <form onSubmit={handleSubmit} noValidate>
                  <div className="mb-3">
                    <label htmlFor="name" className="form-label">Full name</label>
                    <input id="name" name="name" type="text" className="form-control" placeholder="Your name" value={form.name} onChange={onChange} />
                    {errors.name ? <div className="input-error">{errors.name}</div> : null}
                  </div>
                  <div className="mb-3">
                    <label htmlFor="email" className="form-label">Email address</label>
                    <input id="email" name="email" type="email" className="form-control" placeholder="you@example.com" value={form.email} onChange={onChange} />
                    {errors.email ? <div className="input-error">{errors.email}</div> : null}
                  </div>
                  <div className="mb-4">
                    <label htmlFor="message" className="form-label">Message</label>
                    <textarea id="message" name="message" className="form-control" rows="5" placeholder="How can we help?" value={form.message} onChange={onChange} />
                    {errors.message ? <div className="input-error">{errors.message}</div> : null}
                  </div>
                  <button type="submit" className="btn btn-brand">
                    <Icon name="send" size={16} />
                    Send message
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Contact
