'use strict'

const {NewOpt} = require('../../options')
// const PartHashModel = require('../../models/PartHashModel')

const blueprint = {
  name: 'ArgPartHash',
  options: [
    NewOpt('partHash', {
      descTemplate: 'Part hash{X}',
      // coerce: PartHashModel,
      type: 'string'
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
