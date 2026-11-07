import { initializeSupplementalReveal } from './motion/supplemental-reveal'

// Keep the hero reveal, headings with figures, dialogs and gallery interactions unchanged.
initializeSupplementalReveal(
  [
    '.about-introduction__content > .about-introduction__eyebrow, .about-introduction__content > .about-introduction__brand, .about-introduction__content > .about-introduction__subtitle',
    '#about-overview-heading',
    '.about-gallery__intro > p:not(.about-gallery__hint), #about-gallery-heading',
    '.external-reports__heading > p, #external-reports-heading, .external-reports__heading > span',
  ],
  'about copy'
)
