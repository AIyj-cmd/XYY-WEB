export const createSupplementalRevealState = (element: HTMLElement, distance: number) => {
  const properties = ['opacity', 'transform'] as const
  const original = properties.map((property) => ({
    property,
    value: element.style.getPropertyValue(property),
    priority: element.style.getPropertyPriority(property),
  }))
  const computed = getComputedStyle(element)
  const opacity = Number.parseFloat(computed.opacity)
  const transform = computed.transform === 'none' ? '' : computed.transform
  const state = {
    offset: 0,
    render(progress: number) {
      state.offset = distance * (1 - progress)
      element.style.setProperty('opacity', String(opacity * progress), original[0].priority)
      element.style.setProperty(
        'transform',
        `translateY(${state.offset}px) ${transform}`.trim(),
        original[1].priority
      )
    },
    restore() {
      for (const { property, value, priority } of original) {
        if (value) element.style.setProperty(property, value, priority)
        else element.style.removeProperty(property)
      }
      state.offset = 0
    },
  }
  return state
}
