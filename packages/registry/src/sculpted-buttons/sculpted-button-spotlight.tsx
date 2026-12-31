'use client'

/** Standalone tactile button primitive with cursor-tracking perimeter spotlight. */
import './sculpted-buttons-tokens.css'
import './sculpted-buttons-base.css'
import './sculpted-buttons-fx.css'
import { type CSSProperties, useState } from 'react'
import { cx, type SculptedButtonBaseProps, useOptionalSfx } from './sculpted-button-shared'

export interface SpotlightButtonProps extends SculptedButtonBaseProps {
  /** Optional override for the perimeter spotlight highlight color. */
  beamColor?: string
}

export function SpotlightButton({
  beamColor,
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
  ...rest
}: SpotlightButtonProps) {
  const [pos, setPos] = useState({ x: 82, y: 20 })
  const playSfx = useOptionalSfx(sfx)

  const spotStyle = {
    '--sx': `${pos.x}%`,
    '--sy': `${pos.y}%`,
    ...(beamColor ? { '--sb-spot-beam': beamColor } : {}),
    ...style,
  } as CSSProperties

  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      data-sb-variant={variant}
      data-sb-size={size}
      data-sb-theme={theme}
      onPointerMove={(e) => {
        if (!disabled) {
          const r = e.currentTarget.getBoundingClientRect()
          setPos({
            x: Math.round(((e.clientX - r.left) / Math.max(1, r.width)) * 100),
            y: Math.round(((e.clientY - r.top) / Math.max(1, r.height)) * 100),
          })
        }
        onPointerMove?.(e)
      }}
      onClick={(e) => {
        if (disabled) return
        playSfx('on')
        onClick?.(e)
      }}
      style={spotStyle}
      className={cx('sb-btn sb-spot', className)}
    >
      <span className="sb-spot-inner">{children}</span>
    </button>
  )
}
