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

export function sanitizeRichText(input, options = {}) {
  return sanitizeHtml(input || '', {
    allowedTags,
    allowedAttributes: {
      a: ['href', 'name', 'target', 'rel'],
      img: ['src', 'srcset', 'sizes', 'alt', 'title', 'width', 'height', 'loading'],
      '*': ['class', 'id', 'aria-label'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer nofollow' }, true),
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
