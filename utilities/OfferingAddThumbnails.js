// thumbnails/create

const {ModOpt, NewOpt} = require('./lib/options')
const Utility = require('./lib/Utility')

const Client = require('./lib/concerns/Client')
const ExistObjOrDft = require('./lib/concerns/kits/ExistObjOrDft')
const Logger = require('./lib/concerns/Logger')
const ArgOfferingKey = require('./lib/concerns/args/ArgOfferingKey')
const ArgStreamKey = require('./lib/concerns/ArgStreamKey')
const ArgThumbCols = require('./lib/concerns/args/ArgThumbCols')
const ArgThumbInterval = require('./lib/concerns/args/ArgThumbInterval')
const ArgThumbRows = require('./lib/concerns/args/ArgThumbRows')
const PositiveIntModel = require('@eluvio/elv-js-helpers/Model/PositiveIntModel')
const {throwError, seconds} = require('./lib/helpers')

class OfferingAddThumbnails extends Utility {
  static blueprint() {
    return {
      concerns: [Logger, ExistObjOrDft, Client, ArgOfferingKey, ArgStreamKey, ArgThumbCols, ArgThumbInterval, ArgThumbRows],
      options: [
        ModOpt('writeToken', {forX: 'offering'}),
        ModOpt('objectId', {forX: 'offering'}),
        ModOpt('libraryId', {forX: 'offering'}),
        ModOpt('streamKey', {X: 'to generate thumbnails from'}),
        NewOpt('targetThumbCount', {
          descTemplate: 'Number of thumbnails to create',
          coerce: PositiveIntModel,
          type: 'number'
        }),
        NewOpt('thumbHeight', {
          descTemplate: 'Thumbnail height in pixels',
          coerce: PositiveIntModel,
          type: 'number'
        })
      ]
    }
  }

  async body() {
    const client = await this.concerns.Client.get()
    const logger = this.logger

    let {libraryId, objectId, writeToken, offeringKey, streamKey, targetThumbCount, thumbCols, thumbHeight, thumbInterval, thumbRows} = await this.concerns.ExistObjOrDft.argsProc()
    const writeTokenSupplied = !!writeToken

    if (!writeTokenSupplied) writeToken = (await this.concerns.Edit.getWriteToken({libraryId, objectId})).writeToken

    const reply = await client.CallBitcodeMethod({
      writeToken,
      objectId,
      libraryId,
      method: '/media/thumbnails/create',
      constant: false, // needs to be a POST, it modifies object
      body: {
        async: true,
        offeringKey,
        playout_stream_key: streamKey,
        target_thumb_count: targetThumbCount || 100,
        thumb_cols: thumbCols,
        thumb_height: thumbHeight || -1,
        thumb_interval: thumbInterval,
        thumb_rows: thumbRows
      }
    })
    const {errors, warnings} = reply
    logger.errorsAndWarnings({errors, warnings})

    const lroID = reply.data
    if (!lroID) throwError('No Lro ID received')

    // wait until LRO is done
    // /call/media/thumbnails/status/{LRO_HANDLE}
    let done = false
    let failed = false

    while (!done && !failed) {
      const lroStatus = await client.CallBitcodeMethod({
        writeToken,
        objectId,
        libraryId,
        method: `/media/thumbnails/status/${lroID}`,
        constant: true
      })

      const runState = lroStatus.data?.custom?.run_state
      if (runState === 'finished') {
        done = true
      } else if (runState === 'failed') {
        failed = true
        logger.error(JSON.stringify(lroStatus, null, 2))
      } else {
        const progress = Math.round((lroStatus.data?.custom?.progress?.percentage || 0)*100)/100
        logger.log(`run state: ${runState}, progress: ${progress}%`)
        logger.log('waiting 5 seconds...')
        await seconds(5)
      }
    }

    if (failed) throwError('Operation failed')

    // finalize if token not supplied
    if (writeTokenSupplied) {
      logger.log('Write token NOT finalized')
    } else {
      const newHash = await this.concerns.Edit.finalize({
        commitMessage: `Generate thumbnail/storyboard stream for offering '${offeringKey}'`,
        libraryId,
        objectId,
        writeToken
      })

      logger.data('version_hash', newHash)
      logger.log('New version hash: ' + newHash)
    }
  }

  header() {
    return `Generate thumbnail/storyboard stream for offering '${this.args.offeringKey}'`
  }
}

if (require.main === module) {
  Utility.cmdLineInvoke(OfferingAddThumbnails)
} else {
  module.exports = OfferingAddThumbnails
}
