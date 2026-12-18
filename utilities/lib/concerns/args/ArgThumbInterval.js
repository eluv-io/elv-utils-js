const PositiveIntModel = require('@eluvio/elv-js-helpers/Model/PositiveIntModel')

const {NewOpt} = require('../../options')

const blueprint = {
  name: 'ArgThumbInterval',
  options: [
    NewOpt('thumbIntervals', {
      descTemplate: 'Number of frames to increment to reach next thumbnail',
      coerce: PositiveIntModel,
      type: 'number'
    })
  ]
}

const New = () => {
  // instance interface
  return {}
}

module.exports = {
  blueprint,
  New
}
