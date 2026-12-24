import 'dotenv/config'
import mongoose from 'mongoose'
import User from '../models/User.js'
import Donation from '../models/Donation.js'
import DonationRequest from '../models/Request.js'
import Notification from '../models/Notification.js'

const confirm = process.argv.includes('--confirm')

if (!process.env.MONGO_URI) {
  console.error('MONGO_URI is missing. Set it in backend/.env before running this script.')
  process.exit(1)
}

await mongoose.connect(process.env.MONGO_URI)

try {
  const adminEmail = (process.env.ADMIN_EMAIL || '').toLowerCase().trim()
  const demoUsers = await User.find({
    $or: [
      { email: { $regex: /@example\.com$/i } },
      { email: { $regex: /@sharebite\.test$/i } },
    ],
  }).select('_id email roles')

  const targets = demoUsers.filter((user) => {
    const email = String(user.email || '').toLowerCase()
    if (adminEmail && email === adminEmail) return false
    if ((user.roles || []).some((entry) => entry.role === 'admin')) return false
    return true
  })

  const userIds = targets.map((u) => u._id)
  const donations = await Donation.find({ donor: { $in: userIds } }).select('_id')
  const donationIds = donations.map((d) => d._id)
  const requests = await DonationRequest.find({
    $or: [
      { receiver: { $in: userIds } },
      { volunteer: { $in: userIds } },
      { donation: { $in: donationIds } },
    ],
  }).select('_id')
  const requestIds = requests.map((r) => r._id)
  const notificationCount = await Notification.countDocuments({ user: { $in: userIds } })

  console.log(`Mode: ${confirm ? 'CONFIRM (delete)' : 'DRY RUN (no changes)'}`)
  console.log(`Users matched: ${userIds.length}`)
  console.log(`Donations matched: ${donationIds.length}`)
  console.log(`Requests matched: ${requestIds.length}`)
  console.log(`Notifications matched: ${notificationCount}`)

  if (!confirm) {
    console.log('No data was deleted. Re-run with --confirm to delete these records.')
    process.exit(0)
  }

  const notifResult = await Notification.deleteMany({ user: { $in: userIds } })
  const reqResult = await DonationRequest.deleteMany({ _id: { $in: requestIds } })
  const donResult = await Donation.deleteMany({ _id: { $in: donationIds } })
  const userResult = await User.deleteMany({ _id: { $in: userIds } })

  console.log('Deleted:')
  console.log(`- notifications: ${notifResult.deletedCount || 0}`)
  console.log(`- requests: ${reqResult.deletedCount || 0}`)
  console.log(`- donations: ${donResult.deletedCount || 0}`)
  console.log(`- users: ${userResult.deletedCount || 0}`)
} finally {
  await mongoose.disconnect()
}
