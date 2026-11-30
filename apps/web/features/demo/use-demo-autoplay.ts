'use client'

/**
 * Lets a demo runtime play by itself while the popup's Animate tab is open.
 * The page sends `autoplay`; the runtime acts on its own component the way a
 * visitor would, once at the start and then every `everyMs`.
 */
import { useEffect, useRef } from 'react'
import { parseDemoMessage } from './demo-bridge'

export function useDemoAutoplay({
  step,
  stop,
  everyMs,
}: {
  /* one move of the demonstration; `count` starts at 0 */
  step: (count: number) => void
  /* puts the component back to rest */
  stop?: () => void
  everyMs: number
}): void {
  const latest = useRef({ step, stop })
  latest.current = { step, stop }

  useEffect(() => {
    let timer: number | undefined
    let count = 0
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const message = parseDemoMessage(event.data)
      if (message?.type !== 'autoplay') return
      if (message.on && timer === undefined) {
        count = 0
        latest.current.step(count)
        timer = window.setInterval(() => latest.current.step(++count), everyMs)
      } else if (!message.on && timer !== undefined) {
        window.clearInterval(timer)
        timer = undefined
        latest.current.stop?.()
      }
    }
    window.addEventListener('message', onMessage)
    return () => {
      window.removeEventListener('message', onMessage)
      window.clearInterval(timer)
    }
  }, [everyMs])
}
