import { createSupplementalRevealState } from './supplemental-reveal-state'

export const initializeSupplementalReveal = (
  targetGroups: readonly string[],
  label: string,
  scrollContainer?: HTMLElement
) => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  if (reducedMotion.matches || typeof IntersectionObserver === 'undefined') return
  const initialWidth = window.innerWidth

  const groups = targetGroups.map((selector) =>
    Array.from(document.querySelectorAll<HTMLElement>(selector))
  )
  const groupByElement = new Map(groups.flatMap((group, index) => group.map((el) => [el, index])))
  if (!groupByElement.size) return
  const seen = new Set<HTMLElement>()
  const pending = new Set<HTMLElement>()
  const states = new Map<
    HTMLElement,
    ReturnType<typeof createSupplementalRevealState> & { kill?: () => void }
  >()
  let requested = false
  let stopped = false
  let ready = false
  let frame = 0
  let play: ((element: HTMLElement, delay: number) => void) | undefined

  const viewport = () => {
    if (!scrollContainer) return { top: 0, bottom: window.innerHeight }
    const rect = scrollContainer.getBoundingClientRect()
    const top = Math.max(0, rect.top + scrollContainer.clientTop)
    return {
      top,
      bottom: Math.min(
        window.innerHeight,
        rect.top + scrollContainer.clientTop + scrollContainer.clientHeight
      ),
    }
  }
  const markSeen = () => {
    const { bottom } = viewport()
    groupByElement.forEach((_, element) => {
      if (element.getBoundingClientRect().top < bottom) seen.add(element)
    })
  }
  const finish = (element: HTMLElement) => {
    pending.delete(element)
    const state = states.get(element)
    state?.kill?.()
    state?.restore()
    states.delete(element)
  }
  const removeLoadListeners = () => {
    window.removeEventListener('wheel', requestMotion)
    window.removeEventListener('touchstart', requestMotion)
    window.removeEventListener('keydown', loadFromKeyboard)
  }
  const stop = () => {
    stopped = true
    removeLoadListeners()
    observer.disconnect()
    window.cancelAnimationFrame(frame)
    frame = 0
    states.forEach((_, element) => finish(element))
    window.removeEventListener('scroll', onScroll)
    scrollContainer?.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onResize)
    window.removeEventListener('hashchange', stop)
    document.removeEventListener('focusin', onFocus)
    reducedMotion.removeEventListener('change', onPreferenceChange)
    window.removeEventListener('pagehide', stop)
  }
  const fail = (error: unknown) => {
    stop()
    console.error(`Unable to play ${label} motion`, error)
  }
  const scan = () => {
    frame = 0
    if (!ready || stopped) return
    try {
      const { top, bottom } = viewport()
      const threshold = top + (bottom - top) * 0.6
      const scroller = scrollContainer ?? document.scrollingElement
      const atEnd = Boolean(
        scroller &&
        scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop <=
          Math.max(0, ...Array.from(states.values(), (state) => state.offset)) + 2
      )
      const delays = new Map<number, number>()
      pending.forEach((element) => {
        const state = states.get(element)!
        const rect = element.getBoundingClientRect()
        const elementTop = rect.top - state.offset
        const elementBottom = rect.bottom - state.offset
        // A jump past the target must never strand hidden text above the viewport.
        if (!element.isConnected || !rect.height || elementBottom <= top) {
          finish(element)
        } else if (bottom > top && elementTop < bottom && (elementTop <= threshold || atEnd)) {
          pending.delete(element)
          const group = groupByElement.get(element)!
          const index = delays.get(group) ?? 0
          delays.set(group, index + 1)
          play?.(element, Math.min(index * 0.1, 0.3))
        }
      })
      if (!states.size) stop()
    } catch (error) {
      fail(error)
    }
  }
  const scheduleScan = () => {
    if (ready && !stopped && !frame) frame = window.requestAnimationFrame(scan)
  }
  const observer = new IntersectionObserver(
    () => {
      if (!ready) markSeen()
      else scheduleScan()
    },
    { root: scrollContainer ?? null }
  )
  const requestMotion = () => {
    if (requested || stopped || reducedMotion.matches) return
    requested = true
    removeLoadListeners()
    markSeen()
    void import('gsap')
      .then(({ gsap }) => {
        if (stopped || reducedMotion.matches) return
        markSeen()
        play = (element, delay) => {
          const state = states.get(element)!
          const progress = { value: 0 }
          const tween = gsap.to(progress, {
            value: 1,
            duration: 0.65,
            delay,
            ease: 'power3.out',
            onUpdate: () => state.render(progress.value),
            onComplete: () => {
              finish(element)
              if (!states.size) stop()
            },
          })
          state.kill = () => tween.kill()
        }
        groupByElement.forEach((_, element) => {
          const rect = element.getBoundingClientRect()
          if (
            seen.has(element) ||
            !rect.height ||
            element.contains(document.activeElement) ||
            rect.top < viewport().bottom
          )
            return
          const state = createSupplementalRevealState(element, window.innerWidth <= 768 ? 16 : 24)
          states.set(element, state)
          pending.add(element)
          state.render(0)
        })
        ready = true
        scheduleScan()
      })
      .catch(fail)
  }
  const onScroll = () => {
    if (!ready) markSeen()
    requestMotion()
    scheduleScan()
  }
  const onResize = () => {
    if (window.innerWidth !== initialWidth) {
      stop()
      return
    }
    if (!ready) markSeen()
    scheduleScan()
  }
  const loadFromKeyboard = (event: KeyboardEvent) => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) {
      requestMotion()
    }
  }
  const onFocus = (event: FocusEvent) => {
    if (!(event.target instanceof Node)) return
    groupByElement.forEach((_, element) => {
      if (element.contains(event.target as Node)) {
        seen.add(element)
        finish(element)
      }
    })
    if (ready && !states.size) stop()
  }
  const onPreferenceChange = () => {
    if (reducedMotion.matches) stop()
  }

  markSeen()
  groupByElement.forEach((_, element) => observer.observe(element))
  window.addEventListener('wheel', requestMotion, { passive: true })
  window.addEventListener('touchstart', requestMotion, { passive: true })
  window.addEventListener('keydown', loadFromKeyboard)
  window.addEventListener('scroll', onScroll, { passive: true })
  scrollContainer?.addEventListener('scroll', onScroll, { passive: true })
  // Mobile browser chrome changes height during scrolling; keep using the current viewport.
  window.addEventListener('resize', onResize)
  window.addEventListener('hashchange', stop)
  document.addEventListener('focusin', onFocus)
  reducedMotion.addEventListener('change', onPreferenceChange)
  window.addEventListener('pagehide', stop, { once: true })
}
