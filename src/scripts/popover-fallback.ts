/**
 * Progressive fallback for declarative `popovertarget` buttons on older Safari /
 * WeChat WebViews that do not implement the native Popover API.
 */
export function initPopoverFallback(
  doc: Document = document,
  elementProto: object = HTMLElement.prototype
) {
  if (Object.hasOwn(elementProto, 'popover')) return () => {}
  const controller = new AbortController()
  const { signal } = controller

  const closeAll = () => {
    doc.querySelectorAll<HTMLElement>('[popover][data-popover-open]').forEach((el) => {
      el.removeAttribute('data-popover-open')
      el.hidden = true
    })
  }

  doc.querySelectorAll<HTMLElement>('[popover="auto"]').forEach((el) => {
    el.setAttribute('data-popover-fallback', 'true')
    el.hidden = true
  })

  doc.addEventListener(
    'click',
    (event) => {
      const target = event.target instanceof Element ? event.target : null
      const trigger = target?.closest<HTMLButtonElement>('button[popovertarget]')
      if (trigger) {
        const id = trigger.getAttribute('popovertarget')
        const popover = id ? doc.getElementById(id) : null
        if (!popover) return
        const action = trigger.getAttribute('popovertargetaction') ?? 'toggle'
        const isOpen = popover.hasAttribute('data-popover-open')
        if (action === 'hide' || (action === 'toggle' && isOpen)) {
          popover.removeAttribute('data-popover-open')
          popover.hidden = true
        } else {
          closeAll()
          popover.setAttribute('data-popover-open', 'true')
          popover.hidden = false
        }
        return
      }
      if (target && !target.closest('[popover][data-popover-open]')) closeAll()
    },
    { signal }
  )

  doc.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape') closeAll()
    },
    { signal }
  )

  return () => controller.abort()
}

if (typeof document !== 'undefined' && typeof HTMLElement !== 'undefined') {
  initPopoverFallback()
}
