import 'dotenv/config'
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import connectDB from './config/db.js'
import User from './models/User.js'

// Creates the first admin account (admin cannot register from the website).
// Email and password come from .env: ADMIN_EMAIL and ADMIN_PASSWORD.
const run = async () => {
  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD

  if (!email || !password) {
    console.error('Add ADMIN_EMAIL and ADMIN_PASSWORD to .env first')
    process.exit(1)
  }
  if (password.length < 8) {
    console.error('ADMIN_PASSWORD must be at least 8 characters')
    process.exit(1)
  }

  await connectDB()

  const existing = await User.findOne({ email: email.toLowerCase() })

  if (existing) {
    console.log('An account with this email already exists, nothing changed')
  } else {
    await User.create({
      name: 'Platform Operations',
      email,
      password: await bcrypt.hash(password, 10),
      roles: [{ role: 'admin', status: 'verified' }],
    })
    console.log('Admin account created:', email.toLowerCase())
  }

  await mongoose.disconnect()
}

run().catch(async (error) => {
  console.error('Seed failed:', error.message)
  await mongoose.disconnect()
  process.exit(1)
})
