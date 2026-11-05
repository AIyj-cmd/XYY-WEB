export async function loadGalleryImage(
  image: HTMLImageElement,
  gallery: HTMLElement,
  signal: AbortSignal
): Promise<void> {
  if (signal.aborted) return
  return new Promise((resolve) => {
    const source = image.dataset.src ?? ''
    let settled = false
    const settle = (failed = false) => {
      if (settled) return
      settled = true
      image.removeEventListener('load', onLoad)
      image.removeEventListener('error', onError)
      signal.removeEventListener('abort', onAbort)
      if (failed) {
        image.dataset.galleryImageFailed = 'true'
        gallery.dataset.galleryFailures = String(Number(gallery.dataset.galleryFailures ?? 0) + 1)
        console.error(`Unable to load gallery thumbnail: ${source}`)
      }
      resolve()
    }
    const onLoad = () => settle()
    const onError = () => settle(true)
    const onAbort = () => settle()
    image.addEventListener('load', onLoad, { once: true })
    image.addEventListener('error', onError, { once: true })
    signal.addEventListener('abort', onAbort, { once: true })
    // This bounded loader handles laziness; native lazy images outside the
    // viewport could otherwise prevent the next batch from ever starting.
    image.loading = 'eager'
    image.src = source
    delete image.dataset.src
    if (image.complete) settle(!image.naturalWidth)
  })
}

export function hydrateGalleryOnApproach(
  gallery: HTMLElement,
  bindThumbnail: (link: HTMLAnchorElement) => void,
  signal: AbortSignal
) {
  const grid = gallery.querySelector<HTMLElement>('[data-gallery-grid]')
  const source = gallery.querySelector<HTMLElement>('[data-gallery-source]')
  if (!grid || !source || signal.aborted) return
  let observer: IntersectionObserver | undefined
  let timer: number | undefined
  const begin = () => {
    if (signal.aborted || gallery.dataset.galleryLoading) return
    gallery.dataset.galleryLoading = 'true'
    observer?.disconnect()
    // The sole server-rendered copy also serves browsers without JavaScript.
    // Template contents are inert: remove image sources before moving into the DOM.
    const template = document.createElement('template')
    template.innerHTML = source.textContent ?? ''
    const figures = [...template.content.querySelectorAll<HTMLElement>('.about-gallery__figure')]
    const pending: HTMLImageElement[] = []
    for (const figure of figures) {
      const image = figure.querySelector('img')
      const link = figure.querySelector<HTMLAnchorElement>('[data-gallery-thumbnail]')
      if (image) {
        image.dataset.src = image.getAttribute('src') ?? ''
        image.removeAttribute('src')
        image.fetchPriority = 'low'
        pending.push(image)
      }
      if (link) bindThumbnail(link)
    }
    grid.append(...figures)
    const loadBatch = async () => {
      await Promise.all(
        pending.splice(0, 24).map((image) => loadGalleryImage(image, gallery, signal))
      )
      if (signal.aborted) return
      if (!pending.length) gallery.dataset.galleryLoaded = 'true'
      else timer = window.setTimeout(() => void loadBatch(), 120)
    }
    void loadBatch()
  }
  signal.addEventListener(
    'abort',
    () => {
      observer?.disconnect()
      window.clearTimeout(timer)
    },
    { once: true }
  )
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) begin()
      },
      { rootMargin: '240px 0px' }
    )
    observer.observe(gallery)
  } else {
    begin()
  }
}
