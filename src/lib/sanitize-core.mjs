import sanitizeHtml from 'sanitize-html'

const allowedTags = sanitizeHtml.defaults.allowedTags.concat([
  'figure',
  'figcaption',
  'img',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'mark',
  'span',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
])

const transformImage = sanitizeHtml.simpleTransform('img', { loading: 'lazy' }, true)
const INTERNAL_ORIGIN = /^https:\/\/(?:www\.)?56xyy\.com(?:\/|$|\?|#)/i
const PROMOTE_HEADING = { h3: 'h2', h4: 'h3', h5: 'h4', h6: 'h5' }

function isInternalHref(href) {
  if (typeof href !== 'string') return false
  const value = href.trim()
  if (!value) return false
  if (value.startsWith('#')) return true
  if (value.startsWith('/') && !value.startsWith('//')) return true
  return INTERNAL_ORIGIN.test(value)
}

function transformAnchor(tagName, attribs, rewriteHref) {
  if (typeof attribs.href === 'string' && rewriteHref) {
    attribs = { ...attribs, href: rewriteHref(attribs.href) }
  }
  if (isInternalHref(attribs.href)) {
    const rest = { ...attribs }
    if (rest.target === '_blank') rest.rel = 'noopener noreferrer'
    else delete rest.rel
    return { tagName, attribs: rest }
  }
  return { tagName, attribs: { ...attribs, rel: 'noopener noreferrer nofollow' } }
}

export function sanitizeRichText(input, options = {}) {
  const sourceHtml = input || ''
  const shouldPromoteHeadings = /<h[3-6]\b/i.test(sourceHtml) && !/<h2\b/i.test(sourceHtml)
  const headingTransforms = shouldPromoteHeadings
    ? Object.fromEntries(
        Object.entries(PROMOTE_HEADING).map(([from, to]) => [
          from,
          (_tagName, attribs) => ({ tagName: to, attribs }),
        ])
      )
    : {}

  return sanitizeHtml(sourceHtml, {
    allowedTags,
    allowedAttributes: {
      a: ['href', 'name', 'target', 'rel'],
      img: ['src', 'srcset', 'sizes', 'alt', 'title', 'width', 'height', 'loading'],
      '*': ['class', 'id', 'aria-label'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    transformTags: {
      ...headingTransforms,
      a: (tagName, attribs) => transformAnchor(tagName, attribs, options.rewriteHref),
      img: (tagName, attribs) => {
        const transformed = transformImage(tagName, attribs)
        const source = transformed.attribs.src
        const srcset = transformed.attribs.srcset
        const image = {
          src: typeof source === 'string' ? source : undefined,
          srcset: typeof srcset === 'string' ? srcset : undefined,
          width:
            typeof transformed.attribs.width === 'string' ? transformed.attribs.width : undefined,
          height:
            typeof transformed.attribs.height === 'string' ? transformed.attribs.height : undefined,
        }

        if (image.src) options.onImageSource?.(image.src)
        options.onImage?.(image)
        const replacement =
          options.rewriteImage?.(image) ??
          (image.src ? options.rewriteImageSource?.(image.src) : undefined)
        if (typeof replacement === 'string') {
          transformed.attribs.src = replacement
          delete transformed.attribs.srcset
        } else if (
          replacement &&
          typeof replacement === 'object' &&
          typeof replacement.src === 'string'
        ) {
          transformed.attribs.src = replacement.src
          if (typeof replacement.srcset === 'string')
            transformed.attribs.srcset = replacement.srcset
          else delete transformed.attribs.srcset
          if (typeof replacement.sizes === 'string') transformed.attribs.sizes = replacement.sizes
          else delete transformed.attribs.sizes
          if (typeof replacement.class === 'string') transformed.attribs.class = replacement.class
          if (/^[1-9]\d*$/.test(String(replacement.width)))
            transformed.attribs.width = String(replacement.width)
          if (/^[1-9]\d*$/.test(String(replacement.height)))
            transformed.attribs.height = String(replacement.height)
        }
        return transformed
      },
    },
  })
}
