'use client'

/**
 * Composable 8-bit pixel UI primitives: stepped beveled buttons, accessible
 * hardware-free switches, segmented progress bars, and crisp status badges.
 */
import { type ButtonHTMLAttributes, type ReactNode, useState } from 'react'
import { triggerPixelSfx } from './retro-audio'
import './pixel-retro-controls.css'
import './pixel-feedback.css'

export type PixelButtonVariant = 'primary' | 'amber' | 'danger' | 'secondary'
export type PixelButtonSize = 'sm' | 'md'
export type PixelTone = 'neutral' | 'emerald' | 'amber' | 'crimson'

export interface PixelButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: PixelButtonVariant
  size?: PixelButtonSize
  sfx?: boolean
}

export function PixelButton({
  variant = 'primary',
  size = 'md',
  sfx = false,
  type = 'button',
  disabled = false,
  className = '',
  onClick,
  children,
  ...rest
}: PixelButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      data-variant={variant}
      data-size={size}
      onClick={(event) => {
        if (sfx && !disabled) triggerPixelSfx('blip')
        onClick?.(event)
      }}
      className={`pxk-btn ${className}`.trim()}
    >
      {children}
    </button>
  )
}

export interface PixelSwitchProps {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  label?: string
  onText?: string
  offText?: string
  disabled?: boolean
  sfx?: boolean
  className?: string
}

export function PixelSwitch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  label,
  onText = 'ON',
  offText = 'OFF',
  disabled = false,
  sfx = false,
  className = '',
}: PixelSwitchProps) {
  const [innerChecked, setInnerChecked] = useState(defaultChecked)
  const isControlled = checked !== undefined
  const active = isControlled ? checked : innerChecked

  const toggle = () => {
    if (disabled) return
    const next = !active
    if (!isControlled) setInnerChecked(next)
    if (sfx) triggerPixelSfx('blip')
    onCheckedChange?.(next)
  }

  return (
    <div className={`pxk-switch-row ${className}`.trim()}>
      {label ? <span className="pxk-switch-label">{label}</span> : null}
      <button
        type="button"
        role="switch"
        aria-checked={active}
        aria-label={label ?? (active ? onText : offText)}
        disabled={disabled}
        data-checked={active ? 'true' : 'false'}
        onClick={toggle}
        className="pxk-switch"
      >
        <span className="pxk-switch-text">{active ? onText : offText}</span>
        <span aria-hidden="true" className="pxk-switch-thumb" />
      </button>
    </div>
  )
}

export interface PixelProgressProps {
  value: number
  max?: number
  segments?: number
  label?: string
  tone?: Exclude<PixelTone, 'neutral'>
  className?: string
}

export function PixelProgress({
  value,
  max = 100,
  segments = 10,
  label = 'Progress',
  tone = 'emerald',
  className = '',
}: PixelProgressProps) {
  const safeMax = Math.max(1, max)
  const safeSegments = Math.max(2, Math.min(24, Math.round(segments)))
  const clamped = Math.max(0, Math.min(safeMax, value))
  const filled = Math.round((clamped / safeMax) * safeSegments)
  const slots = Array.from({ length: safeSegments }, (_, i) => i + 1)

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      data-tone={tone}
      className={`pxk-progress ${className}`.trim()}
      style={{ gridTemplateColumns: `repeat(${safeSegments}, minmax(0, 1fr))` }}
    >
      {slots.map((slot) => (
        <span key={slot} data-on={slot <= filled ? 'true' : 'false'} className="pxk-segment" />
      ))}
    </div>
  )
}

export interface PixelBadgeProps {
  tone?: PixelTone
  className?: string
  children: ReactNode
}

export function PixelBadge({ tone = 'neutral', className = '', children }: PixelBadgeProps) {
  return (
    <span data-tone={tone} className={`pxk-badge ${className}`.trim()}>
      {children}
    </span>
  )
}
