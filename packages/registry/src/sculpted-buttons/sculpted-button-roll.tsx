'use client'

/** Standalone tactile button primitive with dual-layer vertical shutter roll. */
import './sculpted-buttons-tokens.css'
import './sculpted-buttons-base.css'
import './sculpted-buttons-motion.css'
import type { ReactNode } from 'react'
import { cx, type SculptedButtonBaseProps, useOptionalSfx } from './sculpted-button-shared'

export interface RollLabelButtonProps extends SculptedButtonBaseProps {
  /** Optional alternate text revealed as the shutter rolls upward on hover or focus. */
  hoverLabel?: ReactNode
}

export function RollLabelButton({
  hoverLabel,
  variant = 'neutral',
  size = 'md',
  theme,
  sfx = false,
  type = 'button',
  disabled,
  className,
  children,
  onClick,
  ...rest
}: RollLabelButtonProps) {
  const playSfx = useOptionalSfx(sfx)

  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      data-sb-variant={variant}
      data-sb-size={size}
      data-sb-theme={theme}
      onClick={(e) => {
        if (disabled) return
        playSfx('on')
        onClick?.(e)
      }}
      className={cx('sb-btn sb-roll', className)}
    >
      <span className="sb-roll-window">
        <span className="sb-roll-primary">{children}</span>
        <span aria-hidden="true" className="sb-roll-alt">
          {hoverLabel ?? children}
        </span>
      </span>
    </button>
  )
}
