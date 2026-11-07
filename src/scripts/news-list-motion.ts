import { initializeSupplementalReveal } from './motion/supplemental-reveal'

// Preserve card hover, filters, research links, view-all controls and empty states.
initializeSupplementalReveal(
  [
    '[data-news-list-copy="eyebrow"], #news-list-heading',
    '[data-news-list-copy="research"]',
    '#page-faq-heading',
    '[aria-labelledby="news-conversion-cta-heading"] .conversion-cta__message > .conversion-cta__eyebrow, #news-conversion-cta-heading, [aria-labelledby="news-conversion-cta-heading"] .conversion-cta__message > .conversion-cta__description',
    '[aria-labelledby="news-conversion-cta-heading"] .conversion-cta__preparation > aside > p, [aria-labelledby="news-conversion-cta-heading"] .conversion-cta__preparation > aside > ol > li',
  ],
  'news list'
)
