import 'dotenv/config'
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import connectDB from './config/db.js'
import User from './models/User.js'
import Donation from './models/Donation.js'

const seedDonations = async () => {
  try {
    await connectDB()

    const demoDonors = [
      {
        name: 'Ayesha Khan',
        email: 'ayesha@example.com',
        roles: [{ role: 'donor', status: 'verified' }],
        phone: '03001234567',
        area: 'Clifton',
      },
      {
        name: 'Bilal Ahmed',
        email: 'bilal@example.com',
        roles: [{ role: 'donor', status: 'verified' }],
        phone: '03007654321',
        area: 'Gulshan-e-Iqbal',
      },
    ]

    const donorsByEmail = {}

    for (const donor of demoDonors) {
      let user = await User.findOne({ email: donor.email })

      if (!user) {
        const hashedPassword = await bcrypt.hash('Test@1234', 10)
        user = await User.create({
          ...donor,
          password: hashedPassword,
        })
        console.log(`Created donor: ${donor.email}`)
      } else {
        console.log(`Donor already exists: ${donor.email}`)
      }

      donorsByEmail[donor.email] = user
    }

    const ayesha = donorsByEmail['ayesha@example.com']
    const bilal = donorsByEmail['bilal@example.com']

    await Donation.deleteMany({})

    const donations = [
      {
        title: 'Fresh naan & bread baskets',
        category: 'Bakery',
        quantity: '60 pieces',
        pickup: 'Today, 6:30 PM',
        place: 'Clifton',
        km: 1.9,
        img: '/images/card1.jpg',
        description: 'Freshly baked naan and assorted bread baskets, ready for pickup.',
        status: 'Active',
        donor: ayesha._id,
      },
      {
        title: 'Chicken biryani lunch boxes',
        category: 'Prepared Meals',
        quantity: '18 meals',
        pickup: 'Today, 8:00 PM',
        place: 'Gulshan-e-Iqbal',
        km: 4.0,
        img: '/images/card2.jpg',
        description: 'Warm chicken biryani lunch boxes packed for easy distribution.',
        status: 'Active',
        donor: bilal._id,
      },
      {
        title: 'Fresh sabzi crates',
        category: 'Produce',
        quantity: '8 crates',
        pickup: 'Tomorrow, 10:00 AM',
        place: 'Saddar',
        km: 5.0,
        img: '/images/card3.jpg',
        description: 'Mixed seasonal vegetables sorted in crates for community kitchens.',
        status: 'Active',
        donor: ayesha._id,
      },
      {
        title: 'Kinnow & orange boxes',
        category: 'Produce',
        quantity: '12 boxes',
        pickup: 'Tomorrow, 9:00 AM',
        place: 'PECHS',
        km: 6.4,
        img: '/images/card3.jpg',
        description: 'Fresh kinnow and oranges boxed for quick handover.',
        status: 'Active',
        donor: bilal._id,
      },
      {
        title: 'Family karahi & rice trays',
        category: 'Prepared Meals',
        quantity: '10 trays',
        pickup: 'Today, 7:45 PM',
        place: 'North Nazimabad',
        km: 10.0,
        img: '/images/card2.jpg',
        description: 'Family-size karahi and rice trays prepared for evening distribution.',
        status: 'Active',
        donor: ayesha._id,
      },
      {
        title: 'Morning bun & rusk selection',
        category: 'Bakery',
        quantity: '32 items',
        pickup: 'Today, 9:00 PM',
        place: 'DHA Phase 5',
        km: 3.5,
        img: '/images/card1.jpg',
        description: 'Assorted buns and rusks packed for a morning meal drive.',
        status: 'Active',
        donor: bilal._id,
      },
    ]

    await Donation.insertMany(donations)

    const userCount = await User.countDocuments()
    const donationCount = await Donation.countDocuments()

    console.log(`Users in database: ${userCount}`)
    console.log(`Donations in database: ${donationCount}`)
    console.log('Seed completed successfully')

    await mongoose.disconnect()
    process.exit(0)
  } catch (error) {
    console.error('Seed error:', error.message)
    try {
      await mongoose.disconnect()
    } catch {
      // ignore disconnect errors
    }
    process.exit(1)
  }
}

seedDonations()
