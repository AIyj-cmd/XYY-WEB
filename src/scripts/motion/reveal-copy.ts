import { playTextReveal, type TextRevealOptions } from './reveal-entrance'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export const revealCopyOnScroll = ({
  trigger,
  targets,
  start = 'top 84%',
  x = 0,
  y = 28,
  scale = 1,
  blur = 4,
  duration = 0.82,
  stagger = 0.12,
}: TextRevealOptions & { trigger: HTMLElement; start?: string }) => {
  if (!targets.length) return

  ScrollTrigger.create({
    trigger,
    start,
    once: true,
    onEnter: () => playTextReveal(targets, { x, y, scale, blur }, { duration, stagger }),
  })
}
