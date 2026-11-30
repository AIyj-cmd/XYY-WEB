import type { APIRoute } from 'astro'
import { BRAND } from '@/lib/brand'

const SHARED_DISALLOW_RULES = [
  '/admin/',
  '/api/',
  '/cms/',
  '/preview/',
  '/search?',
  '/auth/',
  '/graphql',
  '/items/',
  '/files/',
  '/assets/',
  '/users/',
  '/flows/',
  '/collections/',
  '/fields/',
  '/schema/',
  '/server/',
  '/settings/',
]

export const GET: APIRoute = () => {
  const rules = SHARED_DISALLOW_RULES.map((path) => `Disallow: ${path}`).join('\n')
  const content = `User-agent: *
Allow: /
Allow: /api/cms-assets/
${rules}

User-agent: OAI-SearchBot
Allow: /
Allow: /api/cms-assets/
${rules}

# Sitemaps
Sitemap: ${BRAND.url}/sitemap.xml
`
  return new Response(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  })
}
