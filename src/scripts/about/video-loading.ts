type VideoHost = Pick<
  Window,
  'addEventListener' | 'removeEventListener' | 'setTimeout' | 'clearTimeout'
> &
  Partial<Pick<Window, 'requestIdleCallback' | 'cancelIdleCallback'>>

interface VideoDependencies {
  document: Pick<Document, 'readyState'>
  window: VideoHost
  onError: (message: string, error: unknown) => void
}

export function scheduleAboutVideo(
  video: HTMLVideoElement,
  dependencies: VideoDependencies = { document, window, onError: console.error }
) {
  const { document: doc, window: host, onError } = dependencies
  let idle: number | undefined
  let timer: number | undefined
  let disposed = false
  let suspended = false
  let loaded = doc.readyState === 'complete'
  let activated = false
  const cancel = () => {
    host.removeEventListener('load', schedule)
    if (idle !== undefined) host.cancelIdleCallback?.(idle)
    if (timer !== undefined) host.clearTimeout(timer)
    idle = timer = undefined
  }
  const play = async () => {
    if (disposed || suspended) return
    cancel()
    if (!activated) {
      activated = true
      video.querySelectorAll<HTMLSourceElement>('source[data-src]').forEach((source) => {
        source.src = source.dataset.src ?? ''
        delete source.dataset.src
      })
      video.load()
    }
    try {
      await video.play()
    } catch (error) {
      // Browser autoplay policy can reject play. Leave the manual play control
      // available and report the failure without an unhandled rejection.
      if (!disposed) onError('About video playback could not start', error)
    }
  }
  function schedule() {
    loaded = true
    host.removeEventListener('load', schedule)
    if (disposed || suspended || activated || idle !== undefined || timer !== undefined) return
    if (host.requestIdleCallback)
      idle = host.requestIdleCallback(() => void play(), { timeout: 3500 })
    else timer = host.setTimeout(() => void play(), 200)
  }
  const start = () => {
    if (loaded || doc.readyState === 'complete') schedule()
    else host.addEventListener('load', schedule, { once: true })
  }
  start()
  return {
    play,
    suspend() {
      if (disposed) return
      suspended = true
      cancel()
    },
    resume() {
      if (disposed || !suspended) return
      suspended = false
      // Activated videos retain their playback state; restoration must not
      // restart a video that the visitor chose to pause.
      if (!activated) start()
    },
    dispose() {
      disposed = true
      cancel()
    },
  }
}
