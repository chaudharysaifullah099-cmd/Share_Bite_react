import express from 'express'
import crypto from 'crypto'
import { protect } from '../middleware/auth.js'
import { authorize } from '../middleware/role.js'

const router = express.Router()

// GET /api/uploads/signature  (donor)
router.get('/signature', protect, authorize('donor'), (req, res) => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET

  if (!cloudName || !apiKey || !apiSecret) {
    return res.status(503).json({ message: 'Image upload is not configured' })
  }

  const timestamp = Math.floor(Date.now() / 1000)
  const folder = 'sharebite'
  const signature = crypto
    .createHash('sha1')
    .update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`)
    .digest('hex')

  return res.json({ cloudName, apiKey, timestamp, folder, signature })
})

export default router
