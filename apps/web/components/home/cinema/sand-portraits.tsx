'use client'

import { createFrameLoop, prefersReducedMotion } from '@marketplace/web-kit/lib/gsap'
import { Button } from '@marketplace/web-kit/ui/button'
/**
 * Interactive 2x Retina sand portrait stage positioned between the 3D video
 * loop and the footer. Loads sand coordinates on mount, adapts live to
 * Light/Dark theme changes, and sleeps the animation loop once grains settle.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { SAND_HEIGHT, SAND_WIDTH, type SandPalette } from './sand-colors'
import { SandControls, SandMakerCaptions } from './sand-controls'
import { type SandPayload, type SandPointer, SandSimulation } from './sand-physics'

function isDarkHtml(): boolean {
  if (typeof document === 'undefined') return false
  return document.documentElement.dataset.theme === 'dark'
}

export function SandPortraits() {
  const m = useMessages()
  const h = m.home
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const simRef = useRef<SandSimulation | null>(null)
  const loopRef = useRef<ReturnType<typeof createFrameLoop> | null>(null)
  const pointerRef = useRef<SandPointer>({ x: -999, y: -999, active: false })
  const loadRef = useRef<() => void>(() => {})
  const renderOnceRef = useRef<() => void>(() => {})

  const [palette, setPalette] = useState<SandPalette>('photo')
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const paletteRef = useRef<SandPalette>('photo')
  paletteRef.current = palette

  const wakeOrDraw = useCallback(() => {
    if (prefersReducedMotion()) renderOnceRef.current()
    else loopRef.current?.wake()
  }, [])

  useEffect(() => {
    const sim = simRef.current
    if (!sim) return
    sim.rebuildColors(palette, !isDarkHtml())
    wakeOrDraw()
  }, [palette, wakeOrDraw])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    let dead = false
    let visible = false
    let requested = false
    const reduced = prefersReducedMotion()
    const imgData = ctx.createImageData(SAND_WIDTH, SAND_HEIGHT)

    const paintFrame = (): boolean => {
      const sim = simRef.current
      if (!sim || dead) return false
      const moving = sim.stepAndRender(imgData.data, pointerRef.current, !isDarkHtml())
      ctx.putImageData(imgData, 0, 0)
      return moving
    }
    renderOnceRef.current = () => {
      paintFrame()
    }

    const loop = createFrameLoop(() => {
      if (!visible || dead || !paintFrame()) loop.sleep()
    })
    loopRef.current = loop

    const themeObserver = new MutationObserver(() => {
      if (!simRef.current) return
      simRef.current.rebuildColors(paletteRef.current, !isDarkHtml())
      wakeOrDraw()
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })

    const loadPortraits = () => {
      requested = true
      setStatus('loading')
      fetch('/home/sand-portraits.json')
        .then((res) => (res.ok ? (res.json() as Promise<SandPayload>) : Promise.reject()))
        .then((payload) => {
          if (dead) return
          const sim = new SandSimulation(payload, reduced)
          sim.rebuildColors(paletteRef.current, !isDarkHtml())
          simRef.current = sim
          setStatus('ready')
          paintFrame()
          if (!reduced && visible) loop.wake()
        })
        .catch(() => {
          if (!dead) setStatus('error')
        })
    }
    loadRef.current = loadPortraits

    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting)
      if (visible && simRef.current) wakeOrDraw()
      else if (!visible) loop.sleep()
    })
    io.observe(canvas)

    const loadObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || requested) return
        loadPortraits()
        loadObserver.disconnect()
      },
      { rootMargin: '400px 0px' },
    )
    loadObserver.observe(canvas)

    return () => {
      dead = true
      loop.sleep()
      io.disconnect()
      loadObserver.disconnect()
      themeObserver.disconnect()
    }
  }, [wakeOrDraw])

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (prefersReducedMotion()) return
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    pointerRef.current.x = ((event.clientX - rect.left) / rect.width) * SAND_WIDTH
    pointerRef.current.y = ((event.clientY - rect.top) / rect.height) * SAND_HEIGHT
    pointerRef.current.active = true
    loopRef.current?.wake()
  }

  const handlePointerLeave = () => {
    pointerRef.current.active = false
    loopRef.current?.wake()
  }

  const handleDisperse = () => {
    if (prefersReducedMotion()) return
    const sim = simRef.current
    if (!sim) return
    sim.disperse()
    loopRef.current?.wake()
  }

  return (
    <section aria-labelledby="home-sand-title" className="flex flex-col gap-6">
      <SandControls
        palette={palette}
        ready={status === 'ready'}
        onSelectPalette={setPalette}
        onDisperse={handleDisperse}
      />

      <div className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-lg">
        <canvas
          ref={canvasRef}
          width={SAND_WIDTH}
          height={SAND_HEIGHT}
          aria-label={h.sandCanvasLabel}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="block aspect-[1560/720] w-full cursor-crosshair touch-pan-y"
        />

        {status === 'loading' ? (
          <div className="absolute inset-0 flex items-center justify-center bg-card/85 px-4 text-center">
            <p role="status" className="text-sm text-muted-foreground">
              {h.sandLoading}
            </p>
          </div>
        ) : null}

        {status === 'error' ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-card/90 px-4 text-center">
            <p className="text-sm text-muted-foreground">{h.sandError}</p>
            <Button variant="secondary" size="sm" onClick={() => loadRef.current()}>
              {m.common.retry}
            </Button>
          </div>
        ) : null}

        <SandMakerCaptions />
      </div>
    </section>
  )
}
