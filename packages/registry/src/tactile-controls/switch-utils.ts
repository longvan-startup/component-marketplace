'use client'

import { type CSSProperties, useState } from 'react'
import './tactile-switch-tokens.css'
import './tactile-switch-core.css'
import './tactile-switch-specialty.css'

export interface TactileSwitchProps {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  label?: string
  disabled?: boolean
  className?: string
  bounce?: number
  theme?: 'light' | 'dark'
  id?: string
}

export function useControllableSwitch(
  checkedProp: boolean | undefined,
  defaultChecked: boolean,
  onCheckedChange: ((checked: boolean) => void) | undefined,
  disabled: boolean,
) {
  const [internal, setInternal] = useState(defaultChecked)
  const isControlled = checkedProp !== undefined
  const checked = isControlled ? checkedProp : internal

  const toggle = () => {
    if (disabled) return
    const next = !checked
    if (!isControlled) setInternal(next)
    onCheckedChange?.(next)
  }

  return { checked, toggle }
}

export function bounceStyle(bounce: number | undefined): CSSProperties | undefined {
  if (bounce === undefined) return undefined
  const clamped = Math.max(0, Math.min(30, bounce))
  const overshoot = (1 + clamped * 0.014).toFixed(2)
  return { '--tc-sw-ease': `cubic-bezier(0.22, ${overshoot}, 0.36, 1)` } as CSSProperties
}

export function switchClassName(base: string, extra?: string) {
  return extra ? `tc-sw ${base} ${extra}` : `tc-sw ${base}`
}
