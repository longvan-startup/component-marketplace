/* Line icons for the account pages, 20px on a 20px grid, drawn in currentColor. */
type IconProps = { className?: string }

const STROKE = {
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

export function IconShield({ className = '' }: IconProps) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M10 2.5 4 4.75v4.6c0 3.7 2.55 6.6 6 7.9 3.45-1.3 6-4.2 6-7.9v-4.6L10 2.5Z"
        {...STROKE}
      />
      <path d="m7.4 10 1.8 1.8 3.4-3.6" {...STROKE} />
    </svg>
  )
}

export function IconKey({ className = '' }: IconProps) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="7" cy="12.5" r="3.5" {...STROKE} />
      <path d="m9.5 10 6.5-6.5M13.5 6l2 2M11.75 7.75l1.5 1.5" {...STROKE} />
    </svg>
  )
}

export function IconDevices({ className = '' }: IconProps) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="2.5" y="4" width="11" height="8" rx="1.5" {...STROKE} />
      <path d="M5.5 15h5M8 12v3" {...STROKE} />
      <rect x="14" y="7.5" width="4" height="8" rx="1" {...STROKE} />
    </svg>
  )
}

export function IconCode({ className = '' }: IconProps) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path d="M7 6 3 10l4 4M13 6l4 4-4 4M11 4.5l-2 11" {...STROKE} />
    </svg>
  )
}

export function IconUser({ className = '' }: IconProps) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="10" cy="7" r="3.25" {...STROKE} />
      <path d="M3.75 16.5c.9-2.9 3.35-4.5 6.25-4.5s5.35 1.6 6.25 4.5" {...STROKE} />
    </svg>
  )
}

export function IconSignOut({ className = '' }: IconProps) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path d="M8 3.5H5a1.5 1.5 0 0 0-1.5 1.5v10A1.5 1.5 0 0 0 5 16.5h3" {...STROKE} />
      <path d="M12.5 13.5 16 10l-3.5-3.5M16 10H8" {...STROKE} />
    </svg>
  )
}

export function IconOverview({ className = '' }: IconProps) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="3" y="3" width="6" height="7" rx="1.5" {...STROKE} />
      <rect x="11" y="3" width="6" height="4" rx="1.5" {...STROKE} />
      <rect x="11" y="9" width="6" height="8" rx="1.5" {...STROKE} />
      <rect x="3" y="12" width="6" height="5" rx="1.5" {...STROKE} />
    </svg>
  )
}
