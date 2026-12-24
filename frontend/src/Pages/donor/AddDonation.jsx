import { useContext, useState } from 'react'
import { AuthContext } from '../../context/AuthContext'
import { categories } from '../../Data/data'
import PageHeader from '../../components/PageHeader'
import Icon from '../../components/Icon'
import { createDonation } from '../../api/donationsApi'
import { DonationsContext } from '../../context/DonationsContext'
import { apiRequest } from '../../api/client'
import { karachiAreas } from '../../Data/areas'

const presetImages = [
  { value: '/images/card1.jpg', label: 'Bakery (preset)' },
  { value: '/images/card2.jpg', label: 'Prepared Meals (preset)' },
  { value: '/images/card3.jpg', label: 'Produce (preset)' },
]

const imageForCategory = {
  Bakery: '/images/card1.jpg',
  'Prepared Meals': '/images/card2.jpg',
  Produce: '/images/card3.jpg',
}

function AddDonation() {
  const { user, token } = useContext(AuthContext)
  const { reload } = useContext(DonationsContext)
  const [form, setForm] = useState({
    title: '',
    category: 'Bakery',
    quantity: '',
    pickup: '',
    areaName: '',
    address: '',
    km: '',
    description: '',
    img: '/images/card1.jpg',
    lat: null,
    lng: null,
  })
  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState('')
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [uploadAvailable, setUploadAvailable] = useState(true)
  const [previewUrl, setPreviewUrl] = useState('')

  const onChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => {
      const next = { ...prev, [name]: value }
      if (name === 'category' && !prev.img.startsWith('https://res.cloudinary.com/')) {
        next.img = imageForCategory[value] || prev.img
      }
      return next
    })
  }

  const onAreaChange = (e) => {
    const areaName = e.target.value
    const selected = karachiAreas.find((a) => a.name === areaName)
    setForm((prev) => ({
      ...prev,
      areaName,
      lat: selected ? selected.lat : null,
      lng: selected ? selected.lng : null,
      address: prev.address || (selected ? selected.name : ''),
    }))
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadError('')

    if (!file.type.startsWith('image/')) {
      setUploadError('Please choose an image file.')
      e.target.value = ''
      return
    }
    if (file.size > 3 * 1024 * 1024) {
      setUploadError('Image must be 3 MB or smaller.')
      e.target.value = ''
      return
    }

    setUploading(true)
    try {
      const sig = await apiRequest('/uploads/signature', { token })
      const fd = new FormData()
      fd.append('file', file)
      fd.append('api_key', sig.apiKey)
      fd.append('timestamp', String(sig.timestamp))
      fd.append('folder', sig.folder)
      fd.append('signature', sig.signature)

      const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, {
        method: 'POST',
        body: fd,
      })
      const uploadData = await uploadRes.json()
      if (!uploadRes.ok || !uploadData.secure_url) {
        throw new Error(uploadData?.error?.message || 'Image upload failed')
      }

      setForm((prev) => ({ ...prev, img: uploadData.secure_url }))
      setPreviewUrl(uploadData.secure_url)
    } catch (err) {
      if (err.message === 'Image upload is not configured') {
        setUploadAvailable(false)
        setUploadError('Image upload is not configured. Please use a preset image.')
      } else {
        setUploadError(err.message || 'Image upload failed.')
      }
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    setSuccess('')
    const next = {}
    if (!form.title.trim()) next.title = 'Food title is required.'
    if (!form.category) next.category = 'Select a category.'
    if (!form.quantity.trim()) next.quantity = 'Quantity is required.'
    if (!form.pickup.trim()) next.pickup = 'Pickup date and time is required.'
    if (!form.address.trim()) next.address = 'Pickup address is required.'
    if (!form.description.trim()) next.description = 'Please add a short description.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setLoading(true)
    try {
      const kmValue = form.km === '' ? 0 : Number(form.km)
      const payload = {
        title: form.title.trim(),
        category: form.category,
        quantity: form.quantity.trim(),
        pickup: form.pickup.trim(),
        place: form.address.split(',')[0].trim() || form.areaName || 'Karachi',
        km: Number.isFinite(kmValue) && kmValue >= 0 ? kmValue : 0,
        img: form.img,
        description: form.description.trim(),
      }
      if (typeof form.lat === 'number' && typeof form.lng === 'number') {
        payload.lat = form.lat
        payload.lng = form.lng
      }
      await createDonation(payload, token)
      setSuccess('Donation added successfully! Your listing is now visible to receivers in Karachi.')
      setForm({
        title: '',
        category: 'Bakery',
        quantity: '',
        pickup: '',
        areaName: '',
        address: '',
        km: '',
        description: '',
        img: '/images/card1.jpg',
        lat: null,
        lng: null,
      })
      setPreviewUrl('')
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
            <div className="col-12 col-md-6">
              <label htmlFor="areaName" className="form-label">Area</label>
              <select id="areaName" name="areaName" className="form-select" value={form.areaName} onChange={onAreaChange}>
                <option value="">Select an area (optional)</option>
                {karachiAreas.map((area) => (
                  <option key={area.name} value={area.name}>{area.name}</option>
                ))}
              </select>
              <div className="small-note mt-2 mb-0">Choosing an area adds map coordinates automatically.</div>
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="km" className="form-label">Distance (km, optional)</label>
              <input id="km" name="km" type="number" min="0" step="0.1" className="form-control" placeholder="e.g. 2.5" value={form.km} onChange={onChange} />
              <div className="small-note mt-2 mb-0">Optional. Real distance is used when location is available.</div>
            </div>
            <div className="col-12">
              <label htmlFor="address" className="form-label">Pickup address / place</label>
              <input id="address" name="address" className="form-control" placeholder="e.g. Al-Noor Bakery, Block 5, Clifton, Karachi" value={form.address} onChange={onChange} />
              {errors.address ? <div className="input-error">{errors.address}</div> : null}
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="img" className="form-label">Preset image</label>
              <select id="img" name="img" className="form-select" value={presetImages.some((p) => p.value === form.img) ? form.img : ''} onChange={onChange}>
                <option value="" disabled>Select a preset image</option>
                {presetImages.map((img) => <option key={img.value} value={img.value}>{img.label}</option>)}
              </select>
              <div className="small-note mt-2 mb-0">Use a preset, or upload your own photo below.</div>
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="photoUpload" className="form-label">Upload photo (optional)</label>
              {uploadAvailable ? (
                <input id="photoUpload" type="file" className="form-control" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
              ) : (
                <div className="small-note">Image upload is not configured. The preset images still work.</div>
              )}
              {uploading ? <div className="small-note mt-2 mb-0">Uploading...</div> : null}
              {uploadError ? <div className="input-error">{uploadError}</div> : null}
            </div>
            {previewUrl || form.img ? (
              <div className="col-12">
                <div className="small-note mb-2">Selected image preview</div>
                <img src={previewUrl || form.img} alt="Donation preview" style={{ width: 180, height: 120, objectFit: 'cover', borderRadius: 12, border: '1px solid #d9e5dc' }} onError={(e) => { e.currentTarget.style.display = 'none' }} />
              </div>
            ) : null}
            <div className="col-12">
              <label htmlFor="description" className="form-label">Description</label>
              <textarea id="description" name="description" className="form-control" rows="4" placeholder="Describe the food, packaging, and any pickup notes." value={form.description} onChange={onChange} />
              {errors.description ? <div className="input-error">{errors.description}</div> : null}
            </div>
          </div>
          <p className="small-note mt-3 mb-0">Listing as: <span className="fw-semibold">{user?.name || 'Your account'}</span></p>
          <button type="submit" className="btn btn-brand mt-3" disabled={loading || uploading}>
            <Icon name="plus" size={16} />
            {loading ? 'Adding...' : uploading ? 'Uploading image...' : 'Add donation'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default AddDonation
