import mongoose from 'mongoose'

const roleEntrySchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['donor', 'receiver', 'volunteer', 'admin'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'verified', 'blocked'],
      default: 'pending',
    },
  },
  { _id: false }
)

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    phone: { type: String, trim: true },
    area: { type: String, trim: true },
    roles: { type: [roleEntrySchema], default: [] },
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
    passwordChangedAt: { type: Date },
  },
  { timestamps: true }
)

userSchema.index({ 'roles.role': 1, 'roles.status': 1 })
userSchema.index({ createdAt: -1 })

// Mongoose will create a collection named "users" from this model.
const User = mongoose.model('User', userSchema)

export default User