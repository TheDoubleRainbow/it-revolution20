const mongoose = require('mongoose')
const loadModels = require('../app/models')

module.exports = () => {
  mongoose.set('strictQuery', false)
  loadModels()

  return mongoose.connect(process.env.MONGO_URI).then(() => {
    if (process.env.NODE_ENV !== 'test') {
      console.log('*    Database: MongoDB')
      console.log('*    DB Connection: OK')
    }
    return mongoose.connection
  }).catch(error => {
    console.error('*    MongoDB connection failed:', error.name)
    throw error
  })
}
