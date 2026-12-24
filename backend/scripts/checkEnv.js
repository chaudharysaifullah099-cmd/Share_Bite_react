import 'dotenv/config'

const vars = [
  'MONGO_URI',
  'JWT_SECRET',
  'CLIENT_ORIGIN',
  'PORT',
  'ADMIN_EMAIL',
  'ADMIN_PASSWORD',
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_USER',
  'SMTP_PASS',
  'MAIL_FROM',
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
  'NODE_ENV',
]

function status(name) {
  const value = process.env[name]
  if (!value || !String(value).trim()) return 'missing'
  if (name === 'JWT_SECRET') {
    return String(value).length >= 32 ? 'set' : 'too short'
  }
  return 'set'
}

const results = {}
for (const name of vars) {
  results[name] = status(name)
  console.log(`${name}: ${results[name]}`)
}

const serverCanStart =
  results.MONGO_URI === 'set' &&
  results.JWT_SECRET === 'set' &&
  results.CLIENT_ORIGIN === 'set'

const emailEnabled = results.SMTP_HOST === 'set'
const photoUploadEnabled =
  results.CLOUDINARY_CLOUD_NAME === 'set' &&
  results.CLOUDINARY_API_KEY === 'set' &&
  results.CLOUDINARY_API_SECRET === 'set'
const adminSeedPossible = results.ADMIN_EMAIL === 'set' && results.ADMIN_PASSWORD === 'set'

console.log('')
console.log(`Server can start: ${serverCanStart ? 'yes' : 'no'}`)
console.log(`Email enabled: ${emailEnabled ? 'yes' : 'no'}`)
console.log(`Photo upload enabled: ${photoUploadEnabled ? 'yes' : 'no'}`)
console.log(`Admin seed possible: ${adminSeedPossible ? 'yes' : 'no'}`)
