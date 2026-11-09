'use strict'

// Local security backport of deepmerge 4.3.1. This deliberately rejects
// prototype-bearing keys before either merge loop writes to a destination.
const forbiddenKeys = new Set(['__proto__', 'constructor', 'prototype'])

function isMergeableObject(value) {
  return Boolean(value) && typeof value === 'object' && !isSpecial(value)
}

function isSpecial(value) {
  const stringValue = Object.prototype.toString.call(value)
  return stringValue === '[object RegExp]' || stringValue === '[object Date]' || isReactElement(value)
}

const canUseSymbol = typeof Symbol === 'function' && Symbol.for
const REACT_ELEMENT_TYPE = canUseSymbol ? Symbol.for('react.element') : 0xeac7

function isReactElement(value) {
  return value.$$typeof === REACT_ELEMENT_TYPE
}

function emptyTarget(value) {
  return Array.isArray(value) ? [] : {}
}

function cloneUnlessOtherwiseSpecified(value, options) {
  return options.clone !== false && options.isMergeableObject(value)
    ? deepmerge(emptyTarget(value), value, options)
    : value
}

function defaultArrayMerge(target, source, options) {
  return target.concat(source).map((element) => cloneUnlessOtherwiseSpecified(element, options))
}

function getMergeFunction(key, options) {
  if (!options.customMerge) return deepmerge
  const customMerge = options.customMerge(key)
  return typeof customMerge === 'function' ? customMerge : deepmerge
}

function getEnumerableOwnPropertySymbols(target) {
  return Object.getOwnPropertySymbols
    ? Object.getOwnPropertySymbols(target).filter((symbol) => Object.propertyIsEnumerable.call(target, symbol))
    : []
}

function getKeys(target) {
  return Object.keys(target).concat(getEnumerableOwnPropertySymbols(target))
}

function propertyIsOnObject(object, property) {
  try {
    return property in object
  } catch {
    return true
  }
}

function propertyIsUnsafe(target, key) {
  return forbiddenKeys.has(key) || (propertyIsOnObject(target, key)
    && !(Object.hasOwnProperty.call(target, key) && Object.propertyIsEnumerable.call(target, key)))
}

function setOwn(destination, key, value) {
  Object.defineProperty(destination, key, { configurable: true, enumerable: true, value, writable: true })
}

function mergeObject(target, source, options) {
  const destination = {}
  if (options.isMergeableObject(target)) {
    getKeys(target).forEach((key) => {
      if (!propertyIsUnsafe(target, key)) setOwn(destination, key, cloneUnlessOtherwiseSpecified(target[key], options))
    })
  }
  getKeys(source).forEach((key) => {
    if (propertyIsUnsafe(target, key)) return
    const value = propertyIsOnObject(target, key) && options.isMergeableObject(source[key])
      ? getMergeFunction(key, options)(target[key], source[key], options)
      : cloneUnlessOtherwiseSpecified(source[key], options)
    setOwn(destination, key, value)
  })
  return destination
}

function deepmerge(target, source, options) {
  const resolved = options || {}
  resolved.arrayMerge = resolved.arrayMerge || defaultArrayMerge
  resolved.isMergeableObject = resolved.isMergeableObject || isMergeableObject
  resolved.cloneUnlessOtherwiseSpecified = cloneUnlessOtherwiseSpecified
  if (Array.isArray(source) !== Array.isArray(target)) return cloneUnlessOtherwiseSpecified(source, resolved)
  return Array.isArray(source) ? resolved.arrayMerge(target, source, resolved) : mergeObject(target, source, resolved)
}

deepmerge.all = function deepmergeAll(array, options) {
  if (!Array.isArray(array)) throw new Error('first argument should be an array')
  return array.reduce((previous, next) => deepmerge(previous, next, options), {})
}

module.exports = deepmerge
