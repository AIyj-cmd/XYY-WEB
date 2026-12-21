import { expect, it, vi } from 'vitest'

const api = vi.hoisted(() => ({
  timeline: vi.fn(),
  set: vi.fn(),
  create: vi.fn(),
}))
vi.mock('@/scripts/motion/runtime', () => ({
  CLEARED_REVEAL_PROPS: 'transform,opacity,visibility,filter',
  gsap: api,
}))
vi.mock('gsap/ScrollTrigger', () => ({ ScrollTrigger: { create: api.create } }))
import { revealOnLoad } from '@/scripts/motion/reveal-entrance'
import { revealCopyOnScroll } from '@/scripts/motion/reveal-copy'

it('64ca9b9: an interrupted text reveal clears its transient styles for every target', () => {
  for (const mode of ['load', 'scroll']) {
    for (const size of [1, 3]) {
      for (const failedStep of ['timeline', 'fromTo', 'play']) {
        vi.clearAllMocks()
        const targets = Array.from({ length: size }, () => ({}) as HTMLElement)
        const error = new Error(failedStep)
        const timeline = { clear: vi.fn(), kill: vi.fn(), fromTo: vi.fn(), play: vi.fn() }
        api.timeline.mockReturnValue(timeline)
        timeline.fromTo.mockReturnValue(timeline)
        const step =
          failedStep === 'timeline'
            ? api.timeline
            : failedStep === 'fromTo'
              ? timeline.fromTo
              : timeline.play
        step.mockImplementationOnce(() => {
          throw error
        })
        let play = () => revealOnLoad({ targets })
        if (mode === 'scroll') {
          revealCopyOnScroll({ trigger: targets[0], targets })
          expect(api.timeline).not.toHaveBeenCalled()
          play = api.create.mock.calls[0][0].onEnter
        }
        expect(play).toThrow(error)
        expect(api.set).toHaveBeenCalledWith(targets, {
          clearProps: 'transform,opacity,visibility,filter',
        })
        expect(timeline.clear).toHaveBeenCalledTimes(failedStep === 'timeline' ? 0 : 1)
        expect(timeline.kill).toHaveBeenCalledTimes(failedStep === 'timeline' ? 0 : 1)
      }
    }
  }
})
