import { initializeSupplementalReveal } from './motion/supplemental-reveal'

// Article content and related-card interactions remain immediately readable.
const relatedHeadings = '#related-heading, #related-insights-heading'
if (document.querySelector(relatedHeadings)) {
  initializeSupplementalReveal([relatedHeadings], 'news detail')
}
