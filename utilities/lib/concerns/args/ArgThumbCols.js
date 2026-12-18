const PositiveIntModel = require('@eluvio/elv-js-helpers/Model/PositiveIntModel')

const {NewOpt} = require('../../options')

const blueprint = {
  name: 'ArgThumbCols',
  options: [
    NewOpt('thumbCols', {
      descTemplate: 'Number of columns of thumbnails per storyboard image file',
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
