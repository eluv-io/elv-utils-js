// Scan objects in library, optionally retrieving a metadata path from each
const isUndefined = require('@eluvio/elv-js-helpers/Boolean/isUndefined')

const {ModOpt, NewOpt} = require('./lib/options')

const Utility = require('./lib/Utility')

const ArgLibraryId = require('./lib/concerns/ArgLibraryId')
const ArgObjectFilters = require('./lib/concerns/args/ArgObjectFilters')
const ArgOutfile = require('./lib/concerns/ArgOutfile')
const Logger = require('./lib/concerns/Logger')
const Metadata = require('./lib/concerns/Metadata')
const {MetadataPathModel} = require('./lib/models/MetadataPath')

class LibraryScanObjects extends Utility {
  static blueprint() {
    return {
      concerns: [Logger, ArgLibraryId, ArgObjectFilters, ArgOutfile, Metadata],
      options: [
        ModOpt('libraryId', {demand: true}),
        ModOpt('outfile', {demand: true}),
        NewOpt('field', {
          coerce: MetadataPathModel,
          descTemplate: 'Path for metadata to include besides /public/name',
          string: true,
          type: 'string'
        }),
      ]
    }
  }

  async body() {
    const logger = this.logger
    // make sure we can read lib
    await this.concerns.ArgLibraryId.libInfo()
    const libraryId = this.args.libraryId

    const filter = this.concerns.ArgObjectFilters.asObject()

    const select = ['/public/name']

    // get list of objects
    const objectList = await this.concerns.ArgLibraryId.libObjectList(
      {
        filterOptions: {
          select,
          filter
        }
      }
    )

    // if there is a field requested, try to retrieve from each
    const field = this.args.field
    if (field) {
      const totalObjects = objectList.length
      let objNum = 1
      for (const obj of objectList) {
        const objectId = obj.objectId
        process.stdout.write(`${objNum}/${totalObjects} `)
        try {
          obj.metadata ||= {}
          const metadata = await this.concerns.Metadata.get({
            libraryId,
            objectId,
            subtree: field
          })
          obj.metadata[field] = isUndefined(metadata)
            ? '### ERROR: METADATA PATH NOT FOUND'
            : metadata
        } catch (e) {
          console.log(`### ERROR: ${e.message}`)
          obj.metadata[field] = `### ERROR: ${e.message}`
        }
        objNum += 1
      }
    }

    logger.data('objectList', objectList)
    if (this.args.outfile) {
      this.concerns.ArgOutfile.writeJson({obj: objectList})
    } else {
      this.logger.logObject(objectList)
    }
  }

  header() {
    return `Scan objects from  library ${this.args.libraryId}`
  }

}

if (require.main === module) {
  Utility.cmdLineInvoke(LibraryScanObjects)
} else {
  module.exports = LibraryScanObjects
}
