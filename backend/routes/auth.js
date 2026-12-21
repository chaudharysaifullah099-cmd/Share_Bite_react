import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

// Admin cannot register from the public form (admin is created by a seed script).
const allowedRoles = ['donor', 'receiver', 'volunteer']

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, phone, area } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' })
    }
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Invalid email or password' })
    }
    // Role is selected at login. If a role is provided anyway, validate it.
    const selectedRole = role && allowedRoles.includes(role) ? role : 'donor'
    if (role && !allowedRoles.includes(role)) {
      return res.status(400).json({ message: 'Role must be donor, receiver or volunteer' })
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' })
    }

    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' })
    }

    // Never store the plain password: store the hash.
    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: selectedRole,
      phone,
      area,
    })

    res.status(201).json({
      message: 'Registered successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    })
  } catch (error) {
    console.error('Register error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body

    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Email and password are required' })
    }
    if (role && !allowedRoles.includes(role)) {
      return res.status(400).json({ message: 'Role must be donor, receiver or volunteer' })
    }

    const user = await User.findOne({ email: email.toLowerCase() })

    // Same message for "no such email" and "wrong password", so nobody can
    // find out which emails are registered.
    const passwordOk = user ? await bcrypt.compare(password, user.password) : false
    if (!user || !passwordOk) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    if (user.status === 'blocked') {
      return res.status(403).json({ message: 'Your account has been blocked' })
    }

    // Role selection happens at login. Switching role updates the same account
    // (one email = one account) instead of creating a duplicate.
    if (role && user.role !== 'admin' && user.role !== role) {
      user.role = role
      await user.save()
    }

    // The token proves who the user is. It expires in 7 days.
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    })
  } catch (error) {
    console.error('Login error:', error.message)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/auth/me  (needs a valid token)
router.get('/me', protect, (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      status: req.user.status,
    },
  })
})

export default router