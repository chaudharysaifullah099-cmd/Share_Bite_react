// authorize('admin') or authorize('donor', 'admin'): only these roles can pass.
// Always use it AFTER protect, because it needs req.user.
export const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'You do not have permission to do this' })
  }
  next()
}