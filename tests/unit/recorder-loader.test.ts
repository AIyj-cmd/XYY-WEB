import { describe, expect, it, vi } from 'vitest'
import { scheduleRecorder } from '../../src/scripts/recorder-loader'

function fixture(complete = false, idleSupported = true) {
  const windowEvents = new EventTarget()
  const documentEvents = new EventTarget()
  const idleTasks = new Map<number, () => void>()
  const timers = new Map<number, () => void>()
  const scripts: Array<
    EventTarget & { src: string; defer: boolean; dataset: Record<string, string> }
  > = []
  let sequence = 0
  const idle = vi.fn((callback: () => void, options: { timeout: number }) => {
    expect(options.timeout).toBe(3500)
    idleTasks.set(++sequence, callback)
    return sequence
  })
  const host = {
    addEventListener: windowEvents.addEventListener.bind(windowEvents),
    removeEventListener: windowEvents.removeEventListener.bind(windowEvents),
    setTimeout: vi.fn((callback: () => void) => {
      timers.set(++sequence, callback)
      return sequence
    }),
    clearTimeout: vi.fn((id: number) => timers.delete(id)),
    ...(idleSupported
      ? {
          requestIdleCallback: idle,
          cancelIdleCallback: vi.fn((id: number) => idleTasks.delete(id)),
        }
      : {}),
  }
  const document = {
    readyState: complete ? 'complete' : 'loading',
    addEventListener: documentEvents.addEventListener.bind(documentEvents),
    removeEventListener: documentEvents.removeEventListener.bind(documentEvents),
    querySelector: vi.fn(() => scripts[0] ?? null),
    createElement: vi.fn(() =>
      Object.assign(new EventTarget(), { src: '', defer: false, dataset: {} })
    ),
    head: { append: vi.fn((script: (typeof scripts)[number]) => scripts.push(script)) },
  }
  const onError = vi.fn()
  const dependencies = { window: host, document, onError } as unknown as Parameters<
    typeof scheduleRecorder
  >[0]
  const run = (tasks: Map<number, () => void>) => {
    for (const [id, callback] of tasks) {
      tasks.delete(id)
      callback()
    }
  }
  return {
    dependencies,
    document,
    host,
    scripts,
    idle,
    idleTasks,
    timers,
    onError,
    load: () => windowEvents.dispatchEvent(new Event('load')),
    hide: (persisted = false) =>
      windowEvents.dispatchEvent(Object.assign(new Event('pagehide'), { persisted })),
    show: () =>
      windowEvents.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true })),
    swap: () => documentEvents.dispatchEvent(new Event('astro:before-swap')),
    runIdle: () => run(idleTasks),
    runTimers: () => run(timers),
  }
}

describe('session recorder scheduling', () => {
  it('does not request the recorder before load and waits for the idle callback afterwards', () => {
    const f = fixture()
    scheduleRecorder(f.dependencies)
    f.runIdle()
    f.runTimers()
    expect(f.document.createElement).not.toHaveBeenCalled()
    expect(f.idle).not.toHaveBeenCalled()
    f.load()
    expect(f.idle).toHaveBeenCalledOnce()
    expect(f.scripts).toHaveLength(0)
    f.runIdle()
    expect(f.scripts).toHaveLength(1)
    expect(f.scripts[0]).toMatchObject({
      src: 'https://8.138.148.179/recorder.js',
      defer: true,
      dataset: { websiteId: '807dbc95-9572-47e3-b149-7383e8237b32' },
    })
  })

  it('still schedules asynchronously when the document has already completed loading', () => {
    const f = fixture(true)
    scheduleRecorder(f.dependencies)
    expect(f.idle).toHaveBeenCalledOnce()
    expect(f.scripts).toHaveLength(0)
    f.runIdle()
    expect(f.scripts).toHaveLength(1)
  })

  it('uses a cancellable timer when idle callbacks are unsupported', () => {
    const f = fixture(false, false)
    scheduleRecorder(f.dependencies)
    expect(f.host.setTimeout).not.toHaveBeenCalled()
    f.load()
    expect(f.host.setTimeout).toHaveBeenCalledOnce()
    expect(f.scripts).toHaveLength(0)
    f.runTimers()
    expect(f.scripts).toHaveLength(1)
  })

  it('deduplicates pending calls and does not append a second script after loading', () => {
    const f = fixture()
    const dispose = scheduleRecorder(f.dependencies)
    expect(scheduleRecorder(f.dependencies)).toBe(dispose)
    f.load()
    f.load()
    f.runIdle()
    scheduleRecorder(f.dependencies)
    f.runIdle()
    expect(f.idle).toHaveBeenCalledOnce()
    expect(f.scripts).toHaveLength(1)
  })

  it('does not append when another loader inserted the script during the idle wait', () => {
    const f = fixture(true)
    scheduleRecorder(f.dependencies)
    f.document.querySelector.mockReturnValue({} as (typeof f.scripts)[number])
    f.runIdle()
    expect(f.document.createElement).not.toHaveBeenCalled()
  })

  it.each(['dispose', 'hide', 'swap'] as const)('cleans up before load through %s', (action) => {
    const f = fixture()
    const dispose = scheduleRecorder(f.dependencies)
    if (action === 'dispose') dispose()
    else f[action]()
    f.load()
    f.runIdle()
    expect(f.idle).not.toHaveBeenCalled()
    expect(f.scripts).toHaveLength(0)
  })

  it.each([true, false])(
    'cancels scheduled work on unload (idle supported: %s)',
    (idleSupported) => {
      const f = fixture(true, idleSupported)
      scheduleRecorder(f.dependencies)
      f.hide()
      expect(f.idleTasks.size + f.timers.size).toBe(0)
      f.runIdle()
      f.runTimers()
      expect(f.scripts).toHaveLength(0)
    }
  )

  it('reports a script loading failure once without throwing an uncaught exception', () => {
    const f = fixture(true)
    scheduleRecorder(f.dependencies)
    f.runIdle()
    expect(() => f.scripts[0].dispatchEvent(new Event('error'))).not.toThrow()
    f.scripts[0].dispatchEvent(new Event('error'))
    expect(f.onError).toHaveBeenCalledExactlyOnceWith('Session recorder failed to load')
  })
  it.each([true, false])(
    'resumes a persisted pending idle/timer only once (idle: %s)',
    (idleSupported) => {
      const f = fixture(true, idleSupported)
      const dispose = scheduleRecorder(f.dependencies)
      f.hide(true)
      expect(f.idleTasks.size + f.timers.size).toBe(0)
      expect(scheduleRecorder(f.dependencies)).toBe(dispose)
      f.show()
      f.show()
      expect(f.scripts).toHaveLength(0)
      expect(f.idleTasks.size + f.timers.size).toBe(1)
      f.runIdle()
      f.runTimers()
      expect(f.scripts).toHaveLength(1)
      f.hide(true)
      f.show()
      f.runIdle()
      f.runTimers()
      expect(f.scripts).toHaveLength(1)
    }
  )
  it('keeps script failure reporting after a persisted restoration', () => {
    const f = fixture(true)
    scheduleRecorder(f.dependencies)
    f.runIdle()
    f.hide(true)
    f.show()
    f.scripts[0].dispatchEvent(new Event('error'))
    expect(f.onError).toHaveBeenCalledOnce()
  })
  it('does not resume after permanent unload', () => {
    const f = fixture(true)
    scheduleRecorder(f.dependencies)
    f.hide()
    f.show()
    f.runIdle()
    expect(f.idleTasks.size).toBe(0)
    expect(f.scripts).toHaveLength(0)
  })
})
