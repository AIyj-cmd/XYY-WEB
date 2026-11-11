function activateDesktopFont(link: HTMLLinkElement) {
  // Activate after both weights are available, so bold text does not first
  // download regular-weight shards while its stylesheet is still loading.
  if (document.readyState !== 'complete') {
    window.addEventListener('load', () => activateDesktopFont(link), { once: true })
    return
  }
  if (window.matchMedia('(min-width: 768px)').matches) {
    link.media = 'all'
  }
}

document.querySelectorAll<HTMLLinkElement>('[data-deferred-desktop-font]').forEach((link) => {
  link.addEventListener('load', () => activateDesktopFont(link), { once: true })
  if (link.sheet) activateDesktopFont(link)
})
