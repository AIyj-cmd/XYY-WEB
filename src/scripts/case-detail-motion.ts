import { initializeSupplementalReveal } from './motion/supplemental-reveal'

// Keep the hero, descriptive paragraphs, operating figures and links immediately readable.
initializeSupplementalReveal(
  [
    '[data-case-detail-copy="overview"], #case-overview-heading',
    '[data-case-detail-copy="scope"]',
    '[data-case-detail-copy="metrics"]',
    '[data-case-detail-copy="source"]',
    '.case-detail-contact .conversion-cta__message > .conversion-cta__eyebrow, #case-contact-heading, .case-detail-contact .conversion-cta__message > .conversion-cta__description',
    '.case-detail-contact .conversion-cta__preparation > aside > ol > li',
  ],
  'case detail'
)
