import mongoose from 'mongoose'

const donationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Bakery', 'Prepared Meals', 'Produce'],
      required: true,
    },
    quantity: { type: String, required: true, trim: true },
    pickup: { type: String, required: true, trim: true },
    place: { type: String, required: true, trim: true },
    km: { type: Number, min: 0, default: 0 },
    img: { type: String, default: '/images/card1.jpg' },
    lat: { type: Number, min: -90, max: 90 },
    lng: { type: Number, min: -180, max: 180 },
    description: { type: String, default: '', trim: true },
    status: { type: String, enum: ['Active', 'Collected'], default: 'Active' },
    // Which user (donor) created this donation.
    donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
)

donationSchema.index({ status: 1, category: 1, createdAt: -1 })
donationSchema.index({ donor: 1, status: 1, createdAt: -1 })

// Mongoose will create a collection named "donations" from this model.
const Donation = mongoose.model('Donation', donationSchema)

export default Donation