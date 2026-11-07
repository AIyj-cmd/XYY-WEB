import { initializeSupplementalReveal } from './motion/supplemental-reveal'

// Keep the hero, diagrams and links outside the static-copy reveal groups.
initializeSupplementalReveal(
  [
    '.digital-section-heading > p, #modules-heading',
    '.digital-module-grid > .digital-module',
    '.digital-chain__grid > div > .digital-kicker, #chain-heading',
    '.digital-chain__grid > div > ol > li',
    '.external-report-reference > div:first-child > p, #report-reference-digital-wms, .external-report-reference > p',
    '[aria-labelledby="digital-conversion-cta-heading"] .conversion-cta__message > .conversion-cta__eyebrow, #digital-conversion-cta-heading, [aria-labelledby="digital-conversion-cta-heading"] .conversion-cta__message > .conversion-cta__description',
    '[aria-labelledby="digital-conversion-cta-heading"] .conversion-cta__preparation > aside > ol > li',
  ],
  'digital operations'
)
