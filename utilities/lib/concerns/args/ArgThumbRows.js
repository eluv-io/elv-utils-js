const PositiveIntModel = require('@eluvio/elv-js-helpers/Model/PositiveIntModel')

const {NewOpt} = require('../../options')

const blueprint = {
  name: 'ArgThumbRows',
  options: [
    NewOpt('thumbRows', {
      descTemplate: 'Number of rows of thumbnails per storyboard image file',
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
