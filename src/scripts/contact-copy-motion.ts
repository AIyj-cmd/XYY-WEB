import { initializeSupplementalReveal } from './motion/supplemental-reveal'

// Form controls, feedback, phone links and their ancestors remain outside these groups.
initializeSupplementalReveal(
  [
    '[data-contact-copy="info-heading"]',
    '[data-contact-copy="phone-heading"], [data-contact-copy="international-heading"], [data-contact-copy="address-heading"]',
    '[data-contact-copy="address-label"], [data-contact-copy="address"]',
  ],
  'contact copy'
)
