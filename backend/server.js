import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import connectDB from './config/db.js'
import authRoutes from './routes/auth.js'
import donationRoutes from './routes/donations.js'
import requestRoutes from './routes/requests.js'
import adminRoutes from './routes/admin.js'
import uploadsRoutes from './routes/uploads.js'
import notificationRoutes from './routes/notifications.js'
import sanitize from './middleware/sanitize.js'

const app = express()

// --- Startup checks (never print secret values) ---
const startupProblems = []
if (!process.env.MONGO_URI) startupProblems.push('MONGO_URI is missing')
if (!process.env.JWT_SECRET) {
  startupProblems.push('JWT_SECRET is missing')
} else if (process.env.JWT_SECRET.length < 32) {
  startupProblems.push('JWT_SECRET is too short (must be at least 32 characters)')
}
if (!process.env.CLIENT_ORIGIN) startupProblems.push('CLIENT_ORIGIN is missing')

const e2eSkipRateLimit = process.env.E2E_SKIP_RATE_LIMIT === 'true'
if (e2eSkipRateLimit && process.env.NODE_ENV === 'production') {
  console.error('Startup check failed:')
  console.error('- E2E_SKIP_RATE_LIMIT must not be enabled in production')
  process.exit(1)
}
if (e2eSkipRateLimit) {
  console.warn('Warning: E2E_SKIP_RATE_LIMIT is enabled. Rate limiting is skipped for local end-to-end testing only.')
}

if (startupProblems.length > 0) {
  console.error('Startup check failed:')
  for (const problem of startupProblems) console.error(`- ${problem}`)
  process.exit(1)
}

const allowedOrigins = process.env.CLIENT_ORIGIN
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

app.set('trust proxy', 1)
app.use(helmet())
app.use(cors({
  origin(origin, callback) {
    // Allow requests with no Origin header (curl/server-to-server).
    if (!origin) return callback(null, true)
    if (allowedOrigins.includes(origin)) return callback(null, true)
    return callback(new Error('Not allowed by CORS'))
  },
}))
app.use(express.json({ limit: '100kb' }))
app.use(sanitize)

const rateLimitMessage = { message: 'Too many requests, please try again later.' }

const skipRateLimitForE2E = () =>
  process.env.NODE_ENV !== 'production' && process.env.E2E_SKIP_RATE_LIMIT === 'true'

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitMessage,
  skip: skipRateLimitForE2E,
})

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitMessage,
  skip: skipRateLimitForE2E,
})

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitMessage,
  skip: (req) =>
    skipRateLimitForE2E() || req.path === '/auth/login' || req.path === '/auth/register',
})

app.get('/', (_req, res) => {
  res.json({ message: 'ShareBite API is running' })
})

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

// Specific auth limiters first, then general limiter for other /api routes.
app.use('/api/auth/login', loginLimiter)
app.use('/api/auth/register', registerLimiter)
app.use('/api', apiLimiter)

// API routes
app.use('/api/auth', authRoutes)
app.use('/api/donations', donationRoutes)
app.use('/api/requests', requestRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/uploads', uploadsRoutes)
app.use('/api/notifications', notificationRoutes)

// JSON 404 for unknown /api routes
app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

// Central error handler (never leak stack traces)
app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed' || (err instanceof SyntaxError && 'body' in err)) {
    return res.status(400).json({ message: 'Invalid JSON body' })
  }
  if (err?.message === 'Not allowed by CORS') {
    return res.status(403).json({ message: 'Origin not allowed' })
  }
  console.error('Unhandled error:', err?.message || 'Unknown error')
  return res.status(500).json({ message: 'Server error' })
})

const PORT = process.env.PORT || 5000

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
  })
})
