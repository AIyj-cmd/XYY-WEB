import { createHash } from 'node:crypto'
import { homeGtmBootstrap } from '../config/home-gtm.mjs'

const homeGtmHash = createHash('sha256').update(homeGtmBootstrap).digest('base64')
const LEGACY_PATH_REDIRECTS = new Map([
  ['/index.html', '/'],
  ['/about.html', '/about'],
  ['/guangzhou-xiefu-yuncang', '/huanan-xiefu-yuncang'],
  ['/guangzhou-xiefu-yuncang/', '/huanan-xiefu-yuncang'],
  ['/senlinqikan', '/supply-chain-whitepapers/'],
  ['/senlinqikan/', '/supply-chain-whitepapers/'],
])
const RETIRED_PAGE_ANCHORS = new Map([
  ['/wuliu-shuzihua', 'svc-logistics-cloud'],
  ['/yundao-zhineng-jijian', 'dp-yundao-platform'],
])
const WHITEPAPER_PDF_PATH = /^\/senlinqikan\/pdf\/[^/]+\.pdf$/i
const WHITEPAPER_ISSUES = new Set([
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  '11',
  '12',
  '13',
  '14',
])

function normalizeOriginRelativePath(path) {
  const pathWithoutLeadingSeparators = path.replace(/^[\\/]+/, '')
  return `/${pathWithoutLeadingSeparators}`
}

function normalizeCanonicalPath(originRelativePath) {
  const numericIssueRoute = /^\/supply-chain-whitepapers\/(\d+)\/?$/.exec(originRelativePath)
  if (numericIssueRoute) {
    return WHITEPAPER_ISSUES.has(numericIssueRoute[1])
      ? `/supply-chain-whitepapers/${numericIssueRoute[1]}/`
      : originRelativePath
  }

  if (
    originRelativePath === '/supply-chain-whitepapers' ||
    originRelativePath === '/supply-chain-whitepapers/'
  ) {
    return '/supply-chain-whitepapers/'
  }

  return originRelativePath !== '/' && originRelativePath.endsWith('/')
    ? originRelativePath.slice(0, -1)
    : originRelativePath
}

/** Use forwarded protocol only after server middleware has authenticated the socket peer. */
export function resolveRequestProtocol({ socketEncrypted, trustedPeer, forwardedProto }) {
  if (trustedPeer && typeof forwardedProto === 'string') {
    const normalized = forwardedProto.trim().toLowerCase()
    if (normalized === 'http' || normalized === 'https') return normalized
  }
  return socketEncrypted ? 'https' : 'http'
}

export function createCanonicalRedirect(config) {
  return (req, res, next) => {
    const requestHost = req.hostname.toLowerCase()
    const requestProtocol = res.locals?.requestProtocol ?? req.protocol
    const method = (req.method || 'GET').toUpperCase()
    const publicSiteOrigin = config.publicSiteOrigin || config.formalOrigin
    const query = req.originalUrl.includes('?')
      ? req.originalUrl.slice(req.originalUrl.indexOf('?'))
      : ''
    const originRelativePath = normalizeOriginRelativePath(req.path)
    const mappedPath = LEGACY_PATH_REDIRECTS.get(originRelativePath) || originRelativePath
    const canonicalPath = normalizeCanonicalPath(mappedPath)
    const retiredAnchor = RETIRED_PAGE_ANCHORS.get(canonicalPath)
    const normalizedPath = retiredAnchor ? '/' : canonicalPath
    const destination = `${normalizedPath}${query}${retiredAnchor ? `#${retiredAnchor}` : ''}`

    if (requestProtocol !== 'https' && publicSiteOrigin.startsWith('https://')) {
      if (method === 'GET' || method === 'HEAD') {
        return res.redirect(308, `${publicSiteOrigin}${destination}`)
      }
      return res.status(400).type('text/plain').send('HTTPS Required')
    }

    const isFormalHost =
      requestHost === config.formalHost || requestHost === `www.${config.formalHost}`
    const isLegacyHost = config.legacyHosts.has(requestHost)
    const needsFormalOrigin =
      (isFormalHost && (requestHost !== config.formalHost || requestProtocol !== 'https')) ||
      (config.enableDomainRedirects && isLegacyHost)

    if (needsFormalOrigin) {
      return res.redirect(301, `${config.formalOrigin}${destination}`)
    }
    if (normalizedPath !== req.path) return res.redirect(301, destination)
    next()
  }
}

export function createSecurityHeaders(config) {
  return (req, res, next) => {
    const isGtmHome =
      config.isProductionDomain && req.hostname === config.formalHost && req.path === '/'
    const homeScripts = isGtmHome
      ? ` https://www.googletagmanager.com/gtm.js 'sha256-${homeGtmHash}'`
      : ''
    const homeConnections = isGtmHome
      ? ' https://*.google-analytics.com/g/collect https://analytics.google.com/g/collect'
      : ''
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('X-Frame-Options', 'SAMEORIGIN')
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
    const requestPath = typeof req?.path === 'string' ? req.path : ''
    if (!config.isProductionDomain) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow')
    } else if (WHITEPAPER_PDF_PATH.test(requestPath)) {
      res.setHeader('X-Robots-Tag', 'noindex, follow')
    }
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'self'",
        "object-src 'none'",
        config.isProductionDomain
          ? `script-src 'self' https://8.138.148.179/script.js https://8.138.148.179/recorder.js${homeScripts}`
          : "script-src 'self'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: https:",
        "font-src 'self' data:",
        "media-src 'self'",
        config.isProductionDomain
          ? `connect-src 'self' https://8.138.148.179/api/send https://8.138.148.179/api/websites/807dbc95-9572-47e3-b149-7383e8237b32/recorder https://8.138.148.179/api/record${homeConnections}`
          : "connect-src 'self'",
      ].join('; ')
    )
    next()
  }
}
