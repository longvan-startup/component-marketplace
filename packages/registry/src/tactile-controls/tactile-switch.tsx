'use client'

import {
  bounceStyle,
  switchClassName,
  type TactileSwitchProps,
  useControllableSwitch,
} from './switch-utils'

export type { TactileSwitchProps }

export function BraunSlideSwitch({
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  label = 'Slide switch',
  disabled = false,
  className,
  bounce,
  theme,
  id,
}: TactileSwitchProps) {
  const { checked, toggle } = useControllableSwitch(
    checkedProp,
    defaultChecked,
    onCheckedChange,
    disabled,
  )

  return (
    <button
      id={id}
      type="button"
      role="switch"
      data-tactile-switch="braun"
      data-theme={theme}
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={toggle}
      style={bounceStyle(bounce)}
      className={switchClassName('tc-sw-braun', className)}
    >
      <span aria-hidden="true" className="tc-sw-braun-slot" />
      <span className="tc-sw-braun-cap" aria-hidden="true">
        <span className="tc-sw-braun-rib" />
        <span className="tc-sw-braun-rib" />
        <span className="tc-sw-braun-dot" />
      </span>
    </button>
  )
}

export function RockerSwitch({
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  label = 'Power rocker switch',
  disabled = false,
  className,
  bounce,
  theme,
  id,
}: TactileSwitchProps) {
  const { checked, toggle } = useControllableSwitch(
    checkedProp,
    defaultChecked,
    onCheckedChange,
    disabled,
  )

  return (
    <button
      id={id}
      type="button"
      role="switch"
      data-tactile-switch="rocker"
      data-theme={theme}
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={toggle}
      style={bounceStyle(bounce)}
      className={switchClassName('tc-sw-rocker', className)}
    >
      <span className="tc-sw-rocker-paddle" aria-hidden="true">
        <span className="tc-sw-rocker-glyph tc-sw-rocker-o">O</span>
        <span className="tc-sw-rocker-glyph tc-sw-rocker-i">I</span>
      </span>
      <span className="tc-sw-rocker-bar" aria-hidden="true" />
    </button>
  )
}

export function DayNightSwitch({
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  label = 'Day or night mode',
  disabled = false,
  className,
  bounce,
  theme,
  id,
}: TactileSwitchProps) {
  const { checked, toggle } = useControllableSwitch(
    checkedProp,
    defaultChecked,
    onCheckedChange,
    disabled,
  )

  return (
    <button
      id={id}
      type="button"
      role="switch"
      data-tactile-switch="theme"
      data-theme={theme}
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={toggle}
      style={bounceStyle(bounce)}
      className={switchClassName('tc-sw-sky', className)}
    >
      <span aria-hidden="true" className="tc-sw-star tc-sw-star-a" />
      <span aria-hidden="true" className="tc-sw-star tc-sw-star-b" />
      <span aria-hidden="true" className="tc-sw-sky-knob">
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
          {checked ? (
            <path d="M13.5 12.8A5.5 5.5 0 0 1 7.2 6.5a5.5 5.5 0 1 0 6.3 6.3Z" fill="currentColor" />
          ) : (
            <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <circle cx="10" cy="10" r="3.4" fill="currentColor" stroke="none" />
              <path d="M10 3v1.8M10 15.2V17M3 10h1.8M15.2 10H17M5.1 5.1l1.2 1.2M13.7 13.7l1.2 1.2M14.9 5.1l-1.2 1.2M6.3 13.7l-1.2 1.2" />
            </g>
          )}
        </svg>
      </span>
    </button>
  )
}

export function SafetyBreakerSwitch({
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  label = 'Safety breaker switch',
  disabled = false,
  className,
  bounce,
  theme,
  id,
}: TactileSwitchProps) {
  const { checked, toggle } = useControllableSwitch(
    checkedProp,
    defaultChecked,
    onCheckedChange,
    disabled,
  )

  return (
    <button
      id={id}
      type="button"
      role="switch"
      data-tactile-switch="breaker"
      data-theme={theme}
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={toggle}
      style={bounceStyle(bounce)}
      className={switchClassName('tc-sw-breaker', className)}
    >
      <span aria-hidden="true" className="tc-sw-breaker-tag tc-sw-breaker-on">
        ON
      </span>
      <span aria-hidden="true" className="tc-sw-breaker-tag tc-sw-breaker-off">
        OFF
      </span>
      <span aria-hidden="true" className="tc-sw-breaker-handle">
        <span className="tc-sw-breaker-rib" />
        <span className="tc-sw-breaker-rib" />
        <span className="tc-sw-breaker-rib" />
      </span>
    </button>
  )
}
