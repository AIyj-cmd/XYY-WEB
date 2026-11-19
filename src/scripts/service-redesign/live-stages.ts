const stages = document.querySelector<HTMLElement>('[data-live-stages]')

if (stages) {
  const tabs = Array.from(stages.querySelectorAll<HTMLButtonElement>('[data-live-stage-tab]'))
  const panels = Array.from(stages.querySelectorAll<HTMLElement>('[data-live-stage-panel]'))
  const tablist = stages.querySelector<HTMLElement>('[role="tablist"]')
  const compactViewport = window.matchMedia('(max-width: 760px)')
  const stageRun = new WeakMap<HTMLElement, number>()
  const syncOrientation = () =>
    tablist?.setAttribute('aria-orientation', compactViewport.matches ? 'horizontal' : 'vertical')
  const animateStage = (panel: HTMLElement) => {
    if (panel.dataset.liveStageEntering) {
      delete panel.dataset.liveStageEntering
      void panel.offsetWidth
    }

    const run = (stageRun.get(panel) ?? 0) + 1
    stageRun.set(panel, run)
    const finish = () => {
      if (stageRun.get(panel) === run) delete panel.dataset.liveStageEntering
    }
    panel.dataset.liveStageEntering = 'true'
    requestAnimationFrame(() => {
      if (stageRun.get(panel) !== run) return
      const animation = panel
        .getAnimations()
        .find(
          (candidate): candidate is CSSAnimation =>
            candidate instanceof CSSAnimation && candidate.animationName === 'live-stage-switch'
        )
      if (!animation) return finish()
      void animation.finished.then(finish, finish)
    })
  }
  const select = (index: number, focus = false) => {
    tabs.forEach((tab, tabIndex) => {
      const active = tabIndex === index
      tab.setAttribute('aria-selected', String(active))
      tab.tabIndex = active ? 0 : -1
      if (active && focus) tab.focus()
    })
    panels.forEach((panel, panelIndex) => {
      const active = panelIndex === index
      panel.hidden = !active
      panel.tabIndex = active ? 0 : -1
      if (active) {
        animateStage(panel)
      }
    })
  }
  stages.dataset.enhanced = 'true'
  syncOrientation()
  compactViewport.addEventListener('change', syncOrientation)
  select(0)
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index))
    tab.addEventListener('keydown', (event) => {
      const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End']
      if (!keys.includes(event.key)) return
      event.preventDefault()
      const offset = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1
      const next =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? tabs.length - 1
            : (index + offset + tabs.length) % tabs.length
      select(next, true)
    })
  })
}
