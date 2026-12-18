require('dotenv-safe').config()
const initMongo = require('./config/mongo')
const fs = require('fs')
const modelsPath = `./app/models`
const { removeExtensionFromFile } = require('./app/middleware/utils')

// Loop models path and loads every file as a model except index file
const models = fs.readdirSync(modelsPath).filter(file => {
  return removeExtensionFromFile(file) !== 'index'
})

const clean = async () => {
  const connection = await initMongo()
  try {
    await Promise.all(models.map(file => require(`./app/models/${file}`).deleteMany({})))
    console.log('Cleanup complete!')
  } finally {
    await connection.close()
  }
}

clean().catch(error => {
  console.error('Cleanup failed:', error.name)
  process.exitCode = 1
})
