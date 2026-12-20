import jwt from 'jsonwebtoken'
import User from '../models/User.js'

// protect: only logged-in users can pass. It reads the token from the
// "Authorization: Bearer <token>" header and puts the user in req.user.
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
    if (user.status === 'blocked') {
      return res.status(403).json({ message: 'Your account has been blocked' })
    }

    req.user = user
    next()
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' })
  }
}