'use client'

/**
 * Paper Fold 3D Sheet — Editorial three-panel folded paper receipt with real
 * Lambertian crease shading tied to live 3D `rotateX` angles. Sleeps when settled.
 */
import { type PointerEvent, useCallback, useEffect, useRef, useState } from 'react'
import { createFrameLoop, prefersReducedMotion } from './frame-loop'

function ReceiptRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-1 text-xs text-[#3f3d38]">
      <span>{label}</span>
      <span className="font-mono font-semibold text-[#161513]">{value}</span>
    </div>
  )
}

const DEFAULT_LABELS = {
  kicker: 'ORDER RECEIPT · #LV-4082',
  title: 'Luva Studio Pro Membership',
  openState: 'Open 100%',
  closedState: 'Folded',
  foldingState: (pct: number) => `Fold ${pct}%`,
  rowAccess: 'Access tier',
  rowAccessVal: 'Pro Annual (MIT)',
  rowNamespace: 'Registry Namespace',
  rowUpdates: 'Release updates',
  rowUpdatesVal: 'Unlimited',
  rowAuth: 'Auth status',
  rowAuthVal: 'PAT Active',
  rowTotal: 'Estimated total',
  rowTotalVal: '490,000₫ / year',
  grip: 'Drag the bottom edge up or down to fold in 3D',
  btnClose: 'Fold shut',
  btnHalf: 'Half fold 55%',
  btnOpen: 'Unfold flat',
  toggleLabel: 'Fold or unfold 3D paper sheet',
}

export function PaperFoldSheet({
  shade = 34,
  stiffness = 16,
}: {
  shade?: number
  stiffness?: number
}) {
  const m = DEFAULT_LABELS
  const [targetState, setTargetState] = useState<'open' | 'half' | 'closed'>('open')
  const [pct, setPct] = useState(100)
  const midRef = useRef<HTMLDivElement>(null)
  const botRef = useRef<HTMLDivElement>(null)
  const shadeMidRef = useRef<HTMLDivElement>(null)
  const shadeBotRef = useRef<HTMLDivElement>(null)
  const physRef = useRef({ p: 1, target: 1, dragging: false, startY: 0, startP: 1 })
  const loopRef = useRef<{ wake: () => void; sleep: () => void } | null>(null)
  const stiffRef = useRef(stiffness / 100)
  stiffRef.current = stiffness / 100

  const applyFold = useCallback(
    (rawP: number) => {
      const p = Math.max(0.02, Math.min(1, rawP))
      const midAngle = (1 - p) * -88
      const botAngle = (1 - p) * 168
      const segH = midRef.current?.offsetHeight || 98
      const midY = segH * Math.cos((midAngle * Math.PI) / 180)
      if (midRef.current) {
        midRef.current.style.transform = `rotateX(${midAngle.toFixed(1)}deg)`
        midRef.current.style.opacity = p < 0.05 ? '0' : '1'
      }
      if (botRef.current) {
        botRef.current.style.transform = `translateY(${(midY - segH).toFixed(1)}px) rotateX(${(midAngle + botAngle).toFixed(1)}deg)`
        botRef.current.style.opacity = p < 0.05 ? '0' : '1'
      }
      const shadeScale = shade / 100
      if (shadeMidRef.current) shadeMidRef.current.style.opacity = ((1 - p) * shadeScale).toFixed(2)
      if (shadeBotRef.current) {
        shadeBotRef.current.style.opacity = ((1 - p) * shadeScale * 0.65).toFixed(2)
      }
      setPct(Math.round(p * 100))
    },
    [shade],
  )

  useEffect(() => {
    const loop = createFrameLoop(() => {
      const s = physRef.current
      if (!s.dragging) {
        s.p += (s.target - s.p) * stiffRef.current
        if (Math.abs(s.target - s.p) < 0.004) {
          s.p = s.target
          loop.sleep()
        }
      }
      applyFold(s.p)
    })
    loopRef.current = loop
    applyFold(physRef.current.p)
    return () => loop.sleep()
  }, [applyFold])

  const animateTo = (nextP: number, mode: 'open' | 'half' | 'closed') => {
    physRef.current.target = nextP
    setTargetState(mode)
    if (prefersReducedMotion()) {
      physRef.current.p = nextP
      applyFold(nextP)
      return
    }
    loopRef.current?.wake()
  }

  const onDown = (event: PointerEvent<HTMLDivElement>) => {
    physRef.current.dragging = true
    physRef.current.startY = event.clientY
    physRef.current.startP = physRef.current.p
    event.currentTarget.setPointerCapture(event.pointerId)
    loopRef.current?.wake()
  }
  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!physRef.current.dragging) return
    const next = Math.max(
      0.02,
      Math.min(1, physRef.current.startP + (event.clientY - physRef.current.startY) / 170),
    )
    physRef.current.target = next
    physRef.current.p = next
  }
  const onUp = () => {
    if (!physRef.current.dragging) return
    physRef.current.dragging = false
    const open = physRef.current.p > 0.48
    animateTo(open ? 1 : 0.02, open ? 'open' : 'closed')
  }

  const toggleOpen = () =>
    animateTo(targetState === 'closed' ? 1 : 0.02, targetState === 'closed' ? 'open' : 'closed')
  const statusText = pct > 96 ? m.openState : pct < 8 ? m.closedState : m.foldingState(pct)
  const actions = [
    ['closed', 0.02, m.btnClose],
    ['half', 0.55, m.btnHalf],
    ['open', 1, m.btnOpen],
  ] as const

  return (
    <section
      aria-label={m.toggleLabel}
      className="flex w-full select-none flex-col items-center gap-5 rounded-[22px] border border-black/10 bg-[#e4e2dc] px-5 py-8 text-[#1c1b19] [perspective:1100px]"
    >
      <div className="w-full max-w-[376px] [transform-style:preserve-3d]">
        <button
          type="button"
          onClick={toggleOpen}
          className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-t-xl border border-b-0 border-black/10 bg-[#fcfbf8] px-5 py-4 text-left shadow-[0_8px_20px_rgba(28,27,25,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c1b19]"
        >
          <div>
            <span className="block font-mono text-[10px] tracking-[0.1em] text-[#827e75]">
              {m.kicker}
            </span>
            <span className="mt-0.5 block text-base font-bold text-[#161513]">{m.title}</span>
          </div>
          <span className="shrink-0 rounded-full bg-[#efede6] px-2.5 py-1 font-mono text-[11px] font-medium text-[#3f3d38]">
            {statusText}
          </span>
        </button>

        <div
          ref={midRef}
          className="relative origin-top border-x border-t border-dashed border-black/14 bg-[#fcfbf8] px-5 py-4 will-change-transform [transform-style:preserve-3d]"
        >
          <div
            ref={shadeMidRef}
            className="pointer-events-none absolute inset-0 bg-[#1a1815] opacity-0"
          />
          <ReceiptRow label={m.rowAccess} value={m.rowAccessVal} />
          <ReceiptRow label={m.rowNamespace} value="@luva/*" />
          <ReceiptRow label={m.rowUpdates} value={m.rowUpdatesVal} />
        </div>

        <div
          ref={botRef}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          className="relative origin-top cursor-ns-resize touch-none rounded-b-xl border border-t border-dashed border-black/14 bg-[#fcfbf8] px-5 py-4 shadow-[0_18px_34px_rgba(28,27,25,0.13)] will-change-transform [transform-style:preserve-3d]"
        >
          <div
            ref={shadeBotRef}
            className="pointer-events-none absolute inset-0 rounded-b-xl bg-[#1a1815] opacity-0"
          />
          <ReceiptRow label={m.rowAuth} value={m.rowAuthVal} />
          <ReceiptRow label={m.rowTotal} value={m.rowTotalVal} />
          <p className="mt-2.5 border-t border-black/8 pt-2 text-center font-mono text-[10.5px] text-[#827e75]">
            ↕ {m.grip}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {actions.map(([key, val, label]) => (
          <button
            key={key}
            type="button"
            data-fold-mode={key}
            onClick={() => animateTo(val, key)}
            className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-[background-color,transform] duration-150 active:scale-[0.96] ${
              targetState === key
                ? 'border-[#181817] bg-[#181817] text-[#f7f6f2]'
                : 'border-black/15 bg-[#f7f6f2] text-[#181817] hover:bg-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  )
}
