import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { installConsoleEasterEgg } from '@/scripts/console-easter-egg'

function fixture(readyState = 'loading') {
  const host = Object.assign(new EventTarget(), {
    document: { readyState },
    console: { log: vi.fn() },
    setTimeout: (callback: () => void, delay: number) => setTimeout(callback, delay),
    clearTimeout: (timer: ReturnType<typeof setTimeout>) => clearTimeout(timer),
  })
  return host as unknown as Window & typeof globalThis & { again: () => string }
}

describe('console easter egg', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('prints once in order after load and returns both replies', () => {
    const host = fixture()
    installConsoleEasterEgg(host)
    installConsoleEasterEgg(host)
    vi.advanceTimersByTime(1000)
    expect(host.console.log).not.toHaveBeenCalled()
    host.dispatchEvent(new Event('load'))
    vi.runAllTimers()
    expect(vi.mocked(host.console.log).mock.calls.map(([line]) => line)).toEqual([
      '%c后来我没有再点开你的头像。',
      '%c',
      '%c只是偶尔，',
      '%c还会把想说的话打完，',
      '%c再一个字一个字删掉。',
      '%c',
      '%c光标一直在闪。',
      '%c好像它也在等你。',
      '%c',
      '%c[消息未发送]',
      '%c输入 again() %c▍',
    ])
    expect(vi.mocked(host.console.log).mock.calls.at(-1)).toEqual([
      '%c输入 again() %c▍',
      'color: #888; font: 12px monospace',
      'color: #a65019; font: 12px monospace',
    ])
    expect([host.again(), host.again(), host.again()]).toEqual([
      '这次也没有发出去。',
      '其实已经没有收件人了。',
      '其实已经没有收件人了。',
    ])
  })

  it('preserves an existing again', () => {
    const host = fixture('complete')
    const existing = () => 'existing'
    host.again = existing
    installConsoleEasterEgg(host)
    vi.runAllTimers()
    expect(host.again).toBe(existing)
    expect(host.console.log).not.toHaveBeenCalled()
  })

  it.each(['loading', 'complete'])('stops on pagehide while %s', (readyState) => {
    const host = fixture(readyState)
    installConsoleEasterEgg(host)
    host.dispatchEvent(new Event('pagehide'))
    host.dispatchEvent(new Event('load'))
    vi.runAllTimers()
    expect(host.console.log).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })
})
