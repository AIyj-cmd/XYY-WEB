import { CLEARED_REVEAL_PROPS, gsap } from '@/scripts/motion/runtime'

export interface TextRevealOptions {
  targets: HTMLElement[]
  x?: number
  y?: number
  scale?: number
  blur?: number
  duration?: number
  stagger?: number
}

export function playTextReveal(
  targets: HTMLElement[],
  from: { x: number; y: number; scale: number; blur: number },
  timing: { duration: number; stagger: number; delay?: number }
) {
  const { x, y, scale, blur } = from
  let timeline: gsap.core.Timeline | undefined

  try {
    timeline = gsap.timeline({ paused: true })
    timeline
      .fromTo(
        targets,
        {
          autoAlpha: 0,
          x,
          y,
          scale,
          filter: `blur(${blur}px)`,
        },
        {
          autoAlpha: 1,
          x: 0,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          ...timing,
          ease: 'power3.out',
          clearProps: CLEARED_REVEAL_PROPS,
        }
      )
      .play(0)
  } catch (error) {
    timeline?.clear()
    timeline?.kill()
    gsap.set(targets, { clearProps: CLEARED_REVEAL_PROPS })
    throw error
  }
}

export const revealOnLoad = ({
  targets,
  x = 0,
  y = 20,
  scale = 1,
  blur = 3,
  duration = 0.72,
  stagger = 0.09,
  delay = 0.08,
}: TextRevealOptions & { delay?: number }) => {
  if (!targets.length) return

  playTextReveal(targets, { x, y, scale, blur }, { duration, stagger, delay })
}
