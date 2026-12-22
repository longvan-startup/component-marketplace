'use client'

/** Stroke SVG icons dedicated to the Luva UI Community Hub chrome. */
import type { ReactNode } from 'react'

type IconProps = { className?: string; size?: number }

function Svg({
  size,
  strokeWidth = 2,
  className,
  children,
}: IconProps & { size: number; strokeWidth?: number; children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  )
}

export const HashIcon = ({ className, size = 16 }: IconProps) => (
  <Svg size={size} strokeWidth={2.1} className={className}>
    <path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18" />
  </Svg>
)

export const ForumIcon = ({ className, size = 16 }: IconProps) => (
  <Svg size={size} strokeWidth={1.9} className={className}>
    <path d="M21 12a8 8 0 0 1-8 8H7l-4 3 1.2-4.6A8 8 0 1 1 21 12Z" />
    <path d="M8.5 11.5h7M8.5 15h4.5" />
  </Svg>
)

export const MenuIcon = ({ className, size = 18 }: IconProps) => (
  <Svg size={size} className={className}>
    <path d="M4 7h16M4 12h16M4 17h12" />
  </Svg>
)

export const InfoIcon = ({ className, size = 17 }: IconProps) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 16v-4M12 8h.01" />
  </Svg>
)

export const PlusIcon = ({ className, size = 15 }: IconProps) => (
  <Svg size={size} strokeWidth={2.2} className={className}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
)

export const SendIcon = ({ className, size = 16 }: IconProps) => (
  <Svg size={size} className={className}>
    <path d="M22 2 11 13M22 2l-7 20-4-9-9-4Z" />
  </Svg>
)

export const SearchIcon = ({ className, size = 15 }: IconProps) => (
  <Svg size={size} className={className}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Svg>
)

export const CloseIcon = ({ className, size = 18 }: IconProps) => (
  <Svg size={size} className={className}>
    <path d="M18 6 6 18M6 6l12 12" />
  </Svg>
)

export const MegaphoneIcon = ({ className, size = 15 }: IconProps) => (
  <Svg size={size} className={className}>
    <path d="m3 11 18-5v12L3 13v-2Z" />
    <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
  </Svg>
)

export const HeartIcon = ({
  className,
  size = 14,
  filled = false,
}: IconProps & { filled?: boolean }) => (
  <svg
    aria-hidden="true"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth="2.1"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
  </svg>
)

export const ChevronUpIcon = ({ className, size = 13 }: IconProps) => (
  <Svg size={size} strokeWidth={2.4} className={className}>
    <path d="m18 15-6-6-6 6" />
  </Svg>
)

export const ChevronDownIcon = ({ className, size = 12 }: IconProps) => (
  <Svg size={size} strokeWidth={2.4} className={className}>
    <path d="m6 9 6 6 6-6" />
  </Svg>
)

export const LuvaBrandMark = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    className={className}
  >
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8" fill="currentColor" fillOpacity="0.55" />
    <rect
      x="8.75"
      y="8.75"
      width="6.5"
      height="6.5"
      rx="1.8"
      fill="currentColor"
      fillOpacity="0.82"
    />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8" fill="currentColor" />
  </svg>
)
