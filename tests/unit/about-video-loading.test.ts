import { describe, expect, it, vi } from 'vitest'
import { scheduleAboutVideo } from '../../src/scripts/about/video-loading'

function fixture(complete = false, idleSupported = true) {
  const events = new EventTarget()
  let callback: (() => void) | undefined
  const requestIdleCallback = vi.fn((run: () => void) => {
    callback = run
    return 1
  })
  const setTimeout = vi.fn((run: () => void) => {
    callback = run
    return 2
  })
  const cancel = vi.fn(() => {
    callback = undefined
  })
  const sources = [
    { dataset: { src: '/desktop.mp4' }, src: '' },
    { dataset: { src: '/mobile.mp4' }, src: '' },
  ]
  const video = {
    querySelectorAll: () => sources,
    load: vi.fn(),
    play: vi.fn().mockResolvedValue(undefined),
  }
  const onError = vi.fn()
  const dependencies = {
    document: { readyState: complete ? 'complete' : 'loading' },
    window: {
      addEventListener: events.addEventListener.bind(events),
      removeEventListener: events.removeEventListener.bind(events),
      setTimeout,
      clearTimeout: cancel,
      ...(idleSupported ? { requestIdleCallback, cancelIdleCallback: cancel } : {}),
    },
    onError,
  } as unknown as Parameters<typeof scheduleAboutVideo>[1]
  return {
    video,
    sources,
    onError,
    requestIdleCallback,
    setTimeout,
    cancel,
    start: () => scheduleAboutVideo(video as unknown as HTMLVideoElement, dependencies),
    load: () => events.dispatchEvent(new Event('load')),
    idle: () => callback?.(),
  }
}

describe('about video deferred sources', () => {
  it('attaches no sources before load or before the subsequent idle callback', async () => {
    const f = fixture()
    f.start()
    f.idle()
    expect(f.video.load).not.toHaveBeenCalled()
    expect(f.sources.every((source) => source.src === '')).toBe(true)
    f.load()
    expect(f.requestIdleCallback).toHaveBeenCalledWith(expect.any(Function), { timeout: 3500 })
    expect(f.video.load).not.toHaveBeenCalled()
    f.idle()
    await Promise.resolve()
    expect(f.sources.map((source) => source.src)).toEqual(['/desktop.mp4', '/mobile.mp4'])
    expect(f.video.play).toHaveBeenCalledOnce()
  })
  it.each([true, false])('is asynchronous even after load (idle available: %s)', (idle) => {
    const f = fixture(true, idle)
    f.start()
    expect(f.video.load).not.toHaveBeenCalled()
    expect(idle ? f.requestIdleCallback : f.setTimeout).toHaveBeenCalledOnce()
    f.idle()
    expect(f.video.play).toHaveBeenCalledOnce()
  })
  it('manual play activates immediately and cancels deferred automatic playback', async () => {
    const f = fixture()
    const loader = f.start()
    await loader.play()
    f.load()
    f.idle()
    await loader.play()
    expect(f.video.load).toHaveBeenCalledOnce()
    expect(f.video.play).toHaveBeenCalledTimes(2)
    expect(f.requestIdleCallback).not.toHaveBeenCalled()
  })
  it.each([false, true])('disposal cancels sources before/after load (%s)', (complete) => {
    const f = fixture(complete)
    const loader = f.start()
    loader.dispose()
    f.load()
    f.idle()
    expect(f.video.load).not.toHaveBeenCalled()
  })
  it('reports playback failure without a rejected promise', async () => {
    const f = fixture()
    const failure = new Error('decoder error')
    f.video.play.mockRejectedValue(failure)
    await expect(f.start().play()).resolves.toBeUndefined()
    expect(f.onError).toHaveBeenCalledWith('About video playback could not start', failure)
  })
  it.each([true, false])(
    'suspends pending work and resumes asynchronously once (idle: %s)',
    (idleSupported) => {
      const f = fixture(true, idleSupported)
      const loader = f.start()
      loader.suspend()
      f.idle()
      expect(f.video.load).not.toHaveBeenCalled()
      loader.resume()
      loader.resume()
      expect(f.video.load).not.toHaveBeenCalled()
      expect(idleSupported ? f.requestIdleCallback : f.setTimeout).toHaveBeenCalledTimes(2)
      f.idle()
      expect(f.video.load).toHaveBeenCalledOnce()
    }
  )
  it('does not restart an activated and manually paused video on restore', async () => {
    const f = fixture(true)
    const loader = f.start()
    await loader.play()
    loader.suspend()
    loader.resume()
    f.idle()
    expect(f.video.play).toHaveBeenCalledOnce()
    await loader.play()
    expect(f.video.play).toHaveBeenCalledTimes(2)
    expect(f.video.load).toHaveBeenCalledOnce()
  })
  it('resumes a pre-load suspension only after load, and never after dispose', () => {
    const f = fixture()
    const loader = f.start()
    loader.suspend()
    f.load()
    f.idle()
    expect(f.video.load).not.toHaveBeenCalled()
    loader.resume()
    expect(f.video.load).not.toHaveBeenCalled()
    f.load()
    f.idle()
    expect(f.video.load).toHaveBeenCalledOnce()
    loader.dispose()
    loader.resume()
    f.idle()
    expect(f.video.load).toHaveBeenCalledOnce()
  })
})
