import { initializeSupplementalReveal } from './motion/supplemental-reveal'

const scrollContainer = document.querySelector<HTMLElement>(
  '#product-video-scroll[data-product-video-scroll]'
)

// Preserve video copy, metrics, navigation and footer interactions.
if (scrollContainer?.querySelector('#assurance')) {
  initializeSupplementalReveal(
    [
      '#assurance-heading, #assurance > .warehouse-shell > .assurance-heading > .assurance-heading__intro > p',
      '#assurance > .warehouse-shell > .assurance-mechanisms > h3',
      '#assurance > .warehouse-shell > .assurance-mechanisms > .assurance-mechanisms__list > article > div',
    ],
    'product assurance',
    scrollContainer
  )
}
