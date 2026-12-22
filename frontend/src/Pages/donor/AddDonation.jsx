import { useContext, useState } from 'react'
import { AuthContext } from '../../context/AuthContext'
import { categories } from '../../Data/data'
import PageHeader from '../../components/PageHeader'
import Icon from '../../components/Icon'
import { createDonation } from '../../api/donationsApi'
import { DonationsContext } from '../../context/DonationsContext'

function AddDonation() {
  const { user, token } = useContext(AuthContext)
  const { reload } = useContext(DonationsContext)
  const [form, setForm] = useState({
    title: '',
    category: 'Bakery',
    quantity: '',
    pickup: '',
    address: '',
    description: '',
  })
  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState('')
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
    if (!form.title.trim()) next.title = 'Food title is required.'
    if (!form.category) next.category = 'Select a category.'
    if (!form.quantity.trim()) next.quantity = 'Quantity is required.'
    if (!form.pickup.trim()) next.pickup = 'Pickup date and time is required.'
    if (!form.address.trim()) next.address = 'Pickup address is required.'
    if (!form.description.trim()) next.description = 'Please add a short description.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    const imageMap = {
      Bakery: '/images/card1.jpg',
      'Prepared Meals': '/images/card2.jpg',
      Produce: '/images/card3.jpg',
    }
    setLoading(true)
    try {
      await createDonation({
        title: form.title.trim(),
        category: form.category,
        quantity: form.quantity.trim(),
        pickup: form.pickup.trim(),
        place: form.address.split(',')[0].trim() || 'Karachi',
        km: 0,
        img: imageMap[form.category] || '/images/card1.jpg',
        description: form.description.trim(),
      }, token)
      setSuccess('Donation added successfully! Your listing is now visible to receivers in Karachi.')
      setForm({ title: '', category: 'Bakery', quantity: '', pickup: '', address: '', description: '' })
      reload()
    } catch (err) {
      setServerError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <PageHeader title="Add donation" description="List surplus food so it can reach someone who needs it." />

      <div className="form-shell p-4 p-md-5" style={{ maxWidth: 920 }}>
        {success ? (
          <div className="inline-alert-success mb-4" role="status">
            <strong>Success.</strong> {success}
          </div>
        ) : null}
        {serverError ? <div className="alert alert-danger" role="alert">{serverError}</div> : null}

        <form onSubmit={handleSubmit} noValidate>
          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label htmlFor="title" className="form-label">Food title</label>
              <input id="title" name="title" className="form-control" placeholder="e.g. Fresh naan & bread baskets" value={form.title} onChange={onChange} />
              {errors.title ? <div className="input-error">{errors.title}</div> : null}
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="category" className="form-label">Category</label>
              <select id="category" name="category" className="form-select" value={form.category} onChange={onChange}>
                {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
              </select>
              {errors.category ? <div className="input-error">{errors.category}</div> : null}
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="quantity" className="form-label">Quantity</label>
              <input id="quantity" name="quantity" className="form-control" placeholder="e.g. 20 meals or 10 boxes" value={form.quantity} onChange={onChange} />
              {errors.quantity ? <div className="input-error">{errors.quantity}</div> : null}
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="pickup" className="form-label">Pickup date & time</label>
              <input id="pickup" name="pickup" className="form-control" placeholder="e.g. Today, 7:00 PM" value={form.pickup} onChange={onChange} />
              {errors.pickup ? <div className="input-error">{errors.pickup}</div> : null}
            </div>
            <div className="col-12">
              <label htmlFor="address" className="form-label">Pickup address</label>
              <input id="address" name="address" className="form-control" placeholder="e.g. Al-Noor Bakery, Block 5, Clifton, Karachi" value={form.address} onChange={onChange} />
              {errors.address ? <div className="input-error">{errors.address}</div> : null}
            </div>
            <div className="col-12">
              <label htmlFor="description" className="form-label">Description</label>
              <textarea id="description" name="description" className="form-control" rows="4" placeholder="Describe the food, packaging, and any pickup notes." value={form.description} onChange={onChange} />
              {errors.description ? <div className="input-error">{errors.description}</div> : null}
            </div>
          </div>
          <p className="small-note mt-3 mb-0">Listing as: <span className="fw-semibold">{user?.name || 'Your account'}</span></p>
          <button type="submit" className="btn btn-brand mt-3" disabled={loading}>
            <Icon name="plus" size={16} />
            {loading ? 'Adding...' : 'Add donation'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default AddDonation
