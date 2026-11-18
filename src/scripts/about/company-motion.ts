const company = document.querySelector<HTMLElement>('.company-page')
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')

if (company && !motionPreference.matches && 'IntersectionObserver' in window) {
  const targets = company.querySelectorAll<HTMLElement>('[data-about-motion]')
  const reveal: IntersectionObserverCallback = (entries, observer) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue

      observer.unobserve(target)
      if (!motionPreference.matches && !target.matches(':focus-within')) {
        target.setAttribute('data-about-entered', '')
      }
    }
  }
  const observer = new IntersectionObserver(reveal, { rootMargin: '0px 0px 12px' })
  const featureObserver = new IntersectionObserver(reveal, { rootMargin: '0px 0px -88px' })

  for (const target of targets) {
    const isFeature = target.closest('.company-lead, .company-culture, .company-work')
    const observerForTarget = isFeature ? featureObserver : observer
    observerForTarget.observe(target)
  }

  company.addEventListener('focusin', ({ target }) => {
    if (target instanceof Element)
      target.closest('[data-about-entered]')?.removeAttribute('data-about-entered')
  })

  motionPreference.addEventListener(
    'change',
    () => {
      observer.disconnect()
      featureObserver.disconnect()
      targets.forEach((target) => target.removeAttribute('data-about-entered'))
    },
    { once: true }
  )
}
