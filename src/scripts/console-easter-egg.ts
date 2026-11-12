const lines = [
  '后来我没有再点开你的头像。',
  '',
  '只是偶尔，',
  '还会把想说的话打完，',
  '再一个字一个字删掉。',
  '',
  '光标一直在闪。',
  '好像它也在等你。',
  '',
  '[消息未发送]',
  '输入 again() ',
]

export function installConsoleEasterEgg(host: Window & typeof globalThis = window) {
  if ('again' in host) return

  let attempts = 0
  let timer: number | undefined
  let index = 0
  Object.assign(host, {
    again: () => (attempts++ === 0 ? '这次也没有发出去。' : '其实已经没有收件人了。'),
  })

  const printNext = () => {
    const greyStyle = 'color: #888; font: 12px monospace'
    const accentStyle = 'color: #a65019; font: 12px monospace'
    if (index === lines.length - 1) host.console.log(`%c${lines[index]}%c▍`, greyStyle, accentStyle)
    else host.console.log(`%c${lines[index]}`, index === lines.length - 2 ? accentStyle : greyStyle)
    index += 1
    if (index < lines.length) timer = host.setTimeout(printNext, 500)
    else timer = undefined
  }
  const start = () => {
    timer = host.setTimeout(printNext, 500)
  }
  const stop = () => {
    host.removeEventListener('load', start)
    if (timer !== undefined) host.clearTimeout(timer)
    timer = undefined
  }

  host.addEventListener('pagehide', stop, { once: true })
  if (host.document.readyState === 'complete') start()
  else host.addEventListener('load', start, { once: true })
}
