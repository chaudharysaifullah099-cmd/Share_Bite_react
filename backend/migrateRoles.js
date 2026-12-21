import 'dotenv/config'
import mongoose from 'mongoose'
import connectDB from './config/db.js'
import User from './models/User.js'

const run = async () => {
  await connectDB()

  const before = await User.countDocuments()
  const result = await User.collection.updateMany(
    { roles: { $exists: false }, role: { $exists: true } },
    [
      {
        $set: {
          roles: [
            {
              role: '$role',
              status: { $ifNull: ['$status', 'pending'] },
            },
          ],
        },
      },
      { $unset: ['role', 'status'] },
    ]
  )

  const total = await User.countDocuments()
  console.log(`Migration complete. Converted users: ${result.modifiedCount}. Total users: ${total}. (before: ${before})`)

  await mongoose.disconnect()
}

run().catch(async (error) => {
  console.error('Migration failed:', error.message)
  try {
    await mongoose.disconnect()
  } catch {
    // ignore disconnect errors
  }
  process.exit(1)
})
