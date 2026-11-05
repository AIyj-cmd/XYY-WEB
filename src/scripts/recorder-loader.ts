type RecorderWindow = Pick<
  Window,
  'addEventListener' | 'removeEventListener' | 'setTimeout' | 'clearTimeout'
> &
  Partial<Pick<Window, 'requestIdleCallback' | 'cancelIdleCallback'>>

type RecorderDocument = Pick<
  Document,
  | 'readyState'
  | 'querySelector'
  | 'createElement'
  | 'head'
  | 'addEventListener'
  | 'removeEventListener'
>

interface RecorderEnvironment {
  window?: RecorderWindow
  document?: RecorderDocument
  onError?: (message: string) => void
}

const RECORDER_URL = 'https://8.138.148.179/recorder.js'
const RECORDER_SELECTOR = `script[src="${RECORDER_URL}"]`
const pending = new WeakMap<RecorderDocument, () => void>()

export function scheduleRecorder(environment: RecorderEnvironment = {}): () => void {
  const browser = environment.window ?? window
  const page = environment.document ?? document
  const previous = pending.get(page)
  if (previous) return previous
  if (page.querySelector(RECORDER_SELECTOR)) return () => {}

  const reportError = environment.onError ?? ((message: string) => console.error(message))
  let disposed = false
  let suspended = false
  let loaded = page.readyState === 'complete'
  let scheduled = false
  let idleHandle: number | undefined
  let timerHandle: number | undefined
  let script: HTMLScriptElement | undefined
  const onScriptError = () => reportError('Session recorder failed to load')

  const append = () => {
    idleHandle = undefined
    timerHandle = undefined
    if (disposed || suspended || script || page.querySelector(RECORDER_SELECTOR)) return
    script = page.createElement('script')
    script.src = RECORDER_URL
    script.defer = true
    script.dataset.websiteId = '807dbc95-9572-47e3-b149-7383e8237b32'
    script.addEventListener('error', onScriptError, { once: true })
    page.head.append(script)
  }

  const onLoad = () => {
    loaded = true
    if (disposed || suspended || scheduled || script || page.querySelector(RECORDER_SELECTOR))
      return
    scheduled = true
    if (browser.requestIdleCallback) {
      idleHandle = browser.requestIdleCallback(append, { timeout: 3500 })
    } else {
      timerHandle = browser.setTimeout(append, 200)
    }
  }

  const cancelPending = () => {
    browser.removeEventListener('load', onLoad)
    if (idleHandle !== undefined) browser.cancelIdleCallback?.(idleHandle)
    if (timerHandle !== undefined) browser.clearTimeout(timerHandle)
    idleHandle = timerHandle = undefined
    scheduled = false
  }
  const start = () => {
    if (loaded || page.readyState === 'complete') onLoad()
    else browser.addEventListener('load', onLoad, { once: true })
  }
  const onPageHide = (event: PageTransitionEvent) => {
    if (!event.persisted) return dispose()
    suspended = true
    cancelPending()
  }
  const onPageShow = (event: PageTransitionEvent) => {
    if (!event.persisted || disposed || !suspended) return
    suspended = false
    start()
  }
  const dispose = () => {
    if (disposed) return
    disposed = true
    cancelPending()
    browser.removeEventListener('pagehide', onPageHide)
    browser.removeEventListener('pageshow', onPageShow)
    page.removeEventListener('astro:before-swap', dispose)
    script?.removeEventListener('error', onScriptError)
    pending.delete(page)
  }

  pending.set(page, dispose)
  browser.addEventListener('pagehide', onPageHide)
  browser.addEventListener('pageshow', onPageShow)
  page.addEventListener('astro:before-swap', dispose, { once: true })
  start()
  return dispose
}
