import express from 'express'
import mongoose from 'mongoose'
import DonationRequest from '../models/Request.js'
import Donation from '../models/Donation.js'
import { protect } from '../middleware/auth.js'
import { authorize } from '../middleware/role.js'
import { notify } from '../utils/notify.js'

const router = express.Router()

// Fills in donation, receiver and volunteer details for the screens.
const withDetails = (query) =>
  query
    .populate('donation', 'title category quantity pickup place km img donor')
    .populate('receiver', 'name area phone')
    .populate('volunteer', 'name phone')

// Every route with :id first checks that the id is a valid ObjectId.
router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid request id' })
  }
  next()
})

// POST /api/requests  (receiver) - ask for a donation
router.post('/', protect, authorize('receiver'), async (req, res) => {
  try {
    const { donation: donationId, note } = req.body

    if (typeof donationId !== 'string' || !mongoose.isValidObjectId(donationId)) {
      return res.status(400).json({ message: 'A valid donation id is required' })
    }
    if (note !== undefined && typeof note !== 'string') {
      return res.status(400).json({ message: 'Note must be text' })
    }

    const donation = await Donation.findById(donationId)
    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' })
    }
    if (donation.status !== 'Active') {
      return res.status(400).json({ message: 'This donation is no longer available' })
    }
    if (donation.donor.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot request your own donation' })
    }

    // One receiver cannot ask for the same donation twice (unless it was declined).
    const existing = await DonationRequest.findOne({
      donation: donationId,
      receiver: req.user._id,
      status: { $ne: 'Declined' },
    })
    if (existing) {
      return res.status(409).json({ message: 'You have already requested this donation' })
    }

    const request = await DonationRequest.create({
      donation: donationId,
      receiver: req.user._id,
      note,
    })

    await notify({
      user: donation.donor,
      role: 'donor',
      type: 'request_created',
      message: `${req.user.name} requested ${donation.title}`,
      link: '/donor/incoming-requests',
      actor: req.user._id,
    })

    const created = await withDetails(DonationRequest.findById(request._id))
    res.status(201).json(created)
  } catch (error) {
    console.error('Create request error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/requests/mine  (receiver) - my requests
router.get('/mine', protect, authorize('receiver'), async (req, res) => {
  try {
    const requests = await withDetails(
      DonationRequest.find({ receiver: req.user._id }).sort({ createdAt: -1 })
    )
    res.json(requests)
  } catch (error) {
    console.error('My requests error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/requests/incoming  (donor) - requests on my donations
router.get('/incoming', protect, authorize('donor'), async (req, res) => {
  try {
    const myDonations = await Donation.find({ donor: req.user._id }).select('_id')
    const ids = myDonations.map((donation) => donation._id)

    const requests = await withDetails(
      DonationRequest.find({ donation: { $in: ids } }).sort({ createdAt: -1 })
    )
    res.json(requests)
  } catch (error) {
    console.error('Incoming requests error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/requests/assignments  (volunteer) - approved requests nobody has taken yet
router.get('/assignments', protect, authorize('volunteer'), async (req, res) => {
  try {
    const requests = await withDetails(
      DonationRequest.find({ status: 'Approved', volunteer: null }).sort({ createdAt: -1 })
    )
    res.json(requests)
  } catch (error) {
    console.error('Assignments error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/requests/pickups  (volunteer) - my accepted pickups and deliveries
router.get('/pickups', protect, authorize('volunteer'), async (req, res) => {
  try {
    const requests = await withDetails(
      DonationRequest.find({ volunteer: req.user._id }).sort({ createdAt: -1 })
    )
    res.json(requests)
  } catch (error) {
    console.error('Pickups error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

// PATCH /api/requests/:id  (donor) - approve or decline a request on my donation
router.patch('/:id', protect, authorize('donor'), async (req, res) => {
  try {
    const { status } = req.body

    if (status !== 'Approved' && status !== 'Declined') {
      return res.status(400).json({ message: 'Status must be Approved or Declined' })
    }

    const request = await DonationRequest.findById(req.params.id)
    if (!request) {
      return res.status(404).json({ message: 'Request not found' })
    }

    const donation = await Donation.findById(request.donation)
    if (!donation || donation.donor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'This request is not on your donation' })
    }
    if (request.status !== 'Pending') {
      return res.status(400).json({ message: 'Only pending requests can be changed' })
    }

    request.status = status
    await request.save()

    await notify({
      user: request.receiver,
      role: 'receiver',
      type: status === 'Approved' ? 'request_approved' : 'request_declined',
      message: `Your request for ${donation.title} was ${status.toLowerCase()}`,
      link: '/receiver/my-requests',
      email: status === 'Approved',
      actor: req.user._id,
    })

    const updated = await withDetails(DonationRequest.findById(request._id))
    res.json(updated)
  } catch (error) {
    console.error('Update request error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

// PATCH /api/requests/:id/accept  (volunteer) - take an approved request
router.patch('/:id/accept', protect, authorize('volunteer'), async (req, res) => {
  try {
    // One single update, so two volunteers cannot take the same request.
    const request = await DonationRequest.findOneAndUpdate(
      { _id: req.params.id, status: 'Approved', volunteer: null },
      { volunteer: req.user._id },
      { new: true }
    )
    if (!request) {
      return res.status(409).json({ message: 'This assignment is not available' })
    }

    const populated = await withDetails(DonationRequest.findById(request._id))
    const donationTitle = populated?.donation?.title || 'a donation'
    const donorId = populated?.donation?.donor?._id || populated?.donation?.donor
    const receiverId = populated?.receiver?._id || populated?.receiver

    if (donorId) {
      await notify({
        user: donorId,
        role: 'donor',
        type: 'request_accepted',
        message: `${req.user.name} accepted the pickup for ${donationTitle}`,
        link: '/donor/pickup-schedule',
        actor: req.user._id,
      })
    }
    if (receiverId) {
      await notify({
        user: receiverId,
        role: 'receiver',
        type: 'request_accepted',
        message: `${req.user.name} accepted the pickup for ${donationTitle}`,
        link: '/receiver/pickup-schedule',
        actor: req.user._id,
      })
    }

    res.json(populated)
  } catch (error) {
    console.error('Accept request error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

// PATCH /api/requests/:id/collect  (volunteer) - food picked up from the donor
router.patch('/:id/collect', protect, authorize('volunteer'), async (req, res) => {
  try {
    const request = await DonationRequest.findOneAndUpdate(
      { _id: req.params.id, volunteer: req.user._id, status: 'Approved' },
      { status: 'Collected' },
      { new: true }
    )
    if (!request) {
      return res.status(409).json({ message: 'This request cannot be marked as collected' })
    }

    // The food is no longer on the shelf.
    await Donation.findByIdAndUpdate(request.donation, { status: 'Collected' })

    const updated = await withDetails(DonationRequest.findById(request._id))
    const donationTitle = updated?.donation?.title || 'a donation'
    const donorId = updated?.donation?.donor?._id || updated?.donation?.donor
    const receiverId = updated?.receiver?._id || updated?.receiver

    if (receiverId) {
      await notify({
        user: receiverId,
        role: 'receiver',
        type: 'request_collected',
        message: `${donationTitle} has been collected by ${req.user.name}`,
        link: '/receiver/pickup-schedule',
        actor: req.user._id,
      })
    }
    if (donorId) {
      await notify({
        user: donorId,
        role: 'donor',
        type: 'request_collected',
        message: `${donationTitle} has been collected by ${req.user.name}`,
        link: '/donor/pickup-schedule',
        actor: req.user._id,
      })
    }

    res.json(updated)
  } catch (error) {
    console.error('Collect request error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

// PATCH /api/requests/:id/deliver  (volunteer) - food handed to the receiver
router.patch('/:id/deliver', protect, authorize('volunteer'), async (req, res) => {
  try {
    const request = await DonationRequest.findOneAndUpdate(
      { _id: req.params.id, volunteer: req.user._id, status: 'Collected' },
      { status: 'Delivered' },
      { new: true }
    )
    if (!request) {
      return res.status(409).json({ message: 'This request cannot be marked as delivered' })
    }

    const updated = await withDetails(DonationRequest.findById(request._id))
    const donationTitle = updated?.donation?.title || 'a donation'
    const donorId = updated?.donation?.donor?._id || updated?.donation?.donor
    const receiverId = updated?.receiver?._id || updated?.receiver

    if (receiverId) {
      await notify({
        user: receiverId,
        role: 'receiver',
        type: 'request_delivered',
        message: `${donationTitle} was delivered`,
        link: '/receiver/donation-history',
        email: true,
        actor: req.user._id,
      })
    }
    if (donorId) {
      await notify({
        user: donorId,
        role: 'donor',
        type: 'request_delivered',
        message: `${donationTitle} was delivered`,
        link: '/donor/donation-history',
        actor: req.user._id,
      })
    }

    res.json(updated)
  } catch (error) {
    console.error('Deliver request error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

export default router