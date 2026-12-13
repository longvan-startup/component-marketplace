/* Line icons for the admin area, 20px on a 20px grid, drawn in currentColor. */
type IconProps = { className?: string }

const STROKE = {
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

function Icon({ className = 'size-5', children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      {children}
    </svg>
  )
}

export function IconOverview({ className }: IconProps) {
  return (
    <Icon className={className}>
      <rect x="3" y="3" width="6" height="7" rx="1.5" {...STROKE} />
      <rect x="11" y="3" width="6" height="4" rx="1.5" {...STROKE} />
      <rect x="11" y="9" width="6" height="8" rx="1.5" {...STROKE} />
      <rect x="3" y="12" width="6" height="5" rx="1.5" {...STROKE} />
    </Icon>
  )
}

export function IconCube({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="m10 2.75 6.25 3.5v7.5L10 17.25l-6.25-3.5v-7.5L10 2.75Z" {...STROKE} />
      <path d="m3.75 6.25 6.25 3.5 6.25-3.5M10 9.75v7.5" {...STROKE} />
    </Icon>
  )
}

export function IconUsers({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="8" cy="7" r="3" {...STROKE} />
      <path d="M2.75 16.25c.6-2.6 2.7-4.25 5.25-4.25s4.65 1.65 5.25 4.25" {...STROKE} />
      <path d="M13.5 4.2a3 3 0 0 1 0 5.6M15.5 12.4c1 .7 1.6 1.9 1.9 3.35" {...STROKE} />
    </Icon>
  )
}

export function IconChart({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M3 16.5h14" {...STROKE} />
      <path d="m4.5 12.5 3.5-4 3 2.5 4.5-6" {...STROKE} />
      <path d="M12.5 5h3v3" {...STROKE} />
    </Icon>
  )
}

export function IconSettings({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="10" cy="10" r="2.5" {...STROKE} />
      <path
        d="M10 2.75v2m0 10.5v2m7.25-7.25h-2m-10.5 0h-2m12.4-5.15-1.4 1.4m-7.5 7.5-1.4 1.4m10.3 0-1.4-1.4m-7.5-7.5-1.4-1.4"
        {...STROKE}
      />
    </Icon>
  )
}

export function IconSidebar({ className }: IconProps) {
  return (
    <Icon className={className}>
      <rect x="2.75" y="3.75" width="14.5" height="12.5" rx="2.5" {...STROKE} />
      <path d="M7.75 3.75v12.5" {...STROKE} />
    </Icon>
  )
}

export function IconPlus({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M10 4.5v11M4.5 10h11" {...STROKE} />
    </Icon>
  )
}

export function IconPencil({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path
        d="m12.5 4.5 3 3M4 16l.75-3.5 8.6-8.6a1.5 1.5 0 0 1 2.1 0l.65.65a1.5 1.5 0 0 1 0 2.1l-8.6 8.6L4 16Z"
        {...STROKE}
      />
    </Icon>
  )
}

export function IconArrowLeft({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M16 10H4.5m0 0L9 5.5M4.5 10 9 14.5" {...STROKE} />
    </Icon>
  )
}

export function IconLock({ className }: IconProps) {
  return (
    <Icon className={className}>
      <rect x="4" y="8.5" width="12" height="8.5" rx="2" {...STROKE} />
      <path d="M6.75 8.5V6.25a3.25 3.25 0 0 1 6.5 0V8.5" {...STROKE} />
    </Icon>
  )
}

export function IconSpark({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path
        d="M10 2.5c.5 3.6 1.9 5 5.5 5.5-3.6.5-5 1.9-5.5 5.5-.5-3.6-1.9-5-5.5-5.5 3.6-.5 5-1.9 5.5-5.5Z"
        {...STROKE}
      />
      <path
        d="M15.5 13.5c.2 1.4.7 1.9 2 2-1.3.2-1.8.7-2 2-.2-1.3-.7-1.8-2-2 1.3-.1 1.8-.6 2-2Z"
        {...STROKE}
      />
    </Icon>
  )
}

export function IconCheck({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="m4.5 10.5 3.5 3.5 7.5-8" {...STROKE} />
    </Icon>
  )
}

export function IconExternal({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M11.5 4.5h4v4M15.5 4.5 9.25 10.75" {...STROKE} />
      <path
        d="M14.5 11.5v3a1.5 1.5 0 0 1-1.5 1.5h-7.5A1.5 1.5 0 0 1 4 14.5V7a1.5 1.5 0 0 1 1.5-1.5h3"
        {...STROKE}
      />
    </Icon>
  )
}

export function IconGrid({ className }: IconProps) {
  return (
    <Icon className={className}>
      <rect x="3" y="3" width="5.5" height="5.5" rx="1" {...STROKE} />
      <rect x="11.5" y="3" width="5.5" height="5.5" rx="1" {...STROKE} />
      <rect x="3" y="11.5" width="5.5" height="5.5" rx="1" {...STROKE} />
      <rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1" {...STROKE} />
    </Icon>
  )
}

export function IconTable({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M3.5 5.5h13M3.5 10h13M3.5 14.5h13" {...STROKE} />
    </Icon>
  )
}

export function IconPlay({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M6.5 4.75 15.25 10 6.5 15.25V4.75Z" {...STROKE} />
    </Icon>
  )
}
