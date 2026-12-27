'use client'

import { StackedBars } from '@marketplace/web-kit/catalog/stacked-bars/stacked-bars'
import {
  STACKED_BARS_SAMPLE_SERIES,
  sampleStackedBarsData,
} from '@marketplace/web-kit/catalog/stacked-bars/stacked-bars-data'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useMessages } from '../../i18n/client'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from './demo-bridge'
import { useDemoAutoplay } from './use-demo-autoplay'

export function StackedBarsRuntime() {
  const m = useMessages().craft.stackedBars
  const [values, setValues] = useState({ bars: 12, gap: 6 })
  const data = useMemo(() => sampleStackedBarsData(m.months), [m.months])
  const series = useMemo(
    () =>
      STACKED_BARS_SAMPLE_SERIES.map((entry, index) => ({
        ...entry,
        label: m.series[index] ?? entry.label,
      })),
    [m.series],
  )
  const sceneRef = useRef<HTMLElement>(null)
  /* a press selects a column, and pressing the selected one clears it */
  const press = (column: Element | null | undefined) =>
    column?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))

  useDemoAutoplay({
    everyMs: 900,
    step: (count) => {
      const columns = sceneRef.current?.querySelectorAll('[role="option"]')
      if (columns?.length) press(columns[count % columns.length])
    },
    stop: () => press(sceneRef.current?.querySelector('[role="option"][aria-selected="true"]')),
  })

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const message = parseDemoMessage(event.data)
      if (message?.type !== 'knobs') return
      setValues((current) => ({
        bars: typeof message.values.bars === 'number' ? message.values.bars : current.bars,
        gap: typeof message.values.gap === 'number' ? message.values.gap : current.gap,
      }))
    }

    window.addEventListener('message', onMessage)
    if (window.parent !== window) {
      window.parent.postMessage(
        { source: DEMO_CHANNEL, version: DEMO_PROTOCOL_VERSION, type: 'ready' },
        '*',
      )
    }
    return () => window.removeEventListener('message', onMessage)
  }, [])

  return (
    <main ref={sceneRef} className="grid min-h-screen place-items-center bg-zinc-950 p-4 sm:p-8">
      <div className="w-full max-w-3xl">
        <StackedBars
          data={data}
          series={series}
          bars={values.bars}
          gap={values.gap}
          labels={m.labels}
          locale={m.locale}
        />
      </div>
    </main>
  )
}
