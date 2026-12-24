import express from 'express'
import mongoose from 'mongoose'
import Notification from '../models/Notification.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

router.use(protect)

router.get('/', async (req, res) => {
  try {
    const filter = { user: req.user._id, role: req.user.role }
    const [notifications, unreadCount] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).limit(30),
      Notification.countDocuments({ ...filter, read: false }),
    ])
    return res.json({ notifications, unreadCount })
  } catch (error) {
    console.error('Notifications list error:', error.message)
    return res.status(500).json({ message: 'Server error' })
  }
})

router.patch('/read-all', async (req, res) => {
  try {
    await Notification.updateMany(
      { user: req.user._id, role: req.user.role, read: false },
      { $set: { read: true } }
    )
    return res.json({ message: 'Notifications marked as read' })
  } catch (error) {
    console.error('Notifications read-all error:', error.message)
    return res.status(500).json({ message: 'Server error' })
  }
})

router.patch('/:id/read', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid notification id' })
    }

    const notification = await Notification.findOne({ _id: req.params.id, user: req.user._id })
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' })
    }

    if (!notification.read) {
      notification.read = true
      await notification.save()
    }

    return res.json(notification)
  } catch (error) {
    console.error('Notification read error:', error.message)
    return res.status(500).json({ message: 'Server error' })
  }
})

export default router
