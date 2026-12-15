const { createClient } = require('redis')
const { ExpeditiousEngine } = require('expeditious')
const withCallback = require('../app/middleware/with-callback')

module.exports = () => {
  const client = createClient({
    disableOfflineQueue: true,
    socket: {
      host: process.env.REDIS_HOST || '127.0.0.1',
      port: Number(process.env.REDIS_PORT || 6379),
    },
  })
  client.on('error', () => console.error('Redis cache unavailable'))
  client.connect().catch(() => console.error('Could not connect to Redis cache'))

  const engine = Object.create(ExpeditiousEngine.prototype)
  const batches = namespace => client.scanIterator({ MATCH: namespace + ':*', COUNT: 100 })
  engine.set = (key, value, ttl, callback) =>
    withCallback(client.set(key, value, { expiration: { type: 'PX', value: ttl } }), callback)
  engine.get = (key, callback) => withCallback(client.get(key), callback)
  engine.del = (key, callback) => withCallback(client.del(key), callback)
  engine.ttl = (key, callback) =>
    withCallback(client.pTTL(key).then(ttl => ttl < 0 ? null : ttl), callback)
  engine.keys = (namespace, callback) => withCallback((async () => {
    const keys = []
    for await (const batch of batches(namespace)) keys.push(...batch)
    return keys
  })(), callback)
  engine.flush = (namespace, callback) => withCallback((async () => {
    for await (const batch of batches(namespace)) {
      if (batch.length) await client.unlink(batch)
    }
  })(), callback)
  return engine
}
