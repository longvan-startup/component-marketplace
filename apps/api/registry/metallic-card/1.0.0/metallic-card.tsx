'use client'

/**
 * Metallic Identity Card — Apple Card Titanium / Studio ID Badge-grade 3D tilt
 * card with damped spring inertia, directional specular sheen, 180-deg flip,
 * and hold-to-reveal CVV. Frame loop sleeps at rest for 0% idle CPU.
 */
import { type PointerEvent, useEffect, useRef, useState } from 'react'
import { createFrameLoop, prefersReducedMotion } from './frame-loop'
import { MetallicCardBack } from './metallic-card-back'
import {
  CARD_PRESETS,
  type CardPresetId,
  computeCardTilt,
  stepTiltSpring,
} from './metallic-card-data'
import { MetallicCardFront } from './metallic-card-front'

const PRESET_IDS: CardPresetId[] = ['titanium', 'id', 'gold']

const DEFAULT_LABELS = {
  stageLabel: 'Interactive 3D metallic bank and ID card',
  flipFront: 'Flip to front',
  flipBack: 'Flip to back',
  presets: {
    titanium: 'Titanium Bank',
    id: 'Studio ID Badge',
    gold: 'Private Gold',
  },
  holdCvv: 'Hold for CVV',
  verified: 'VERIFIED · NFC',
  memberId: 'MEMBER SERIAL',
  department: 'DESIGN ENGINEERING',
  validThru: 'VALID THRU',
  authorized: 'AUTHORIZED SIGNATURE',
  hint: 'Move pointer to tilt 3D metallic sheen · click card to flip back',
}

export function MetallicIdentityCard({ tilt = 15, sheen = 78 }: { tilt?: number; sheen?: number }) {
  const m = DEFAULT_LABELS
  const [presetId, setPresetId] = useState<CardPresetId>('titanium')
  const [flipped, setFlipped] = useState(false)
  const [cvvVisible, setCvvVisible] = useState(false)

  const tiltRef = useRef<HTMLDivElement>(null)
  const springRef = useRef({ rx: 0, ry: 0, vx: 0, vy: 0 })
  const targetRef = useRef({ rx: 0, ry: 0, sheenX: 50, sheenY: 32, sheenOp: 0.35 })
  const loopRef = useRef<{ wake: () => void; sleep: () => void } | null>(null)
  const maxTiltRef = useRef(tilt)
  maxTiltRef.current = tilt

  useEffect(() => {
    const loop = createFrameLoop(() => {
      const t = targetRef.current
      const next = stepTiltSpring(springRef.current, t.rx, t.ry)
      springRef.current = { rx: next.rx, ry: next.ry, vx: next.vx, vy: next.vy }
      const el = tiltRef.current
      if (el) {
        el.style.transform = `rotateX(${next.rx.toFixed(2)}deg) rotateY(${next.ry.toFixed(2)}deg)`
        el.style.setProperty('--sx', `${t.sheenX}%`)
        el.style.setProperty('--sy', `${t.sheenY}%`)
        el.style.setProperty('--sheen-op', t.sheenOp.toFixed(2))
      }
      if (next.settled) loop.sleep()
    })
    loopRef.current = loop
    return () => loop.sleep()
  }, [])

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion()) return
    const rect = event.currentTarget.getBoundingClientRect()
    const nx = (event.clientX - rect.left) / Math.max(1, rect.width)
    const ny = (event.clientY - rect.top) / Math.max(1, rect.height)
    const next = computeCardTilt(nx, ny, maxTiltRef.current)
    targetRef.current = {
      rx: next.targetRx,
      ry: next.targetRy,
      sheenX: next.sheenX,
      sheenY: next.sheenY,
      sheenOp: 0.92,
    }
    loopRef.current?.wake()
  }

  const onPointerLeave = () => {
    targetRef.current = { rx: 0, ry: 0, sheenX: 50, sheenY: 32, sheenOp: 0.35 }
    loopRef.current?.wake()
  }

  const toggleFlip = () => {
    setFlipped((f) => !f)
    setCvvVisible(false)
  }

  const preset = CARD_PRESETS[presetId]
  const chip = (active: boolean) =>
    `cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-[background-color,transform] duration-150 active:scale-[0.96] ${
      active
        ? 'border-[#f4f4f6] bg-[#f4f4f6] text-[#111216]'
        : 'border-white/14 bg-white/[0.04] text-[#b4b8c2] hover:bg-white/[0.09] hover:text-white'
    }`

  return (
    <section
      aria-label={m.stageLabel}
      className="flex w-full select-none flex-col items-center gap-6 rounded-[22px] border border-white/10 bg-[#141519] px-5 py-7 text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.45)]"
    >
      <div
        data-card-stage=""
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        className="w-full max-w-[390px] [perspective:1100px]"
      >
        <div ref={tiltRef} className="[transform-style:preserve-3d] will-change-transform">
          <div
            className="relative aspect-[1.586/1] w-full rounded-[20px] [transform-style:preserve-3d] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
          >
            <MetallicCardFront
              preset={preset}
              copy={m}
              sheenStrength={sheen}
              onFlip={toggleFlip}
              hidden={flipped}
            />
            <MetallicCardBack
              preset={preset}
              copy={m}
              cvvVisible={cvvVisible}
              onHoldStart={() => setCvvVisible(true)}
              onHoldEnd={() => setCvvVisible(false)}
              onFlip={toggleFlip}
              hidden={!flipped}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {PRESET_IDS.map((id) => (
          <button
            key={id}
            type="button"
            data-card-preset={id}
            onClick={() => {
              setPresetId(id)
              setCvvVisible(false)
            }}
            className={chip(presetId === id)}
          >
            {m.presets[id]}
          </button>
        ))}
        <button
          type="button"
          data-card-flip=""
          onClick={toggleFlip}
          className="cursor-pointer rounded-full border border-white/16 bg-transparent px-3 py-1.5 font-mono text-[11px] text-[#d0d3dc] transition-colors hover:border-white/30 hover:text-white"
        >
          {flipped ? m.flipFront : m.flipBack}
        </button>
      </div>

      <p className="font-mono text-[11px] text-[#7c818d]">{m.hint}</p>
    </section>
  )
}
