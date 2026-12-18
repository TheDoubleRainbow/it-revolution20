module.exports = (operation, callback) => {
  Promise.resolve(operation).then(
    result => callback(null, result),
    error => callback(error)
  )
}
