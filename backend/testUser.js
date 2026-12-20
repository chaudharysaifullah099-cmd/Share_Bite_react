import 'dotenv/config'
import mongoose from 'mongoose'
import connectDB from './config/db.js'
import User from './models/User.js'

// Temporary test: saves one user so the "users" collection appears in Atlas.
// The password here is NOT real. Real passwords will be hashed in the register route.
const run = async () => {
  await connectDB()

  const user = await User.create({
    name: 'Test Donor',
    email: 'test@sharebite.pk',
    password: 'not-a-real-password',
    role: 'donor',
    phone: '+92 300 1234567',
    area: 'Clifton',
  })

  console.log('User created with id:', user._id.toString())
  await mongoose.disconnect()
}

run().catch(async (error) => {
  console.error('Test failed:', error.message)
  await mongoose.disconnect()
  process.exit(1)
})