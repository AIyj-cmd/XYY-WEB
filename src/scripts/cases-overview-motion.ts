import { initializeSupplementalReveal } from './motion/supplemental-reveal'

// Only static siblings of the existing card, FAQ and CTA interactions participate.
const targetGroups = [
  '.cases-grid-section__heading .cases-kicker, #cases-grid-heading, .cases-grid-section__heading > p',
  '.cases-data-note',
  '.cases-logo-wall header .cases-kicker, #cases-logo-wall-heading',
  '.cases-logo-wall__inner > .cases-logo-wall__grid > .cases-logo-wall__item',
  '.case-values__heading > p, #value-heading',
  '.case-values__list > .case-value-item',
  '#page-faq-heading',
  '.conversion-cta__message > .conversion-cta__eyebrow, #cases-conversion-cta-heading, .conversion-cta__message > .conversion-cta__description',
  '.conversion-cta__preparation > aside > p, .conversion-cta__preparation > aside > ol > li',
]

initializeSupplementalReveal(targetGroups, 'cases overview')
