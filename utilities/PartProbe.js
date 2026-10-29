'use strict'
// Probe part in object for media structure

const {fabricItemDesc} = require('./lib/helpers')
const {ModOpt} = require('./lib/options')
const Utility = require('./lib/Utility')

const ArgPartHash = require('./lib/concerns/args/ArgPartHash')
const ArgOutfile = require('./lib/concerns/ArgOutfile')
const Client = require('./lib/concerns/Client')
const ExistLibOrObjOrVerOrDft = require('./lib/concerns/kits/ExistLibOrObjOrVerOrDft')

class PartProbe extends Utility {
  static blueprint() {
    return {
      concerns: [Client, ExistLibOrObjOrVerOrDft, ArgPartHash, ArgOutfile],
      options: [
        ModOpt('partHash', {
          demand: true,
          X: 'to probe'
        })
      ]
    }
  }

  async body() {
    const {outfile, partHash} = this.args
    const client = await this.concerns.Client.get()

    const {libraryId, objectId, versionHash, writeToken} = await this.concerns.ExistLibOrObjOrVerOrDft.argsProc()

    const {data, errors, warnings} = await client.CallBitcodeMethod({
      constant: true,
      libraryId,
      method: `/media/parts/${partHash}/probe`,
      objectId,
      versionHash,
      writeToken
      // queryParams: {response_log_level: logLevel}
    })

    if(outfile) {
      this.concerns.ArgOutfile.writeJson(data)
    } else {
      this.logger.logObject(data)
    }
    this.logger.data('part_probe', data)
    this.logger.errorsAndWarnings({errors, warnings})
  }

  header() {
    return `Probe part in ${fabricItemDesc(this.args)} to get media info...`
  }
}

if(require.main === module) {
  Utility.cmdLineInvoke(PartProbe)
} else {
  module.exports = PartProbe
}
