'use client'

/** Standalone tactile button primitives: ink ripple, async status morph, roll label. */
import './sculpted-buttons-tokens.css'
import './sculpted-buttons-base.css'
import './sculpted-buttons-motion.css'
import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import {
  type AsyncButtonStatus,
  cx,
  type SculptedButtonBaseProps,
  useOptionalSfx,
} from './sculpted-button-shared'

export { RollLabelButton, type RollLabelButtonProps } from './sculpted-button-roll'

export type InkRippleButtonProps = SculptedButtonBaseProps

export function InkRippleButton({
  variant = 'neutral',
  size = 'md',
  theme,
  sfx = false,
  type = 'button',
  disabled,
  className,
  children,
  onClick,
  onPointerEnter,
  onPointerDown,
  onPointerLeave,
  onPointerCancel,
  ...rest
}: InkRippleButtonProps) {
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false })
  const playSfx = useOptionalSfx(sfx)

  const track = (e: PointerEvent<HTMLButtonElement>, active: boolean) => {
    const r = e.currentTarget.getBoundingClientRect()
    setSpot({
      x: Math.round(((e.clientX - r.left) / Math.max(1, r.width)) * 100),
      y: Math.round(((e.clientY - r.top) / Math.max(1, r.height)) * 100),
      active,
    })
  }

  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      data-sb-variant={variant}
      data-sb-size={size}
      data-sb-theme={theme}
      data-sb-ink-on={!disabled && spot.active ? 'true' : undefined}
      onPointerEnter={(e) => {
        if (!disabled) track(e, true)
        onPointerEnter?.(e)
      }}
      onPointerDown={(e) => {
        if (!disabled) track(e, true)
        onPointerDown?.(e)
      }}
      onPointerLeave={(e) => {
        track(e, false)
        onPointerLeave?.(e)
      }}
      onPointerCancel={(e) => {
        track(e, false)
        onPointerCancel?.(e)
      }}
      onClick={(e) => {
        if (disabled) return
        playSfx('on')
        onClick?.(e)
      }}
      className={cx('sb-btn sb-ink', className)}
    >
      <span
        aria-hidden="true"
        className="sb-ink-fill"
        style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
      />
      <span className="sb-ink-label">{children}</span>
    </button>
  )
}

export interface AsyncStatusButtonProps extends SculptedButtonBaseProps {
  /** Controlled status override. When omitted, internal state is used. */
  status?: AsyncButtonStatus
  defaultStatus?: AsyncButtonStatus
  onStatusChange?: (status: AsyncButtonStatus) => void
  busyLabel?: ReactNode
  doneLabel?: ReactNode
  busyDurationMs?: number
  resetDelayMs?: number
  autoCycle?: boolean
}

export function AsyncStatusButton({
  status,
  defaultStatus = 'idle',
  onStatusChange,
  busyLabel = 'Working…',
  doneLabel = 'Done',
  busyDurationMs = 850,
  resetDelayMs = 1450,
  autoCycle = true,
  variant = 'emerald',
  size = 'md',
  theme,
  sfx = false,
  type = 'button',
  disabled,
  className,
  children,
  onClick,
  ...rest
}: AsyncStatusButtonProps) {
  const [innerStatus, setInnerStatus] = useState<AsyncButtonStatus>(defaultStatus)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const playSfx = useOptionalSfx(sfx)
  const controlled = status !== undefined
  const activeStatus = controlled ? status : innerStatus

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const updateUncontrolled = (next: AsyncButtonStatus) => {
    setInnerStatus(next)
    onStatusChange?.(next)
  }

  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      aria-busy={activeStatus === 'busy'}
      data-sb-variant={variant}
      data-sb-size={size}
      data-sb-theme={theme}
      data-sb-status={activeStatus}
      onClick={(e) => {
        if (disabled || activeStatus === 'busy') return
        playSfx('latch')
        onClick?.(e)
        if (!controlled && autoCycle) {
          timers.current.forEach(clearTimeout)
          updateUncontrolled('busy')
          timers.current = [
            setTimeout(() => updateUncontrolled('done'), busyDurationMs),
            setTimeout(() => updateUncontrolled('idle'), busyDurationMs + resetDelayMs),
          ]
        }
      }}
      className={cx('sb-btn sb-async', className)}
    >
      {activeStatus === 'busy' ? (
        <span aria-hidden="true" className="sb-async-spinner" />
      ) : activeStatus === 'done' ? (
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="sb-async-check">
          <path
            d="M3.2 8.4 6.5 11.7 12.8 4.8"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </svg>
      ) : null}
      <span aria-live="polite">
        {activeStatus === 'busy' ? busyLabel : activeStatus === 'done' ? doneLabel : children}
      </span>
    </button>
  )
}
