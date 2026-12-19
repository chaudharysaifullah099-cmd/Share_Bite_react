import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import connectDB from './config/db.js'

const app = express()

app.use(cors({ origin: process.env.CLIENT_ORIGIN }))
app.use(express.json())

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'ShareBite API is running' })
})

const PORT = process.env.PORT || 5000

// Connect to MongoDB first, then start the server.
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
  })
})