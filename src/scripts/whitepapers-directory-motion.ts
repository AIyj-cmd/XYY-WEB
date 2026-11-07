import { initializeSupplementalReveal } from './motion/supplemental-reveal'

// Covers, issue cards, publication figures and reading/download links stay unchanged.
const cta =
  '[aria-labelledby="publications-conversion-cta-heading"], [aria-labelledby="english-whitepapers-conversion-cta-heading"]'
initializeSupplementalReveal(
  [
    '[data-whitepapers-copy="eyebrow"], #issues-heading',
    '#page-faq-heading',
    `:is(${cta}) .conversion-cta__message > .conversion-cta__eyebrow, :is(${cta}) .conversion-cta__message > h2, :is(${cta}) .conversion-cta__message > .conversion-cta__description`,
    `:is(${cta}) .conversion-cta__preparation > aside > p, :is(${cta}) .conversion-cta__preparation > aside > ol > li`,
  ],
  'whitepapers directory'
)
