// Validator for metadata paths /...

const {
  BasicModel,
  TypedArrayNonEmpty
} = require('./Models')

const RegExMetadataPath = /^\/.+$/

const MetadataPathModel = BasicModel(String).assert(function matchesRegex(str) {
  return RegExMetadataPath.exec(str) !== null
}).as('MetadataPath')

const MetadataPathArrayModel = TypedArrayNonEmpty(MetadataPathModel)

module.exports = {
  MetadataPathArrayModel,
  MetadataPathModel
}
