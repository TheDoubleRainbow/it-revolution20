require('dotenv-safe').config()
const { mongo } = require('mongoose')
const users = require('./data/1.users/user')
const cities = require('./data/2.cities/city')

async function seed() {
  const client = new mongo.MongoClient(process.env.MONGO_URI)
  try {
    await client.connect()
    const database = client.db()
    await database.collection('users').insertMany(users)
    await database.collection('cities').insertMany(cities)
    console.log('Seed complete!')
  } finally {
    await client.close()
  }
}

seed().catch(error => {
  console.error('Seed failed:', error.name)
  process.exitCode = 1
})
