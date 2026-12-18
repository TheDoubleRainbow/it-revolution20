const assert = require('node:assert/strict')
const { test } = require('node:test')
const { encrypt, decrypt } = require('../app/middleware/auth')

test('tokens are authenticated and use a fresh nonce', () => {
  process.env.JWT_SECRET = 'test-fixture-secret'
  const first = encrypt('test token')
  assert.equal(decrypt(first), 'test token')
  assert.notEqual(encrypt('test token'), first)

  const replacement = first[0] === 'a' ? 'b' : 'a'
  assert.equal(decrypt(replacement + first.slice(1)), null)
})
