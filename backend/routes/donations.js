import express from 'express'
import mongoose from 'mongoose'
import Donation from '../models/Donation.js'
import { protect } from '../middleware/auth.js'
import { authorize } from '../middleware/role.js'

const router = express.Router()

const categories = ['Bakery', 'Prepared Meals', 'Produce']
const statuses = ['Active', 'Collected']
const requiredFields = ['title', 'category', 'quantity', 'pickup', 'place']
const textFields = ['title', 'category', 'quantity', 'pickup', 'place', 'img', 'description', 'status']
const editableFields = [...textFields, 'km']

// Escape special characters so a search like "a+b" cannot break the regex.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Returns an error message, or null when the input is fine.
// requireAll = true for create, false for update (only given fields are checked).
const validateFields = (body, requireAll) => {
  for (const field of requiredFields) {
    const given = body[field] !== undefined
    if ((requireAll || given) && (typeof body[field] !== 'string' || !body[field].trim())) {
      return `${field} is required`
    }
  }
  for (const field of textFields) {
    if (body[field] !== undefined && typeof body[field] !== 'string') {
      return `${field} must be text`
    }
  }
  if (body.category !== undefined && !categories.includes(body.category)) {
    return 'Category must be Bakery, Prepared Meals or Produce'
  }
  if (body.status !== undefined && !statuses.includes(body.status)) {
    return 'Status must be Active or Collected'
  }
  if (body.km !== undefined && (body.km === '' || Number.isNaN(Number(body.km)) || Number(body.km) < 0)) {
    return 'km must be a number 0 or more'
  }
  return null
}

// Keep only the fields we allow (never trust "donor" from the request body).
const pickFields = (body) => {
  const data = {}
  for (const field of editableFields) {
    if (body[field] !== undefined) data[field] = body[field]
  }
  if (data.km !== undefined) data.km = Number(data.km)
  return data
}

// GET /api/donations  (public) - Active donations, with ?search= and ?category=
router.get('/', async (req, res) => {
  try {
    const { search, category } = req.query
    const filter = { status: 'Active' }

    if (typeof search === 'string' && search.trim()) {
      filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' }
    }
    if (typeof category === 'string' && category && category !== 'All') {
      filter.category = category
    }

    const donations = await Donation.find(filter)
      .sort({ createdAt: -1 })
      .populate('donor', 'name area')

    res.json(donations)
  } catch (error) {
    console.error('List donations error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/donations/mine  (donor) - must be BEFORE /:id
router.get('/mine', protect, authorize('donor'), async (req, res) => {
  try {
    const donations = await Donation.find({ donor: req.user._id }).sort({ createdAt: -1 })
    res.json(donations)
  } catch (error) {
    console.error('My donations error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/donations/:id  (public)
router.get('/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid donation id' })
    }

    const donation = await Donation.findById(req.params.id).populate('donor', 'name area')
    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' })
    }

    res.json(donation)
  } catch (error) {
    console.error('Get donation error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/donations  (donor)
router.post('/', protect, authorize('donor'), async (req, res) => {
  try {
    const problem = validateFields(req.body, true)
    if (problem) {
      return res.status(400).json({ message: problem })
    }

    const donation = await Donation.create({
      ...pickFields(req.body),
      donor: req.user._id,
    })

    res.status(201).json(donation)
  } catch (error) {
    console.error('Create donation error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

// PUT /api/donations/:id  (owner donor or admin)
router.put('/:id', protect, authorize('donor', 'admin'), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid donation id' })
    }

    const donation = await Donation.findById(req.params.id)
    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' })
    }

    const isOwner = donation.donor.toString() === req.user._id.toString()
    if (req.user.role !== 'admin' && !isOwner) {
      return res.status(403).json({ message: 'You can only edit your own donations' })
    }

    const problem = validateFields(req.body, false)
    if (problem) {
      return res.status(400).json({ message: problem })
    }

    Object.assign(donation, pickFields(req.body))
    await donation.save()

    res.json(donation)
  } catch (error) {
    console.error('Update donation error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

// DELETE /api/donations/:id  (owner donor or admin)
router.delete('/:id', protect, authorize('donor', 'admin'), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid donation id' })
    }

    const donation = await Donation.findById(req.params.id)
    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' })
    }

    const isOwner = donation.donor.toString() === req.user._id.toString()
    if (req.user.role !== 'admin' && !isOwner) {
      return res.status(403).json({ message: 'You can only delete your own donations' })
    }

    await donation.deleteOne()

    res.json({ message: 'Donation deleted' })
  } catch (error) {
    console.error('Delete donation error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

export default router