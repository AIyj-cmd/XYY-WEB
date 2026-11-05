import { aboutHeroCaptions } from '@/i18n/about-ui-captions'
import { scheduleAboutVideo } from './video-loading'

const video = document.getElementById('hero-bg-video') as HTMLVideoElement | null
const captionEl = document.getElementById('hero-caption')
const playBtn = document.getElementById('hero-video-btn')
const muteBtn = document.getElementById('hero-mute-btn')
const iconPause = document.getElementById('icon-pause')
const iconPlay = document.getElementById('icon-play')
const iconMuted = document.getElementById('icon-muted')
const iconUnmuted = document.getElementById('icon-unmuted')
const videoLabel = document.getElementById('btn-label')
const pauseLabel = playBtn?.dataset.aboutVideoPause ?? '暂停视频'
const playLabel = playBtn?.dataset.aboutVideoPlay ?? '播放视频'
const unmuteLabel = muteBtn?.dataset.aboutVideoUnmute ?? '开启声音'
const muteLabel = muteBtn?.dataset.aboutVideoMute ?? '静音'
const captions = aboutHeroCaptions(
  (video?.dataset.aboutLocale as 'zh-CN' | 'en' | undefined) ?? 'zh-CN'
)
const controller = new AbortController()
const { signal } = controller
const loader = video ? scheduleAboutVideo(video) : undefined
const syncPlayState = () => {
  const paused = video?.paused ?? true
  iconPause?.classList.toggle('hidden', paused)
  iconPlay?.classList.toggle('hidden', !paused)
  if (videoLabel) videoLabel.textContent = paused ? playLabel : pauseLabel
  playBtn?.setAttribute('aria-label', paused ? playLabel : pauseLabel)
}
syncPlayState()
video?.addEventListener('play', syncPlayState, { signal })
video?.addEventListener('pause', syncPlayState, { signal })

playBtn?.addEventListener(
  'click',
  () => {
    if (!video) return
    if (video.paused) {
      void loader?.play()
    } else {
      video.pause()
    }
  },
  { signal }
)

video?.addEventListener(
  'timeupdate',
  () => {
    if (!captionEl) return
    const cue = captions.find(
      ({ start, end }) => video.currentTime >= start && video.currentTime < end
    )
    if (cue) {
      if (captionEl.textContent !== cue.text) captionEl.textContent = cue.text
      captionEl.classList.remove('opacity-0')
    } else {
      captionEl.classList.add('opacity-0')
    }
  },
  { signal }
)

muteBtn?.addEventListener(
  'click',
  () => {
    if (!video) return
    video.muted = !video.muted
    iconMuted?.classList.toggle('hidden', !video.muted)
    iconUnmuted?.classList.toggle('hidden', video.muted)
    muteBtn.setAttribute('aria-label', video.muted ? unmuteLabel : muteLabel)
  },
  { signal }
)

const dispose = () => {
  loader?.dispose()
  controller.abort()
}
window.addEventListener(
  'pagehide',
  (event) => {
    if (event.persisted) loader?.suspend()
    else dispose()
  },
  { signal }
)
window.addEventListener(
  'pageshow',
  (event) => {
    if (!event.persisted) return
    loader?.resume()
    syncPlayState()
  },
  { signal }
)
document.addEventListener('astro:before-swap', dispose, { once: true, signal })
