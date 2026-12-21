import mongoose from 'mongoose'

const requestSchema = new mongoose.Schema(
  {
    // Which donation is being asked for.
    donation: { type: mongoose.Schema.Types.ObjectId, ref: 'Donation', required: true },
    // The receiver who asked for it.
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // The volunteer who will pick up and deliver it (empty until one accepts).
    volunteer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Declined', 'Collected', 'Delivered'],
      default: 'Pending',
    },
    note: { type: String, default: '', trim: true },
  },
  { timestamps: true }
)

requestSchema.index({ donation: 1, receiver: 1 })
requestSchema.index({ status: 1, volunteer: 1, createdAt: -1 })
requestSchema.index({ receiver: 1, status: 1, createdAt: -1 })

// Mongoose will create a collection named "requests" from this model.
const Request = mongoose.model('Request', requestSchema)

export default Request