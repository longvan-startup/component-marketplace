'use client'

import { prefersReducedMotion, tweenTo } from '@marketplace/web-kit/lib/gsap'
/** Precision CLI bar with sliding tab underline, cipher morph, copy, and hold-to-reveal token. */
import { useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { useRuntimeTheme } from '../../demo/runtime-theme'
import {
  type PackageManager,
  PM_LIST,
  PM_PREFIX,
  SLUG_TARGET,
  scrambleFrame,
  vaultTheme,
} from './command-vault-data'

export function KineticCommandVault({
  scramble = 9,
  holdMs = 360,
  theme,
  bare = false,
  pkgTarget = SLUG_TARGET,
  envKey = 'LUVA_TOKEN=',
}: {
  scramble?: number
  holdMs?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  pkgTarget?: string
  envKey?: string
}) {
  const m = useMessages().craft.vault
  const runtimeTheme = useRuntimeTheme()
  const t = vaultTheme((theme ?? runtimeTheme) === 'light')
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

  useEffect(
    () => () => {
      if (timerRef.current) clearInterval(timerRef.current)
      if (copyResetRef.current) clearTimeout(copyResetRef.current)
    },
    [],
  )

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
      await navigator.clipboard?.writeText(`${PM_PREFIX[pm]} ${pkgTarget}`)
    } catch {}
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
      className={
        bare
          ? 'w-full'
          : `w-full rounded-[20px] border px-3 py-5 transition-colors duration-200 sm:px-7 sm:py-8 ${t.shell}`
      }
    >
      <div
        className={`mx-auto ${bare ? 'max-w-2xl' : 'max-w-[540px]'} overflow-hidden rounded-[14px] border ${t.card}`}
      >
        <div
          className={`flex h-11 items-center justify-between gap-2 border-b px-2.5 sm:px-3.5 ${t.divider}`}
        >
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
                  pm === entry ? t.tabActive : t.tabIdle
                }`}
              >
                {entry}
              </button>
            ))}
            <span
              ref={lineRef}
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-0 left-0 h-0.5 ${t.line}`}
            />
          </div>
          <span
            className={`min-w-0 truncate font-mono text-[10.5px] sm:text-[11px] ${
              copied ? t.metaOk : t.metaIdle
            }`}
          >
            {copied ? m.metaCopied : m.metaReady}
          </span>
        </div>

        <div className="relative flex items-center justify-between gap-2 overflow-hidden px-3 py-3.5 sm:gap-3 sm:px-4 sm:py-4">
          <div
            ref={glintRef}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent to-transparent ${t.glint}`}
          />
          <code
            className={`min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-xs [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:text-[13.5px] ${t.code}`}
          >
            <span className={t.prefix}>{prefix}</span> {pkgTarget}
          </code>
          <button
            type="button"
            data-vault-copy=""
            onClick={onCopy}
            className={`inline-flex h-8.5 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold transition-[background-color,border-color,transform] duration-150 active:scale-[0.96] sm:px-3 ${
              copied ? t.copyOk : t.copyIdle
            }`}
          >
            {copied ? '✓' : '⧉'} {copied ? m.copied : m.copy}
          </button>
        </div>

        <div
          className={`flex items-center justify-between gap-2 border-t px-3 py-2.5 font-mono text-[11px] sm:gap-3 sm:px-4 sm:py-3 sm:text-[11.5px] ${t.footer}`}
        >
          <div className="min-w-0 flex-1 truncate">
            <span className={t.metaIdle}>{envKey}</span>
            <code
              className={`transition-[filter] duration-200 ${t.token} ${revealed ? 'blur-0' : 'blur-[5px] select-none'}`}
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
            onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && startHold()}
            onKeyUp={stopHold}
            className={`relative shrink-0 cursor-pointer overflow-hidden whitespace-nowrap rounded-[7px] border px-2.5 py-1.5 font-sans text-[11px] font-semibold sm:px-3 sm:py-1 ${t.hold}`}
          >
            <span
              ref={fillRef}
              aria-hidden="true"
              style={{ transform: 'scaleX(0)' }}
              className={`pointer-events-none absolute inset-0 origin-left ${t.fill}`}
            />
            <span className="relative z-10">{m.holdReveal}</span>
          </button>
        </div>
      </div>
    </section>
  )
}
