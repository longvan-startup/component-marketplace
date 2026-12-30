'use client'

import { createFrameLoop, prefersReducedMotion } from '@marketplace/web-kit/lib/gsap'
/**
 * Paper Fold 3D Sheet — Editorial three-panel folded paper receipt with real
 * Lambertian crease shading tied to live 3D `rotateX` angles. Sleeps when settled.
 */
import { type PointerEvent, useCallback, useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { useRuntimeTheme } from '../../demo/runtime-theme'

function ReceiptRow({ label, value, dark }: { label: string; value: string; dark: boolean }) {
  return (
    <div
      className={`flex items-baseline justify-between gap-2 py-1 text-xs ${
        dark ? 'text-[#a3a8b8]' : 'text-[#3f3d38]'
      }`}
    >
      <span className="min-w-0 truncate">{label}</span>
      <span
        className={`shrink-0 font-mono font-semibold ${dark ? 'text-[#f4f4f6]' : 'text-[#161513]'}`}
      >
        {value}
      </span>
    </div>
  )
}

export interface PaperFoldReceiptData {
  readonly kicker: string
  readonly title: string
  readonly midRows: readonly [string, string][]
  readonly botRows: readonly [string, string][]
}

export function PaperFoldSheet({
  shade = 34,
  stiffness = 16,
  theme,
  bare = false,
  receipt,
}: {
  shade?: number
  stiffness?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  receipt?: PaperFoldReceiptData
}) {
  const m = useMessages().craft.paper
  const runtimeTheme = useRuntimeTheme()
  const dark = (theme ?? runtimeTheme) === 'dark'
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

  const sheetBg = dark ? 'bg-[#1b1d25] border-white/12' : 'bg-[#fcfbf8] border-black/10'
  const creaseBorder = dark ? 'border-white/14' : 'border-black/14'
  const shadeBg = dark ? 'bg-black' : 'bg-[#1a1815]'

  return (
    <section
      aria-label={m.toggleLabel}
      className={
        bare
          ? 'flex w-full select-none flex-col items-center [perspective:1100px]'
          : `flex w-full select-none flex-col items-center gap-4 rounded-[22px] border px-3 py-5 transition-colors duration-200 [perspective:1100px] sm:gap-5 sm:px-5 sm:py-8 ${
              dark
                ? 'border-white/10 bg-[#111218] text-[#f4f4f6]'
                : 'border-black/10 bg-[#e4e2dc] text-[#1c1b19]'
            }`
      }
    >
      <div className="w-full max-w-[376px] [transform-style:preserve-3d]">
        <button
          type="button"
          onClick={toggleOpen}
          className={`flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-t-xl border border-b-0 px-3.5 py-3.5 text-left focus-visible:outline-none focus-visible:ring-2 sm:gap-3 sm:px-5 sm:py-4 ${sheetBg} ${
            dark
              ? 'shadow-[0_8px_20px_rgba(0,0,0,0.45)] focus-visible:ring-white'
              : 'shadow-[0_8px_20px_rgba(28,27,25,0.08)] focus-visible:ring-[#1c1b19]'
          }`}
        >
          <div className="min-w-0">
            <span
              className={`block truncate font-mono text-[10px] tracking-[0.1em] ${
                dark ? 'text-[#848a9c]' : 'text-[#827e75]'
              }`}
            >
              {receipt?.kicker ?? m.kicker}
            </span>
            <span
              className={`mt-0.5 block truncate text-sm font-bold sm:text-base ${
                dark ? 'text-white' : 'text-[#161513]'
              }`}
            >
              {receipt?.title ?? m.title}
            </span>
          </div>
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[11px] font-medium ${
              dark ? 'bg-white/10 text-[#d6dae6]' : 'bg-[#efede6] text-[#3f3d38]'
            }`}
          >
            {statusText}
          </span>
        </button>

        <div
          ref={midRef}
          className={`relative origin-top border-x border-t border-dashed px-3.5 py-3.5 will-change-transform [transform-style:preserve-3d] sm:px-5 sm:py-4 ${sheetBg} ${creaseBorder}`}
        >
          <div
            ref={shadeMidRef}
            className={`pointer-events-none absolute inset-0 opacity-0 ${shadeBg}`}
          />
          {receipt ? (
            receipt.midRows.map(([k, v]) => <ReceiptRow key={k} label={k} value={v} dark={dark} />)
          ) : (
            <>
              <ReceiptRow label={m.rowAccess} value={m.rowAccessVal} dark={dark} />
              <ReceiptRow label={m.rowNamespace} value="@luva/*" dark={dark} />
              <ReceiptRow label={m.rowUpdates} value={m.rowUpdatesVal} dark={dark} />
            </>
          )}
        </div>

        <div
          ref={botRef}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          className={`relative origin-top cursor-ns-resize touch-none rounded-b-xl border border-t border-dashed px-3.5 py-3.5 will-change-transform [transform-style:preserve-3d] sm:px-5 sm:py-4 ${sheetBg} ${creaseBorder} ${
            dark
              ? 'shadow-[0_18px_34px_rgba(0,0,0,0.55)]'
              : 'shadow-[0_18px_34px_rgba(28,27,25,0.13)]'
          }`}
        >
          <div
            ref={shadeBotRef}
            className={`pointer-events-none absolute inset-0 rounded-b-xl opacity-0 ${shadeBg}`}
          />
          {receipt ? (
            receipt.botRows.map(([k, v]) => <ReceiptRow key={k} label={k} value={v} dark={dark} />)
          ) : (
            <>
              <ReceiptRow label={m.rowAuth} value={m.rowAuthVal} dark={dark} />
              <ReceiptRow label={m.rowTotal} value={m.rowTotalVal} dark={dark} />
            </>
          )}
          <p
            className={`mt-2.5 border-t pt-2 text-center font-mono text-[10.5px] ${
              dark ? 'border-white/10 text-[#848a9c]' : 'border-black/8 text-[#827e75]'
            }`}
          >
            {m.grip}
          </p>
        </div>
      </div>

      {!bare ? (
        <div className="flex flex-wrap justify-center gap-2">
          {actions.map(([key, val, label]) => (
            <button
              key={key}
              type="button"
              data-fold-mode={key}
              onClick={() => animateTo(val, key)}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-[background-color,transform] duration-150 active:scale-[0.96] ${
                targetState === key
                  ? dark
                    ? 'border-white bg-white text-[#111218]'
                    : 'border-[#181817] bg-[#181817] text-[#f7f6f2]'
                  : dark
                    ? 'border-white/14 bg-white/[0.05] text-[#c2c6d4] hover:bg-white/[0.11] hover:text-white'
                    : 'border-black/15 bg-[#f7f6f2] text-[#181817] hover:bg-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}
    </section>
  )
}
