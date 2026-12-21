import 'dotenv/config'
import mongoose from 'mongoose'
import connectDB from './config/db.js'
import User from './models/User.js'
import Donation from './models/Donation.js'
import Request from './models/Request.js'

const run = async () => {
  await connectDB()

  const db = mongoose.connection.db
  const existing = await db.listCollections({}, { nameOnly: true }).toArray()
  const existingNames = new Set(existing.map((collection) => collection.name))

  const models = [User, Donation, Request]

  for (const model of models) {
    if (!existingNames.has(model.collection.collectionName)) {
      await db.createCollection(model.collection.collectionName)
      console.log(`Created collection: ${model.collection.collectionName}`)
    } else {
      console.log(`Collection already exists: ${model.collection.collectionName}`)
    }

    await model.syncIndexes()
  }

  console.log('MongoDB collections and indexes are ready')
  await mongoose.disconnect()
}

run().catch(async (error) => {
  console.error('Collection setup failed:', error.message)
  await mongoose.disconnect()
  process.exit(1)
})
