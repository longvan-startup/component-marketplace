'use client'

/** Standalone tactile button primitives: CNC keycap, magnetic pull, spotlight border. */
import './sculpted-buttons-tokens.css'
import './sculpted-buttons-base.css'
import './sculpted-buttons-fx.css'
import { type CSSProperties, type PointerEvent, useState } from 'react'
import { cx, type SculptedButtonBaseProps, useOptionalSfx } from './sculpted-button-shared'

export { SpotlightButton, type SpotlightButtonProps } from './sculpted-button-spotlight'

export function clampMagneticOffset(
  normX: number,
  normY: number,
  strength: number,
): { x: number; y: number } {
  const max = Math.max(2, Math.min(20, strength))
  const dx = Math.max(-0.5, Math.min(0.5, normX - 0.5)) * 2
  const dy = Math.max(-0.5, Math.min(0.5, normY - 0.5)) * 2
  return { x: Number((dx * max).toFixed(1)), y: Number((dy * max * 0.72).toFixed(1)) }
}

export interface CncPressButtonProps extends SculptedButtonBaseProps {
  /** Keycap travel distance in pixels (clamped between 2 and 6). */
  travel?: number
  /** Show an incrementing press counter badge inside the button. */
  showCount?: boolean
}

export function CncPressButton({
  travel = 4,
  showCount = false,
  variant = 'neutral',
  size = 'md',
  theme,
  sfx = false,
  type = 'button',
  disabled,
  className,
  style,
  children,
  onClick,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  ...rest
}: CncPressButtonProps) {
  const [pressed, setPressed] = useState(false)
  const [count, setCount] = useState(0)
  const playSfx = useOptionalSfx(sfx)
  const depth = Math.max(2, Math.min(6, travel))

  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      data-sb-variant={variant}
      data-sb-size={size}
      data-sb-theme={theme}
      data-sb-pressed={pressed ? 'true' : undefined}
      onPointerDown={(e) => {
        if (!disabled) setPressed(true)
        onPointerDown?.(e)
      }}
      onPointerUp={(e) => {
        setPressed(false)
        onPointerUp?.(e)
      }}
      onPointerLeave={(e) => {
        setPressed(false)
        onPointerLeave?.(e)
      }}
      onPointerCancel={(e) => {
        setPressed(false)
        onPointerCancel?.(e)
      }}
      onClick={(e) => {
        if (disabled) return
        if (showCount) setCount((n) => n + 1)
        playSfx('on')
        onClick?.(e)
      }}
      style={{ '--sb-travel': `${depth}px`, ...style } as CSSProperties}
      className={cx('sb-btn sb-cnc', className)}
    >
      <span>{children}</span>
      {showCount && count > 0 ? <span className="sb-cnc-count">{count}</span> : null}
    </button>
  )
}

export interface MagneticButtonProps extends SculptedButtonBaseProps {
  /** Maximum magnetic pointer pull in pixels (clamped between 2 and 20). */
  magnetic?: number
}

export function MagneticButton({
  magnetic = 10,
  variant = 'neutral',
  size = 'md',
  theme,
  sfx = false,
  type = 'button',
  disabled,
  className,
  style,
  children,
  onClick,
  onPointerMove,
  onPointerLeave,
  ...rest
}: MagneticButtonProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const playSfx = useOptionalSfx(sfx)

  const handleMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!disabled) {
      const r = e.currentTarget.getBoundingClientRect()
      setOffset(
        clampMagneticOffset(
          (e.clientX - r.left) / Math.max(1, r.width),
          (e.clientY - r.top) / Math.max(1, r.height),
          magnetic,
        ),
      )
    }
    onPointerMove?.(e)
  }

  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      data-sb-variant={variant}
      data-sb-size={size}
      data-sb-theme={theme}
      onPointerMove={handleMove}
      onPointerLeave={(e) => {
        setOffset({ x: 0, y: 0 })
        onPointerLeave?.(e)
      }}
      onClick={(e) => {
        if (disabled) return
        playSfx('on')
        onClick?.(e)
      }}
      style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`, ...style }}
      className={cx('sb-btn sb-mag', className)}
    >
      <span
        className="sb-mag-label"
        style={{
          transform: `translate3d(${(offset.x * 0.35).toFixed(1)}px, ${(offset.y * 0.35).toFixed(1)}px, 0)`,
        }}
      >
        {children}
      </span>
    </button>
  )
}
