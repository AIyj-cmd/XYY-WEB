import { readFile } from 'node:fs/promises'

import ts from 'typescript'

function fail(message) {
  throw new Error(`gallery_catalog_invalid:${message}`)
}

function numberArgument(argument, label) {
  if (!ts.isNumericLiteral(argument)) fail(`${label}_must_be_numeric_literal`)
  const value = Number(argument.text)
  if (!Number.isSafeInteger(value) || value <= 0) fail(`${label}_must_be_positive_integer`)
  return value
}

function stringArgument(argument, label) {
  if (!ts.isStringLiteral(argument) || !argument.text) fail(`${label}_must_be_string_literal`)
  return argument.text
}

function findCatalogInitializer(sourceFile) {
  let initializer
  const visit = (node) => {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === 'galleryCatalog'
    ) {
      if (initializer) fail('galleryCatalog_declared_more_than_once')
      initializer = node.initializer
    }
    ts.forEachChild(node, visit)
  }
  ts.forEachChild(sourceFile, visit)
  let expression = initializer
  while (
    expression &&
    (ts.isAsExpression(expression) ||
      ts.isSatisfiesExpression(expression) ||
      ts.isParenthesizedExpression(expression) ||
      ts.isTypeAssertionExpression(expression))
  ) {
    expression = expression.expression
  }
  const ordered =
    expression &&
    ts.isCallExpression(expression) &&
    ts.isIdentifier(expression.expression) &&
    expression.expression.text === 'inCatalogOrder' &&
    expression.arguments.length === 1
  if (ordered) expression = expression.arguments[0]
  if (!expression || !ts.isArrayLiteralExpression(expression))
    fail('galleryCatalog_must_be_array_literal')
  return { elements: expression.elements, ordered }
}

export function parseGalleryCatalog(source, fileName = 'gallery-catalog.ts') {
  const sourceFile = ts.createSourceFile(
    fileName,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS
  )
  if (sourceFile.parseDiagnostics.length) fail('typescript_parse_error')
  const { elements, ordered } = findCatalogInitializer(sourceFile)
  if (!elements.length) fail('galleryCatalog_must_not_be_empty')
  const identifiers = new Set()

  const entries = elements.flatMap((element, index) => {
    const grouped = ordered && ts.isSpreadElement(element)
    const call = grouped ? element.expression : element
    const label = `entry_${index + 1}`
    if (
      !ts.isCallExpression(call) ||
      !ts.isIdentifier(call.expression) ||
      call.expression.text !== (grouped ? 'galleryGroup' : 'gallery') ||
      call.arguments.length !== 4
    ) {
      fail(`${label}_must_be_gallery_literal_call`)
    }
    const [first, widthArgument, heightArgument, sceneArgument] = call.arguments
    if (grouped && (!ts.isArrayLiteralExpression(first) || !first.elements.length)) {
      fail(`${label}_ids_must_be_nonempty_literal_array`)
    }
    const ids = (grouped ? first.elements : [first]).map((argument) => {
      const id = numberArgument(argument, `${label}_id`)
      if (identifiers.has(id)) fail(`duplicate_id_${id}`)
      identifiers.add(id)
      return id
    })
    const width = numberArgument(widthArgument, `${label}_width`)
    const height = numberArgument(heightArgument, `${label}_height`)
    const scene = stringArgument(sceneArgument, `${label}_scene`)
    return ids.map((id) => ({
      id,
      width,
      height,
      scene,
      filename: `gallery-${String(id).padStart(3, '0')}.webp`,
    }))
  })
  return ordered ? entries.sort((left, right) => left.id - right.id) : entries
}

export async function readGalleryCatalog(path) {
  return parseGalleryCatalog(await readFile(path, 'utf8'), path)
}
