'use client'

/**
 * Keeps the demo iframe in step with the popup: knob values and whether the
 * demo should play by itself.
 */
import { type RefObject, useEffect, useRef } from 'react'
import {
  createAutoplayMessage,
  createKnobsMessage,
  createThemeMessage,
  type DemoTheme,
  parseDemoMessage,
} from '../../../features/demo/demo-bridge'
import type { DemoValues } from '../../../features/demo/demo-manifest'

export function useBenchFrame(
  frameRef: RefObject<HTMLIFrameElement | null>,
  values: DemoValues,
  playing: boolean,
  stageTheme: DemoTheme = 'dark',
): void {
  const latest = useRef({ values, playing, stageTheme })

  useEffect(() => {
    latest.current.values = values
    /* Send at most one update per frame, however fast the slider moves. */
    const frame = requestAnimationFrame(() => {
      frameRef.current?.contentWindow?.postMessage(createKnobsMessage(values), '*')
    })
    return () => cancelAnimationFrame(frame)
  }, [frameRef, values])

  useEffect(() => {
    latest.current.playing = playing
    frameRef.current?.contentWindow?.postMessage(createAutoplayMessage(playing), '*')
  }, [frameRef, playing])

  useEffect(() => {
    latest.current.stageTheme = stageTheme
    frameRef.current?.contentWindow?.postMessage(createThemeMessage(stageTheme), '*')
  }, [frameRef, stageTheme])

  useEffect(() => {
    /* The demo says "ready" once its script runs; answer with the current
       state so a reopened tab shows the same settings. Only the iframe's own
       window counts as a sender. */
    const onMessage = (event: MessageEvent) => {
      const frame = frameRef.current?.contentWindow
      if (!frame || event.source !== frame) return
      if (parseDemoMessage(event.data)?.type !== 'ready') return
      frame.postMessage(createKnobsMessage(latest.current.values), '*')
      frame.postMessage(createAutoplayMessage(latest.current.playing), '*')
      frame.postMessage(createThemeMessage(latest.current.stageTheme), '*')
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [frameRef])
}
