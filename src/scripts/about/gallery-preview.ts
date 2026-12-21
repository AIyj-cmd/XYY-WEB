import { hydrateGalleryOnApproach } from './gallery-hydration'
import { positionGalleryPreview } from './gallery-preview-position'

function initGalleryPreview() {
  const gallery = document.querySelector<HTMLElement>('[data-about-gallery]')
  const preview = document.querySelector<HTMLElement>('[data-gallery-preview]')
  const previewImage = preview?.querySelector<HTMLImageElement>('[data-gallery-preview-image]')
  const dialog = document.querySelector<HTMLDialogElement>('[data-gallery-dialog]')
  const dialogImage = dialog?.querySelector<HTMLImageElement>('[data-gallery-dialog-image]')
  const closeButton = dialog?.querySelector<HTMLButtonElement>('[data-gallery-close]')
  if (!gallery || !preview || !previewImage || !dialog || !dialogImage || !closeButton) return
  if (gallery.dataset.previewReady) return
  gallery.dataset.previewReady = 'true'
  const controller = new AbortController()
  const { signal } = controller
  let active: HTMLAnchorElement | null = null
  let opener: HTMLAnchorElement | null = null
  let closeTimer: ReturnType<typeof setTimeout> | undefined
  let keyboardPreview = false
  let suppressPreview = false
  let hoverDismissed = false
  let mousePosition: { x: number; y: number } | null = null

  const supportsPopover =
    Object.hasOwn(HTMLElement.prototype, 'popover') && typeof preview.showPopover === 'function'
  if (!supportsPopover) preview.dataset.popoverFallback = 'true'
  const isPreviewOpen = () =>
    supportsPopover ? preview.matches(':popover-open') : preview.classList.contains('is-open')
  const cancelClose = () => clearTimeout(closeTimer)
  const hidePreview = () => {
    cancelClose()
    if (isPreviewOpen()) {
      if (supportsPopover) preview.hidePopover()
      else {
        preview.classList.remove('is-open')
        preview.setAttribute('aria-hidden', 'true')
      }
    }
    active = null
  }
  const fillImage = (
    target: HTMLImageElement,
    link: HTMLAnchorElement,
    source: HTMLImageElement
  ) => {
    target.src = link.href
    target.alt = source.alt
    target.width = Number(source.getAttribute('width'))
    target.height = Number(source.getAttribute('height'))
  }
  const showPreview = (link: HTMLAnchorElement, fromKeyboard = false) => {
    if (suppressPreview || dialog.open || (hoverDismissed && !fromKeyboard)) return
    const image = link.querySelector('img')
    if (!image) return
    cancelClose()
    active = link
    keyboardPreview = fromKeyboard
    fillImage(previewImage, link, image)
    positionGalleryPreview(preview, link, image)
    if (!isPreviewOpen()) {
      if (supportsPopover) preview.showPopover()
      else {
        preview.classList.add('is-open')
        preview.setAttribute('aria-hidden', 'false')
      }
    }
  }
  const scheduleClose = () => {
    cancelClose()
    closeTimer = setTimeout(() => {
      if (preview.matches(':hover') || active?.matches(':hover')) return
      if (keyboardPreview && active === document.activeElement) return
      hidePreview()
    }, 180)
  }
  const openDialog = (link: HTMLAnchorElement) => {
    const image = link.querySelector('img')
    if (!image) return
    suppressPreview = true
    hidePreview()
    opener = link
    fillImage(dialogImage, link, image)
    if (typeof dialog.showModal === 'function') {
      dialog.showModal()
      document.documentElement.classList.add('about-gallery-dialog-open')
      closeButton.focus()
    } else {
      window.open(link.href, '_blank', 'noopener,noreferrer')
      suppressPreview = false
    }
  }

  const bindThumbnail = (link: HTMLAnchorElement) => {
    link.setAttribute('aria-haspopup', 'dialog')
    link.addEventListener(
      'pointerenter',
      (event) => {
        if (event.pointerType === 'mouse') showPreview(link)
      },
      { signal }
    )
    link.addEventListener('pointerleave', scheduleClose, { signal })
    link.addEventListener(
      'focus',
      () => {
        if (link.matches(':focus-visible')) showPreview(link, true)
      },
      { signal }
    )
    link.addEventListener('blur', scheduleClose, { signal })
    link.addEventListener(
      'click',
      (event) => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
          return
        event.preventDefault()
        openDialog(link)
      },
      { signal }
    )
  }
  hydrateGalleryOnApproach(gallery, bindThumbnail, signal)
  preview.addEventListener('pointerenter', cancelClose, { signal })
  preview.addEventListener('pointerleave', scheduleClose, { signal })
  closeButton.addEventListener('click', () => dialog.close(), { signal })
  dialog.addEventListener(
    'click',
    (event) => {
      if (event.target === dialog) dialog.close()
    },
    { signal }
  )
  dialog.addEventListener(
    'close',
    () => {
      document.documentElement.classList.remove('about-gallery-dialog-open')
      opener?.focus({ preventScroll: true })
      opener = null
      queueMicrotask(() => {
        suppressPreview = false
      })
    },
    { signal }
  )
  document.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse') return
      const moved =
        !mousePosition || mousePosition.x !== event.clientX || mousePosition.y !== event.clientY
      mousePosition = { x: event.clientX, y: event.clientY }
      if (!hoverDismissed || !moved) return
      hoverDismissed = false
      const link =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>('[data-gallery-thumbnail]')
          : null
      if (link && gallery.contains(link)) showPreview(link)
    },
    { capture: true, passive: true, signal }
  )
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape') return
      // Hiding the popover can expose another thumbnail beneath a stationary pointer.
      if (isPreviewOpen()) hoverDismissed = true
      hidePreview()
    },
    { signal }
  )
  window.addEventListener('scroll', hidePreview, { passive: true, signal })
  window.addEventListener('resize', hidePreview, { signal })
  window.addEventListener('pagehide', hidePreview, { signal })
  document.addEventListener(
    'astro:before-swap',
    () => {
      hidePreview()
      if (dialog.open) dialog.close()
      document.documentElement.classList.remove('about-gallery-dialog-open')
      controller.abort()
      delete gallery.dataset.previewReady
    },
    { once: true, signal }
  )
}

initGalleryPreview()
document.addEventListener('astro:page-load', initGalleryPreview)
