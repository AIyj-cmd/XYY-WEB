import { afterEach, describe, expect, it, vi } from 'vitest'
import { aboutHeroCaptions } from '../../src/i18n/about-ui-captions'

class ElementFixture extends EventTarget {
  dataset: Record<string, string> = {}
  textContent = ''
  attributes = new Map<string, string>()
  classes = new Set<string>()
  classList = {
    add: (name: string) => this.classes.add(name),
    remove: (name: string) => this.classes.delete(name),
    toggle: (name: string, hidden: boolean) =>
      hidden ? this.classes.add(name) : this.classes.delete(name),
  }
  setAttribute(name: string, value: string) {
    this.attributes.set(name, value)
  }
}

async function fixture() {
  vi.resetModules()
  const ids = [
    'hero-caption',
    'hero-video-btn',
    'hero-mute-btn',
    'icon-pause',
    'icon-play',
    'icon-muted',
    'icon-unmuted',
    'btn-label',
  ]
  const elements = Object.fromEntries(ids.map((id) => [id, new ElementFixture()]))
  const video = Object.assign(new ElementFixture(), {
    paused: true,
    muted: true,
    currentTime: 0,
    querySelectorAll: () => [],
    load: vi.fn(),
    play: vi.fn(async () => {
      video.paused = false
      video.dispatchEvent(new Event('play'))
    }),
    pause: vi.fn(() => {
      video.paused = true
      video.dispatchEvent(new Event('pause'))
    }),
  })
  video.dataset.aboutLocale = 'en'
  elements['hero-bg-video'] = video
  const page = Object.assign(new EventTarget(), {
    readyState: 'complete',
    getElementById: (id: string) => elements[id],
  })
  const idleTasks = new Map<number, () => void>()
  let nextId = 0
  const host = Object.assign(new EventTarget(), {
    requestIdleCallback: (callback: () => void) => {
      idleTasks.set(++nextId, callback)
      return nextId
    },
    cancelIdleCallback: (id: number) => idleTasks.delete(id),
    setTimeout,
    clearTimeout,
  })
  vi.stubGlobal('document', page)
  vi.stubGlobal('window', host)
  await import('../../src/scripts/about/video')
  return {
    elements,
    video,
    page,
    idleTasks,
    click: (id: string) => elements[id].dispatchEvent(new Event('click')),
    hide: (persisted: boolean) =>
      host.dispatchEvent(Object.assign(new Event('pagehide'), { persisted })),
    show: () => host.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true })),
    runIdle: () => {
      for (const [id, callback] of idleTasks) {
        idleTasks.delete(id)
        callback()
      }
    },
  }
}

afterEach(() => vi.unstubAllGlobals())

describe('about video controls through page lifecycle', () => {
  it('keeps play/pause, mute and captions working after repeated persisted restoration', async () => {
    const f = await fixture()
    f.click('hero-video-btn')
    f.click('hero-video-btn')
    expect(f.video.paused).toBe(true)
    f.hide(true)
    f.show()
    f.hide(true)
    f.show()
    f.runIdle()
    expect(f.video.play).toHaveBeenCalledOnce()
    f.click('hero-video-btn')
    expect(f.video.paused).toBe(false)
    f.click('hero-video-btn')
    expect(f.video.paused).toBe(true)
    expect(f.video.play).toHaveBeenCalledTimes(2)
    expect(f.video.pause).toHaveBeenCalledTimes(2)
    f.click('hero-mute-btn')
    expect(f.video.muted).toBe(false)
    expect(f.elements['icon-muted'].classes.has('hidden')).toBe(true)
    const cue = aboutHeroCaptions('en')[0]
    f.video.currentTime = cue.start + 0.1
    f.video.dispatchEvent(new Event('timeupdate'))
    expect(f.elements['hero-caption'].textContent).toBe(cue.text)
    expect(f.elements['icon-play'].classes.has('hidden')).toBe(false)
    f.hide(false)
  })
  it('resumes an unstarted video through idle, without duplicate load or listeners', async () => {
    const f = await fixture()
    f.hide(true)
    expect(f.idleTasks.size).toBe(0)
    f.show()
    f.show()
    expect(f.idleTasks.size).toBe(1)
    expect(f.video.load).not.toHaveBeenCalled()
    f.runIdle()
    expect(f.video.load).toHaveBeenCalledOnce()
    f.click('hero-mute-btn')
    expect(f.video.muted).toBe(false)
    f.hide(false)
  })
  it.each(['pagehide', 'swap'])('permanently cleans up after %s', async (event) => {
    const f = await fixture()
    if (event === 'pagehide') f.hide(false)
    else f.page.dispatchEvent(new Event('astro:before-swap'))
    f.show()
    f.runIdle()
    f.click('hero-video-btn')
    f.click('hero-mute-btn')
    expect(f.video.load).not.toHaveBeenCalled()
    expect(f.video.play).not.toHaveBeenCalled()
    expect(f.video.muted).toBe(true)
  })
  it('defers automatic video loading under save-data or reduced-motion while keeping manual play', async () => {
    const { scheduleAboutVideo } = await import('../../src/scripts/about/video-loading')
    const makeVideo = () =>
      Object.assign(new EventTarget(), {
        querySelectorAll: () => [],
        load: vi.fn(),
        play: vi.fn(async () => {}),
      }) as unknown as HTMLVideoElement
    for (const hostExtra of [
      { navigator: { connection: { saveData: true } } },
      { navigator: { connection: { effectiveType: '2g' } } },
      { matchMedia: () => ({ matches: true }) as MediaQueryList },
    ]) {
      const video = makeVideo()
      const host = Object.assign(new EventTarget(), { setTimeout, clearTimeout }, hostExtra)
      const loader = scheduleAboutVideo(video, {
        document: { readyState: 'complete' },
        window: host,
        onError: vi.fn(),
      })
      expect(video.load).not.toHaveBeenCalled()
      await loader.play()
      expect(video.load).toHaveBeenCalledOnce()
      expect(video.play).toHaveBeenCalledOnce()
      loader.dispose()
    }
  })
})
