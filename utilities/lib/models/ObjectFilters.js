// Validator used when processing ArgObjectFilter

const defArrayModel = require('@eluvio/elv-js-helpers/ModelFactory/defArrayModel')
const defSealedObjModel = require('@eluvio/elv-js-helpers/ModelFactory/defSealedObjModel')
const NumberModel = require('@eluvio/elv-js-helpers/Model/NumberModel')
const StringModel = require('@eluvio/elv-js-helpers/Model/StringModel')

const PathStringModel = require('./PathStringModel')
/*

[
{
"key": "/public/name",
        "type": "cnt",
        "filter": "WITH CHILDREN"
}
]


* */


const OBJECT_FILTER_TYPES = [
  'cnt', // contains (:co:)
  'eq', // equals (:eq:)
  'gt', // greater than (:gt:)
  'gte', // greater than or equal to (:ge:)
  'lt', // less than (:lt:)
  'lte', // less than or equal to (:le:)
  'ncnt', // does not contain (:nc:)
  'neq' // not equal to (:ne:)
]
// NOTE: not yet supported by elv-client-js: 'in' (:in:) and 'not in' (:ni:)
// ALSO: does not support option 'filter_by_user': false nor 'latest_version_only': false

const FILTER_VALUE_TYPES = [NumberModel, StringModel]

// NOTE: the following are not supported by elv-client-js
//    :in: value is any of a comma-separated list, e.g. /type:in:episode,movie
//    :ni: value is none of a comma-separated list

const ObjectFilterModel = defSealedObjModel(
  'ObjectFilter',
  {
    key: PathStringModel,
    type: OBJECT_FILTER_TYPES,
    filter:FILTER_VALUE_TYPES
  })

const ObjectFiltersModel = defArrayModel('ObjectFilters', ObjectFilterModel)


module.exports = {
  OBJECT_FILTER_TYPES,
  FILTER_VALUE_TYPES,
  ObjectFilterModel,
  ObjectFiltersModel
}
