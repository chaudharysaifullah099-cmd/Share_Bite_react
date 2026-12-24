import express from 'express'
import mongoose from 'mongoose'
import User from '../models/User.js'
import Donation from '../models/Donation.js'
import DonationRequest from '../models/Request.js'
import { protect } from '../middleware/auth.js'
import { authorize } from '../middleware/role.js'
import { notify } from '../utils/notify.js'

const router = express.Router()

// Every route in this file is for admins only.
router.use(protect, authorize('admin'))

const roles = ['donor', 'receiver', 'volunteer', 'admin']
const manageableRoles = ['donor', 'receiver', 'volunteer']
const userStatuses = ['pending', 'verified', 'blocked']

// Escape special characters so a search like "a+b" cannot break the regex.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Turns [{ _id: 'donor', count: 2 }, ...] into { donor: 2, ... }
const toCounts = (rows) => Object.fromEntries(rows.map((row) => [row._id, row.count]))

// GET /api/admin/users  - ?role= ?status= ?search=
router.get('/users', async (req, res) => {
  try {
    const { role, status, search } = req.query
    const filter = {}

    const hasRole = typeof role === 'string' && roles.includes(role)
    const hasStatus = typeof status === 'string' && userStatuses.includes(status)

    if (hasRole && hasStatus) {
      filter.roles = { $elemMatch: { role, status } }
    } else if (hasRole) {
      filter['roles.role'] = role
    } else if (hasStatus) {
      filter['roles.status'] = status
    }

    if (typeof search === 'string' && search.trim()) {
      const pattern = { $regex: escapeRegex(search.trim()), $options: 'i' }
      filter.$or = [{ name: pattern }, { email: pattern }]
    }

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 })
    res.json(users)
  } catch (error) {
    console.error('Admin users error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

// PATCH /api/admin/users/:id  - set one role's status: pending | verified | blocked
router.patch('/users/:id', async (req, res) => {
  try {
    const { role, status } = req.body

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user id' })
    }
    if (typeof role !== 'string' || !manageableRoles.includes(role)) {
      return res.status(400).json({ message: 'Role must be donor, receiver or volunteer' })
    }
    if (typeof status !== 'string' || !userStatuses.includes(status)) {
      return res.status(400).json({ message: 'Status must be pending, verified or blocked' })
    }

    const user = await User.findById(req.params.id)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot change your own status' })
    }
    if (user.roles.some((entry) => entry.role === 'admin')) {
      return res.status(403).json({ message: 'Admin accounts cannot be changed here' })
    }

    const roleEntry = user.roles.find((entry) => entry.role === role)
    if (!roleEntry) {
      return res.status(404).json({ message: 'User does not have that role' })
    }

    roleEntry.status = status
    await user.save()

    const roleOverviewLinks = {
      donor: '/donor/overview',
      receiver: '/receiver/overview',
      volunteer: '/volunteer/overview',
      admin: '/admin/overview',
    }

    await notify({
      user: user._id,
      role,
      type: 'role_status_changed',
      message: `Your ${role} account is now ${status}`,
      link: roleOverviewLinks[role] || '/',
      email: true,
      actor: req.user._id,
    })

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      roles: user.roles.map((entry) => ({ role: entry.role, status: entry.status })),
    })
  } catch (error) {
    console.error('Admin update user error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/admin/donations  - all donations, every status (public list shows only Active)
router.get('/donations', async (req, res) => {
  try {
    const donations = await Donation.find()
      .sort({ createdAt: -1 })
      .populate('donor', 'name area')
    res.json(donations)
  } catch (error) {
    console.error('Admin donations error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/admin/requests  - all requests, ?status=
router.get('/requests', async (req, res) => {
  try {
    const { status } = req.query
    const filter = {}
    const statuses = ['Pending', 'Approved', 'Declined', 'Collected', 'Delivered']

    if (typeof status === 'string' && statuses.includes(status)) filter.status = status

    const requests = await DonationRequest.find(filter)
      .sort({ createdAt: -1 })
      .populate('donation', 'title place')
      .populate('receiver', 'name area')
      .populate('volunteer', 'name')
    res.json(requests)
  } catch (error) {
    console.error('Admin requests error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/admin/stats  - numbers for the overview cards
router.get('/stats', async (req, res) => {
  try {
    const [usersByRole, donationsByStatus, requestsByStatus, pendingRows, totalAccounts] =
      await Promise.all([
        User.aggregate([
          { $unwind: '$roles' },
          { $group: { _id: '$roles.role', count: { $sum: 1 } } },
        ]),
        Donation.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
        DonationRequest.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
        User.aggregate([
          { $unwind: '$roles' },
          { $match: { 'roles.status': 'pending', 'roles.role': { $ne: 'admin' } } },
          { $count: 'count' },
        ]),
        User.countDocuments(),
      ])

    const pendingVerification = pendingRows[0]?.count || 0

    res.json({
      users: toCounts(usersByRole),
      totalAccounts,
      donations: toCounts(donationsByStatus),
      requests: toCounts(requestsByStatus),
      pendingVerification,
    })
  } catch (error) {
    console.error('Admin stats error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
