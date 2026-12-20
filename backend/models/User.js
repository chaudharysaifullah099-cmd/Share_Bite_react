import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['donor', 'receiver', 'volunteer', 'admin'],
      required: true,
    },
    phone: { type: String, trim: true },
    area: { type: String, trim: true },
    status: {
      type: String,
      enum: ['pending', 'verified', 'blocked'],
      default: 'pending',
    },
  },
  { timestamps: true }
)

// Mongoose will create a collection named "users" from this model.
const User = mongoose.model('User', userSchema)

export default User