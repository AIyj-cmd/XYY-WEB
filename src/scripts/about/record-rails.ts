for (const section of document.querySelectorAll<HTMLElement>('[data-record-rail]')) {
  const controls = section.querySelector<HTMLElement>('[data-record-controls]')
  const previous = section.querySelector<HTMLButtonElement>('[data-record-previous]')
  const next = section.querySelector<HTMLButtonElement>('[data-record-next]')
  const track = section.querySelector<HTMLElement>('[data-record-track]')
  const status = section.querySelector<HTMLElement>('[data-record-status]')
  if (!controls || !previous || !next || !track || !status) continue

  const cards = Array.from(track.children)
  let target: number | undefined
  let lastRange = ''

  const sync = (announce = false) => {
    const max = track.scrollWidth - track.clientWidth
    controls.hidden = max <= 1
    previous.setAttribute('aria-disabled', String(track.scrollLeft <= 1))
    next.setAttribute('aria-disabled', String(track.scrollLeft >= max - 1))

    const { left, right } = track.getBoundingClientRect()
    const visible = cards.flatMap((card, index) => {
      const rect = card.getBoundingClientRect()
      return rect.left >= left - 1 && rect.right <= right + 1 ? [index + 1] : []
    })
    const first = visible[0]
    const last = visible.at(-1)
    if (!first || !last) return

    const range = first === last ? String(first) : `${first}–${last}`
    if (announce && range !== lastRange) {
      status.textContent =
        section.dataset.locale === 'en'
          ? `Items ${range} of ${cards.length}`
          : `第 ${range} 项，共 ${cards.length} 项`
    }
    lastRange = range
  }

  const move = (direction: -1 | 1) => {
    const current = target ?? track.scrollLeft
    const max = track.scrollWidth - track.clientWidth
    const { left } = track.getBoundingClientRect()
    const positions = cards.map((card) =>
      Math.min(max, card.getBoundingClientRect().left - left + track.scrollLeft)
    )
    const destination =
      direction === 1
        ? positions.find((position) => position > current + 1)
        : positions.findLast((position) => position < current - 1)
    if (destination === undefined) return

    target = destination
    track.scrollTo({ left: destination })
  }

  const settle = () => {
    target = undefined
    sync(true)
  }

  previous.addEventListener('click', () => move(-1))
  next.addEventListener('click', () => move(1))
  if ('onscrollend' in window) {
    track.addEventListener('scrollend', settle)
  } else {
    let timer = 0
    track.addEventListener('scroll', () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(settle, 150)
    })
  }
  track.addEventListener('pointerdown', () => {
    target = undefined
  })
  new ResizeObserver(() => {
    target = undefined
    sync()
  }).observe(track)
  sync()
}
