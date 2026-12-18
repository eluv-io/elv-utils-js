'use strict'

const {ObjectFiltersModel} = require('../../models/ObjectFilters')

const {NewOpt} = require('../../options')

const JSON = require('../JSON')

const blueprint = {
  name: 'ArgObjectFilters',
  concerns: [JSON],
  options: [
    NewOpt('objectFilters', {
      descTemplate: 'Either a JSON string or the path to a JSON file containing the metadata filters',
      type: 'string'
    })
  ]
}

const New = context => {
  const argObjectFilter = context.args.objectFilters

  // convert --metadata argument to object (either literal JSON or filePath)
  const asObject = () => argObjectFilter
    ? ObjectFiltersModel(context.concerns.JSON.parseStringOrFile({strOrPath: argObjectFilter}))
    : null

  // instance interface
  return {
    asObject
  }
}

module.exports = {
  blueprint,
  New
}
