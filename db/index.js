import { MongoClient } from 'mongodb'
import dotenv from 'dotenv'

dotenv.config()

const uri = process.env.MONGO_URI || 'url'

const client = new MongoClient(uri)

let dbConnection = null

async function connectToDatabase() {
  try {
    await client.connect()
    dbConnection = client.db()
    console.log('Connected successefuly to MongoDB')
  } catch (error) {
    console.error('Failed to connect to MongoDB', error)
    throw error
  }
}

function getDB() {
  if (!dbConnection) {
    throw new Error('Database not connected')
  }
  return dbConnection
}

export { connectToDatabase, getDB }
