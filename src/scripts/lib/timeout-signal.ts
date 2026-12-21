export interface TimeoutSignalHandle {
  signal: AbortSignal
  clear: () => void
}

/**
 * Provides an abort signal that times out after `ms`, falling back to
 * AbortController + setTimeout on older iOS Safari / WeChat WebViews that lack
 * AbortSignal.timeout().
 */
export function createTimeoutSignal(
  ms: number,
  abortSignalCtor: typeof AbortSignal = AbortSignal
): TimeoutSignalHandle {
  if (typeof abortSignalCtor.timeout === 'function') {
    return { signal: abortSignalCtor.timeout(ms), clear: () => {} }
  }
  const controller = new AbortController()
  const timer = setTimeout(() => {
    controller.abort(new DOMException('The operation timed out.', 'TimeoutError'))
  }, ms)
  return {
    signal: controller.signal,
    clear: () => clearTimeout(timer),
  }
}
