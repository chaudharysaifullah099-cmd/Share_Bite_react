import { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../../context/AuthContext'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import EmptyState from '../../components/EmptyState'
import Icon from '../../components/Icon'
import { getMyDonations, updateDonation, deleteDonation } from '../../api/donationsApi'
import { DonationsContext } from '../../context/DonationsContext'
import { apiRequest } from '../../api/client'

const presetImages = [
  { value: '/images/card1.jpg', label: 'Bakery (preset)' },
  { value: '/images/card2.jpg', label: 'Prepared Meals (preset)' },
  { value: '/images/card3.jpg', label: 'Produce (preset)' },
]

function MyListings() {
  const { token } = useContext(AuthContext)
  const { reload } = useContext(DonationsContext)
  const [mine, setMine] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [serverError, setServerError] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editValue, setEditValue] = useState('')
  const [editImg, setEditImg] = useState('/images/card1.jpg')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [uploadAvailable, setUploadAvailable] = useState(true)

  const load = async () => {
    setLoading(true); setError('')
    try { setMine(await getMyDonations(token)) } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const startEdit = (item) => {
    setEditingId(item._id)
    setEditValue(item.title)
    setEditImg(item.img || '/images/card1.jpg')
    setUploadError('')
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
      setEditImg(uploadData.secure_url)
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

  const saveEdit = async (id) => {
    if (!editValue.trim()) return
    setServerError('')
    try {
      const updated = await updateDonation(id, { title: editValue.trim(), img: editImg }, token)
      setMine((prev) => prev.map((item) => item._id === id ? updated : item))
      setEditingId(null)
      reload()
    } catch (err) { setServerError(err.message) }
  }

  const remove = async (id) => {
    if (!window.confirm('Delete this donation?')) return
    setServerError('')
    try { await deleteDonation(id, token); setMine((prev) => prev.filter((item) => item._id !== id)); reload() }
    catch (err) { setServerError(err.message) }
  }

  return (
    <div>
      <PageHeader title="My listings" description="Manage the food listings you have shared." />
      {loading ? <p className="text-muted">Loading listings...</p> : null}
      {error ? <div className="alert alert-danger d-flex justify-content-between"><span>{error}</span><button type="button" className="btn btn-brand-outline btn-sm" onClick={load}>Try again</button></div> : null}
      {serverError ? <div className="alert alert-danger">{serverError}</div> : null}
      {uploadError ? <div className="alert alert-warning">{uploadError}</div> : null}
      {!loading && !error && mine.length === 0 ? (
        <EmptyState icon="box" title="No listings yet" message="Add your first donation to see it here." />
      ) : (
        <div className="table-card">
          <div className="table-card-header">
            <div>
              <h3>Your food listings</h3>
              <p>{mine.length} total listing{mine.length === 1 ? '' : 's'}</p>
            </div>
          </div>
          <div className="table-responsive">
            <table className="table table-clean mb-0">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Pickup</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {mine.map((item) => (
                  <tr key={item._id}>
                    <td className="fw-semibold" style={{ minWidth: 260 }}>
                      {editingId === item._id ? (
                        <div className="d-flex flex-column gap-2">
                          <input className="form-control form-control-sm" value={editValue} onChange={(e) => setEditValue(e.target.value)} />
                          <select className="form-select form-select-sm" value={presetImages.some((p) => p.value === editImg) ? editImg : ''} onChange={(e) => setEditImg(e.target.value)}>
                            <option value="" disabled>Select a preset image</option>
                            {presetImages.map((img) => <option key={img.value} value={img.value}>{img.label}</option>)}
                          </select>
                          {uploadAvailable ? (
                            <input type="file" className="form-control form-control-sm" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                          ) : (
                            <div className="small-note">Image upload is not configured. Preset images still work.</div>
                          )}
                          {uploading ? <div className="small-note">Uploading...</div> : null}
                          {editImg ? <img src={editImg} alt="Preview" style={{ width: 96, height: 64, objectFit: 'cover', borderRadius: 8, border: '1px solid #d9e5dc' }} onError={(e) => { e.currentTarget.style.display = 'none' }} /> : null}
                          <div className="d-flex gap-2">
                            <button type="button" className="btn btn-brand btn-sm" onClick={() => saveEdit(item._id)} disabled={uploading}>{uploading ? 'Uploading...' : 'Save'}</button>
                            <button type="button" className="btn btn-brand-outline btn-sm" onClick={() => setEditingId(null)}>Cancel</button>
                          </div>
                        </div>
                      ) : (
                        item.title
                      )}
                    </td>
                    <td>{item.category}</td>
                    <td>{item.quantity}</td>
                    <td>{item.pickup}</td>
                    <td><StatusBadge status={item.status || 'Active'} /></td>
                    <td>
                      <div className="d-flex gap-2 flex-wrap">
                        <button type="button" className="listing-action-btn" onClick={() => startEdit(item)} aria-label={`Edit ${item.title}`}>
                          <Icon name="edit" size={15} /> Edit
                        </button>
                        <button type="button" className="listing-action-btn danger" onClick={() => remove(item._id)} aria-label={`Delete ${item.title}`}>
                          <Icon name="trash" size={15} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default MyListings
