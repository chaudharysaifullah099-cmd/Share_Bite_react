import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import { rateLimit } from 'express-rate-limit'
import User from '../models/User.js'
import { protect } from '../middleware/auth.js'
import { sendMail } from '../utils/mailer.js'
import { notify } from '../utils/notify.js'

const router = express.Router()

const allowedRoles = ['donor', 'receiver', 'volunteer', 'admin']
const selfAssignableRoles = ['donor', 'receiver', 'volunteer']

const toUserResponse = (user, activeRole) => {
  const roleEntry = (user.roles || []).find((entry) => entry.role === activeRole)
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    area: user.area || '',
    role: activeRole,
    status: roleEntry ? roleEntry.status : 'pending',
    roles: (user.roles || []).map((entry) => ({ role: entry.role, status: entry.status })),
  }
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, area } = req.body

    if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' })
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      return res.status(400).json({ message: 'Password must be at least 8 characters and include a letter and a number' })
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() })
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists. Please log in.' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      phone: typeof phone === 'string' ? phone.trim() : undefined,
      area: typeof area === 'string' ? area.trim() : undefined,
      roles: [],
    })

    return res.status(201).json({
      message: 'Registered successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    })
  } catch (error) {
    console.error('Register error:', error.message)
    return res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body

    if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Email and password are required' })
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() })
    const passwordOk = user ? await bcrypt.compare(password, user.password) : false
    if (!user || !passwordOk) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    let activeRole = role
    if (!activeRole) {
      if (user.roles.length === 1) {
        activeRole = user.roles[0].role
      } else {
        return res.status(400).json({ message: 'Please choose a role to log in as' })
      }
    }

    if (typeof activeRole !== 'string' || !allowedRoles.includes(activeRole)) {
      return res.status(400).json({ message: 'Invalid role' })
    }

    let roleEntry = user.roles.find((entry) => entry.role === activeRole)
    if (!roleEntry) {
      if (!selfAssignableRoles.includes(activeRole)) {
        return res.status(403).json({ message: 'This account does not have that role' })
      }
      const hasAdminRole = user.roles.some((entry) => entry.role === 'admin')
      if (hasAdminRole) {
        return res.status(403).json({ message: 'This account does not have that role' })
      }
      user.roles.push({ role: activeRole })
      await user.save()
      roleEntry = user.roles.find((entry) => entry.role === activeRole)

      const adminLinks = {
        donor: '/admin/donor-verification',
        receiver: '/admin/receiver-verification',
        volunteer: '/admin/volunteer-management',
      }
      const admins = await User.find({ 'roles.role': 'admin' }).select('_id')
      await Promise.all(
        admins.map((admin) =>
          notify({
            user: admin._id,
            role: 'admin',
            type: 'role_requested',
            message: `${user.name} wants to become a ${activeRole}`,
            link: adminLinks[activeRole] || '/admin/user-management',
            actor: user._id,
          })
        )
      )
    }

    if (roleEntry.status === 'blocked') {
      return res.status(403).json({ message: `Your ${activeRole} account has been blocked` })
    }

    const token = jwt.sign(
      { id: user._id, role: activeRole },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    return res.json({
      token,
      user: toUserResponse(user, activeRole),
    })
  } catch (error) {
    console.error('Login error:', error.message)
    return res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/auth/me  (needs a valid token)
router.get('/me', protect, (req, res) => {
  const user = req.user
  return res.json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      area: user.area || '',
      role: user.role,
      status: user.status,
      roles: (user.roles || []).map((entry) => ({ role: entry.role, status: entry.status })),
    },
  })
})

const skipRateLimitForE2E = () =>
  process.env.NODE_ENV !== 'production' && process.env.E2E_SKIP_RATE_LIMIT === 'true'

const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests, please try again later.' },
  skip: skipRateLimitForE2E,
})

const resetPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests, please try again later.' },
  skip: skipRateLimitForE2E,
})

const hashResetToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex')

const passwordRuleMessage = 'Password must be at least 8 characters and include a letter and a number'
const isStrongPassword = (password) =>
  typeof password === 'string' && password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password)

// POST /api/auth/forgot-password
router.post('/forgot-password', forgotPasswordLimiter, async (req, res) => {
  const genericMessage = { message: 'If an account with that email exists, a reset link has been sent.' }
  try {
    const { email } = req.body || {}
    if (typeof email !== 'string' || !email.trim()) {
      return res.status(200).json(genericMessage)
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() })
    if (user) {
      const token = crypto.randomBytes(32).toString('hex')
      user.resetPasswordToken = hashResetToken(token)
      user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000)
      await user.save()

      const clientOrigin = (process.env.CLIENT_ORIGIN || '')
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean)[0] || 'http://localhost:5173'
      const resetLink = `${clientOrigin}/reset-password/${token}`

      await sendMail({
        to: user.email,
        subject: 'Reset your ShareBite password',
        text: `You asked to reset your ShareBite password.\n\nReset link (valid for 1 hour): ${resetLink}\n\nIf you did not ask for this, you can ignore this email.`,
        html: `<p>You asked to reset your ShareBite password.</p><p><a href="${resetLink}">Reset your password</a> (valid for 1 hour)</p><p>If you did not ask for this, you can ignore this email.</p>`,
      })
    }

    return res.status(200).json(genericMessage)
  } catch (error) {
    console.error('Forgot password error:', error.message)
    return res.status(200).json(genericMessage)
  }
})

// PUT /api/auth/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, phone, area } = req.body || {}

    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 60) {
      return res.status(400).json({ message: 'Name must be between 2 and 60 characters' })
    }
    if (phone !== undefined && phone !== '' && (typeof phone !== 'string' || !/^[\d\s+-]+$/.test(phone) || phone.length > 20)) {
      return res.status(400).json({ message: 'Phone can contain only digits, spaces, + and - (max 20 characters)' })
    }
    if (area !== undefined && area !== '' && (typeof area !== 'string' || area.trim().length > 60)) {
      return res.status(400).json({ message: 'Area must be 60 characters or less' })
    }

    const user = await User.findById(req.user._id)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    user.name = name.trim()
    user.phone = typeof phone === 'string' ? phone.trim() : ''
    user.area = typeof area === 'string' ? area.trim() : ''
    await user.save()

    const roleEntry = (user.roles || []).find((entry) => entry.role === req.user.role)
    return res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        area: user.area || '',
        role: req.user.role,
        status: roleEntry ? roleEntry.status : req.user.status,
        roles: (user.roles || []).map((entry) => ({ role: entry.role, status: entry.status })),
      },
    })
  } catch (error) {
    console.error('Update profile error:', error.message)
    return res.status(500).json({ message: 'Server error' })
  }
})

// PUT /api/auth/password
router.put('/password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {}

    if (typeof currentPassword !== 'string' || !currentPassword) {
      return res.status(400).json({ message: 'Current password is required' })
    }
    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({ message: passwordRuleMessage })
    }

    const user = await User.findById(req.user._id)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    const passwordOk = await bcrypt.compare(currentPassword, user.password)
    if (!passwordOk) {
      return res.status(400).json({ message: 'Current password is incorrect' })
    }

    user.password = await bcrypt.hash(newPassword, 10)
    user.passwordChangedAt = new Date()
    await user.save()

    // Issue the new token one second after the passwordChangedAt second boundary
    // so the middleware comparison (> decoded.iat) accepts it but rejects old tokens.
    const token = jwt.sign(
      { id: user._id, role: req.user.role, iat: Math.floor(Date.now() / 1000) + 1 },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    return res.json({ message: 'Password updated successfully.', token })
  } catch (error) {
    console.error('Change password error:', error.message)
    return res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/auth/reset-password
router.post('/reset-password', resetPasswordLimiter, async (req, res) => {
  try {
    const { token, password } = req.body || {}

    if (typeof token !== 'string' || !token) {
      return res.status(400).json({ message: 'This reset link is invalid or has expired.' })
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json({ message: passwordRuleMessage })
    }

    const hashedToken = hashResetToken(token)
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    })

    if (!user) {
      return res.status(400).json({ message: 'This reset link is invalid or has expired.' })
    }

    user.password = await bcrypt.hash(password, 10)
    user.resetPasswordToken = undefined
    user.resetPasswordExpires = undefined
    user.passwordChangedAt = new Date()
    await user.save()

    return res.status(200).json({ message: 'Password updated. Please log in.' })
  } catch (error) {
    console.error('Reset password error:', error.message)
    return res.status(500).json({ message: 'Server error' })
  }
})

export default router
