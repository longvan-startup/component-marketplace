/* Line icons for the photo editor, 20px on a 20px grid, drawn in currentColor. */
type IconProps = { className?: string }

const STROKE = {
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

function Icon({ className = '', children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  )
}

export function IconCamera({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path
        d="M3 7.5A1.5 1.5 0 0 1 4.5 6h1.8l1.2-1.75h5l1.2 1.75h1.8A1.5 1.5 0 0 1 17 7.5v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 14.5v-7Z"
        {...STROKE}
      />
      <circle cx="10" cy="10.75" r="2.75" {...STROKE} />
    </Icon>
  )
}

export function IconUpload({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M10 13V3.5m0 0L6.5 7M10 3.5 13.5 7" {...STROKE} />
      <path d="M3.5 12.5v2a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-2" {...STROKE} />
    </Icon>
  )
}

export function IconTrash({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path
        d="M4 6h12M8 6V4.5h4V6m-6.5 0 .7 9.1a1.5 1.5 0 0 0 1.5 1.4h4.6a1.5 1.5 0 0 0 1.5-1.4L14.5 6"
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
