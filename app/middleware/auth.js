const crypto = require('crypto')
const algorithm = 'aes-256-gcm'

function tokenKey() {
  return crypto.createHmac('sha256', process.env.JWT_SECRET)
    .update('token encryption v1')
    .digest()
}

module.exports = {
  /**
   * Checks is password matches
   * @param {string} password - password
   * @param {Object} user - user object
   * @returns {boolean}
   */
  async checkPassword(password, user) {
    return new Promise((resolve, reject) => {
      user.comparePassword(password, (err, isMatch) => {
        if (err) {
          reject(this.buildErrObject(422, err.message))
        }
        if (!isMatch) {
          resolve(false)
        }
        resolve(true)
      })
    })
  },

  /**
   * Encrypts text
   * @param {string} text - text to encrypt
   */
  encrypt(text) {
    const iv = crypto.randomBytes(12)
    const cipher = crypto.createCipheriv(algorithm, tokenKey(), iv)
    const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()])
    return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('hex')
  },

  /**
   * Decrypts text
   * @param {string} text - text to decrypt
   */
  decrypt(text) {
    if (typeof text !== 'string' || text.length <= 56 || !/^(?:[0-9a-f]{2})+$/i.test(text)) {
      return null
    }
    const token = Buffer.from(text, 'hex')
    try {
      const decipher = crypto.createDecipheriv(algorithm, tokenKey(), token.subarray(0, 12))
      decipher.setAuthTag(token.subarray(12, 28))
      return Buffer.concat([decipher.update(token.subarray(28)), decipher.final()]).toString('utf8')
    } catch (error) {
      return null
    }
  }
}
