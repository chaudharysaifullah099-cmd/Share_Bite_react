import jwt from 'jsonwebtoken'
import User from '../models/User.js'

// protect: only logged-in users can pass. It reads the token from the
// "Authorization: Bearer <token>" header and puts the active role in req.user.
export const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization

    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Not logged in' })
    }

    const token = header.split(' ')[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Load the user fresh from the database (without the password).
    const user = await User.findById(decoded.id).select('-password')
    if (!user) {
      return res.status(401).json({ message: 'User no longer exists' })
    }

    if (user.passwordChangedAt && Math.floor(user.passwordChangedAt.getTime() / 1000) > decoded.iat) {
      return res.status(401).json({ message: 'Password was changed, please log in again' })
    }

    const activeRole = decoded.role
    const roleEntry = (user.roles || []).find((entry) => entry.role === activeRole)
    if (!roleEntry) {
      return res.status(401).json({ message: 'This role is no longer available' })
    }
    if (roleEntry.status === 'blocked') {
      return res.status(403).json({ message: `Your ${activeRole} account has been blocked` })
    }

    req.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      area: user.area || '',
      role: activeRole,
      status: roleEntry.status,
      roles: (user.roles || []).map((entry) => ({ role: entry.role, status: entry.status })),
    }
    next()
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' })
  }
}
