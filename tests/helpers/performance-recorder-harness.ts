import type { Page } from '@playwright/test'
import { startEnglishNewsFixtureApp } from './english-news-fixture-app'

const virtualOrigin = 'https://56xyy.com'
const analyticsOrigin = 'https://8.138.148.179'

export async function startRecorderApp() {
  const previous = process.env.TRUSTED_PROXY_CIDRS
  process.env.TRUSTED_PROXY_CIDRS = '127.0.0.1/32,::1/128'
  try {
    return await startEnglishNewsFixtureApp('http://127.0.0.1:9')
  } finally {
    if (previous === undefined) delete process.env.TRUSTED_PROXY_CIDRS
    else process.env.TRUSTED_PROXY_CIDRS = previous
  }
}

export function assertRecorderResponseStatus(status: number) {
  if (status >= 300 && status < 400)
    throw new Error(`recorder fixture rejected loopback redirect: ${status}`)
}

declare global {
  interface Window {
    __performanceRecorderProbe: {
      idle: Array<{ id: number; callback: IdleRequestCallback; timeout?: number }>
      loadAt: number
      analyticsRuns: number
      recorderRuns: number
      recorderAt: number
    }
  }
}

export async function recorderHarness(page: Page, localOrigin: string, idleSupported = true) {
  const local = new URL(localOrigin)
  if (local.protocol !== 'http:' || local.hostname !== '127.0.0.1')
    throw new Error('recorder fixture requires a loopback HTTP server')
  const requests = { analytics: 0, recorder: 0, heldImage: false, blocked: [] as string[] }
  let releaseImage: () => void = () => {}
  const imageGate = new Promise<void>((resolve) => {
    releaseImage = resolve
  })
  await page.addInitScript((supported) => {
    const probe = {
      idle: [] as Array<{ id: number; callback: IdleRequestCallback; timeout?: number }>,
      loadAt: 0,
      analyticsRuns: 0,
      recorderRuns: 0,
      recorderAt: 0,
    }
    window.__performanceRecorderProbe = probe
    window.addEventListener(
      'load',
      () => {
        probe.loadAt = Date.now()
      },
      { once: true }
    )
    let nextIdleId = 0
    Object.defineProperty(window, 'requestIdleCallback', {
      configurable: true,
      value: supported
        ? (callback: IdleRequestCallback, options?: IdleRequestOptions) => {
            const id = ++nextIdleId
            probe.idle.push({ id, callback, timeout: options?.timeout })
            return id
          }
        : undefined,
    })
    Object.defineProperty(window, 'cancelIdleCallback', {
      configurable: true,
      value: (id: number) => {
        probe.idle = probe.idle.filter((task) => task.id !== id)
      },
    })
  }, idleSupported)
  await page.context().routeWebSocket('**/*', (socket) => {
    requests.blocked.push(`WS ${socket.url()}`)
    socket.close()
  })
  await page.context().route('**/*', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    if (!['GET', 'HEAD'].includes(request.method())) {
      requests.blocked.push(`${request.method()} ${url.href}`)
      return route.abort('blockedbyclient')
    }
    if (url.href === `${analyticsOrigin}/script.js`) {
      requests.analytics++
      return route.fulfill({
        contentType: 'application/javascript',
        body: 'window.__performanceRecorderProbe.analyticsRuns++',
      })
    }
    if (url.href === `${analyticsOrigin}/recorder.js`) {
      requests.recorder++
      return route.fulfill({
        contentType: 'application/javascript',
        body: 'window.__performanceRecorderProbe.recorderRuns++; window.__performanceRecorderProbe.recorderAt=Date.now()',
      })
    }
    if (url.origin !== virtualOrigin) {
      requests.blocked.push(`${request.method()} ${url.href}`)
      return route.abort('blockedbyclient')
    }
    if (!requests.heldImage && request.resourceType() === 'image') {
      requests.heldImage = true
      await imageGate
    }
    const target = new URL(local.origin)
    target.pathname = url.pathname
    target.search = url.search
    const response = await page.request.get(target.href, {
      headers: {
        Host: '56xyy.com',
        'X-Forwarded-Proto': 'https',
        'Accept-Encoding': 'identity',
      },
      maxRedirects: 0,
    })
    try {
      assertRecorderResponseStatus(response.status())
    } catch (error) {
      requests.blocked.push(String(error))
      return route.abort('blockedbyclient')
    }
    const headers = response.headers()
    delete headers['content-encoding']
    delete headers['content-length']
    delete headers['transfer-encoding']
    // The loopback server intentionally has a local CSP. This virtual production
    // fixture permits only the two intercepted scripts; neither reaches the network.
    if (request.resourceType() === 'document' && headers['content-security-policy']) {
      headers['content-security-policy'] = headers['content-security-policy'].replace(
        "script-src 'self';",
        `script-src 'self' ${analyticsOrigin}/script.js ${analyticsOrigin}/recorder.js;`
      )
    }
    await route.fulfill({ status: response.status(), headers, body: await response.body() })
  })
  return {
    requests,
    releaseImage,
    async navigate() {
      await page.goto(virtualOrigin, { waitUntil: 'domcontentloaded' })
    },
    async interact() {
      await page.evaluate(() => window.dispatchEvent(new Event('pointerdown')))
    },
    async flushIdle() {
      await page.evaluate(() => {
        const tasks = window.__performanceRecorderProbe.idle.splice(0)
        for (const task of tasks) task.callback({ didTimeout: false, timeRemaining: () => 50 })
      })
    },
    async state() {
      return page.evaluate(() => {
        const probe = window.__performanceRecorderProbe
        return {
          readyState: document.readyState,
          loadAt: probe.loadAt,
          analyticsRuns: probe.analyticsRuns,
          recorderRuns: probe.recorderRuns,
          recorderAt: probe.recorderAt,
          idleTimeouts: probe.idle.map((task) => task.timeout),
        }
      })
    },
  }
}
