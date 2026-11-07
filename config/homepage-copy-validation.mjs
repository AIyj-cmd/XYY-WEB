// This module intentionally uses no RegExp flags. Directus stores _regex as a
// string and does not promise a Unicode (`u`) flag when compiling validations.
const BUSINESS_TERM_PATTERN = '[Bb]2[Bb]|[Bb]2[Cc]|[Oo]2[Oo]'
const FORBIDDEN_NUMERIC_CLASS = '0-9０-９٠-٩۰-۹①-⑳⓪-⓿❶-❿➀-➉➊-➓⑴-⒇⒈-⒛⓵-⓾⁰¹²³⁴⁵⁶⁷⁸⁹₀-₉'
const FORBIDDEN_TEXT_CLASS = `${FORBIDDEN_NUMERIC_CLASS}<>\\r\\n\\u2028\\u2029\\x00-\\x08\\x0B\\x0C\\x0E-\\x1F\\x7F-\\x9F`

export function homepageCopyMaxLength(field) {
  return field.includes('_title_') || field.includes('_heading_')
    ? 160
    : field.endsWith('_label')
      ? 80
      : 500
}

export function homepageCopyValidationPattern(maxLength) {
  return `^(?=[\\s\\S]{0,${maxLength}}$)(?:(?:${BUSINESS_TERM_PATTERN})|[^${FORBIDDEN_TEXT_CLASS}])*$`
}

export function homepageCopyHasForbiddenNumeric(value) {
  const withoutBusinessTerms = value.replace(new RegExp(BUSINESS_TERM_PATTERN, 'g'), '')
  return new RegExp(`[${FORBIDDEN_NUMERIC_CLASS}]`).test(withoutBusinessTerms)
}

export function isValidHomepageCopyText(value, maxLength) {
  return (
    typeof value === 'string' && new RegExp(homepageCopyValidationPattern(maxLength)).test(value)
  )
}
