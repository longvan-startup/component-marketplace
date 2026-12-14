'use client'

/**
 * Kinetic Command Vault — Precision graphite developer CLI bar with sliding
 * hairline tab underline, mechanical prefix cipher morph, clipboard copy, and
 * hold-to-reveal token mask.
 */
import { useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { prefersReducedMotion, tweenTo } from '../../../lib/gsap'
import {
  type PackageManager,
  PM_LIST,
  PM_PREFIX,
  SLUG_TARGET,
  scrambleFrame,
} from './command-vault-data'

export function KineticCommandVault({
  scramble = 9,
  holdMs = 360,
}: {
  scramble?: number
  holdMs?: number
}) {
  const m = useMessages().craft.vault
  const [pm, setPm] = useState<PackageManager>('bun')
  const [prefix, setPrefix] = useState<string>(PM_PREFIX.bun)
  const [copied, setCopied] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const tabsRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<HTMLSpanElement>(null)
  const glintRef = useRef<HTMLDivElement>(null)
  const fillRef = useRef<HTMLSpanElement>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const copyResetRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const active = tabsRef.current?.querySelector<HTMLElement>(`[data-pm-tab="${pm}"]`)
    if (!active || !lineRef.current) return
    tweenTo(lineRef.current, {
      x: active.offsetLeft,
      width: active.offsetWidth,
      duration: 0.22,
      ease: 'power3.out',
    })
  }, [pm])

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      if (copyResetRef.current) clearTimeout(copyResetRef.current)
    }
  }, [])

  const selectPm = (nextPm: PackageManager) => {
    setPm(nextPm)
    const target = PM_PREFIX[nextPm]
    if (timerRef.current) clearInterval(timerRef.current)
    if (prefersReducedMotion()) {
      setPrefix(target)
      return
    }
    let step = 0
    const total = Math.max(4, scramble)
    timerRef.current = setInterval(() => {
      step += 1
      setPrefix(step >= total ? target : scrambleFrame(target, step / total))
      if (step >= total && timerRef.current) clearInterval(timerRef.current)
    }, 22)
  }

  const onCopy = async () => {
    try {
      await navigator.clipboard?.writeText(`${PM_PREFIX[pm]} ${SLUG_TARGET}`)
    } catch {
      /* Sandboxed iframe may block clipboard */
    }
    if (glintRef.current && !prefersReducedMotion()) {
      glintRef.current.style.transform = 'translateX(-120%)'
      tweenTo(glintRef.current, { xPercent: 240, duration: 0.42, ease: 'power3.out' })
    }
    setCopied(true)
    if (copyResetRef.current) clearTimeout(copyResetRef.current)
    copyResetRef.current = setTimeout(() => setCopied(false), 1400)
  }

  const startHold = () => {
    setRevealed(true)
    if (fillRef.current)
      tweenTo(fillRef.current, { scaleX: 1, duration: holdMs / 1000, ease: 'power2.out' })
  }
  const stopHold = () => {
    setRevealed(false)
    if (fillRef.current) tweenTo(fillRef.current, { scaleX: 0, duration: 0.16, ease: 'power2.out' })
  }

  return (
    <section
      aria-label={m.pmLabel}
      className="w-full rounded-[20px] border border-white/10 bg-[#111113] px-3 py-5 text-[#ececef] shadow-[0_16px_40px_rgba(0,0,0,0.45)] sm:px-7 sm:py-8"
    >
      <div className="mx-auto max-w-[540px] overflow-hidden rounded-[14px] border border-white/10 bg-[#17171a]">
        <div className="flex h-11 items-center justify-between gap-2 border-b border-white/8 px-2.5 sm:px-3.5">
          <div
            ref={tabsRef}
            role="tablist"
            aria-label={m.pmLabel}
            className="relative flex h-full shrink-0 gap-0.5"
          >
            {PM_LIST.map((entry) => (
              <button
                key={entry}
                type="button"
                role="tab"
                data-pm-tab={entry}
                aria-selected={pm === entry}
                onClick={() => selectPm(entry)}
                className={`cursor-pointer px-2 font-mono text-xs font-semibold transition-colors sm:px-2.5 ${
                  pm === entry ? 'text-white' : 'text-[#7c7c86] hover:text-[#d4d4dc]'
                }`}
              >
                {entry}
              </button>
            ))}
            <span
              ref={lineRef}
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 h-0.5 bg-white"
            />
          </div>
          <span
            className={`min-w-0 truncate font-mono text-[10.5px] sm:text-[11px] ${copied ? 'text-emerald-400' : 'text-[#7c7c86]'}`}
          >
            {copied ? m.metaCopied : m.metaReady}
          </span>
        </div>

        <div className="relative flex items-center justify-between gap-2 overflow-hidden px-3 py-3.5 sm:gap-3 sm:px-4 sm:py-4">
          <div
            ref={glintRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/8 to-transparent"
          />
          <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-xs text-[#f4f4f6] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:text-[13.5px]">
            <span className="text-[#8c8c98]">{prefix}</span> {SLUG_TARGET}
          </code>
          <button
            type="button"
            data-vault-copy=""
            onClick={onCopy}
            className={`inline-flex h-8.5 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold transition-[background-color,border-color,transform] duration-150 active:scale-[0.96] sm:px-3 ${
              copied
                ? 'border-emerald-400/50 bg-[#202024] text-emerald-400'
                : 'border-white/15 bg-[#202024] text-[#f4f4f6] hover:border-white/25 hover:bg-[#2a2a30]'
            }`}
          >
            {copied ? '✓' : '⧉'} {copied ? m.copied : m.copy}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-white/8 bg-[#131316] px-3 py-2.5 font-mono text-[11px] sm:gap-3 sm:px-4 sm:py-3 sm:text-[11.5px]">
          <div className="min-w-0 flex-1 truncate">
            <span className="text-[#7c7c86]">LUVA_TOKEN=</span>
            <code
              className={`text-[#e4e4e7] transition-[filter] duration-200 ${revealed ? 'blur-0' : 'blur-[5px] select-none'}`}
            >
              lv_live_98a4c2f71e0b39d1
            </code>
          </div>
          <button
            type="button"
            data-vault-hold=""
            onPointerDown={startHold}
            onPointerUp={stopHold}
            onPointerLeave={stopHold}
            onPointerCancel={stopHold}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') startHold()
            }}
            onKeyUp={stopHold}
            className="relative shrink-0 cursor-pointer overflow-hidden whitespace-nowrap rounded-[7px] border border-white/15 px-2.5 py-1.5 font-sans text-[11px] font-semibold text-[#d4d4dc] sm:px-3 sm:py-1"
          >
            <span
              ref={fillRef}
              aria-hidden="true"
              style={{ transform: 'scaleX(0)' }}
              className="pointer-events-none absolute inset-0 origin-left bg-white/15"
            />
            <span className="relative z-10">{m.holdReveal}</span>
          </button>
        </div>
      </div>
    </section>
  )
}
