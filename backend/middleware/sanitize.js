// Removes keys that start with "$" or contain "." to block NoSQL injection.
// Applies to req.body, req.query and req.params.
function clean(value) {
  if (Array.isArray(value)) {
    for (const item of value) clean(item)
    return value
  }
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        delete value[key]
      } else {
        clean(value[key])
      }
    }
  }
  return value
}

export default function sanitize(req, _res, next) {
  if (req.body) clean(req.body)
  if (req.query) clean(req.query)
  if (req.params) clean(req.params)
  next()
}
