const scrollContainer = document.querySelector<HTMLElement>('[data-product-video-scroll]')
const section = scrollContainer?.querySelector<HTMLElement>('#assurance')
const frame = section?.querySelector('.assurance-photo__frame')

if (section && frame && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        section.dataset.assuranceEntered = ''
      }
      observer.disconnect()
    },
    { root: scrollContainer, threshold: 0.15 }
  )
  observer.observe(frame)
}
