'use strict'
// Download part from object

const {fabricItemDesc} = require('./lib/helpers')
const {ModOpt} = require('./lib/options')
const Utility = require('./lib/Utility')

const ArgPartHash = require('./lib/concerns/args/ArgPartHash')
const ArgOutfile = require('./lib/concerns/ArgOutfile')
const Client = require('./lib/concerns/Client')
const ExistLibOrObjOrVerOrDft = require('./lib/concerns/kits/ExistLibOrObjOrVerOrDft')
const fs = require('fs')
const path = require('path')

class PartDownload extends Utility {
  static blueprint() {
    return {
      concerns: [Client, ExistLibOrObjOrVerOrDft, ArgPartHash, ArgOutfile],
      options: [
        ModOpt('partHash', {
          demand: true,
          X: 'to download'
        })
      ]
    }
  }

  async body() {
    const logger = this.logger
    const {outfile, partHash} = this.args
    const client = await this.concerns.Client.get()

    const {libraryId, objectId, versionHash, writeToken} = await this.concerns.ExistLibOrObjOrVerOrDft.argsProc()

    const destPath = path.resolve(outfile || `${partHash}.bin`)
    if (fs.existsSync(destPath)) throw Error(`'${destPath}' already exists.`)
    const destFileName = path.basename(destPath)

    const callback = ({bytesFinished,  bytesTotal, chunk}) => {
      logger.log(`${destFileName}: ${Math.round(100 * bytesFinished/(bytesTotal || 1))}%`)
      fs.appendFileSync(destPath, Buffer.from(chunk))
    }

    await client.DownloadPart({
      callback,
      chunked: true,
      chunkSize: 1000000,
      libraryId,
      objectId,
      partHash,
      versionHash,
      writeToken
    })

  }

  header() {
    return `Download part from ${fabricItemDesc(this.args)}...`
  }
}

if(require.main === module) {
  Utility.cmdLineInvoke(PartDownload)
} else {
  module.exports = PartDownload
}
