'use client'

/**
 * Full-viewport optical portal backdrop and 3D architectural tile matrix for the
 * launch splash. An SVG mask punches a rotating rounded-square window — shaped
 * like a Luva UI brand block — directly through the splash curtain so the live
 * page is revealed through the expanding logo geometry.
 */
import { useId } from 'react'

const GRID_CELLS = Array.from({ length: 35 }, (_, index) => index)

export function SplashPortal() {
  const maskId = `luva-splash-portal-${useId().replace(/[^a-zA-Z0-9]/g, '')}`

  return (
    <>
      {/* 5x7 3D architectural tile field rippling behind the brand stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 grid grid-cols-5 grid-rows-7 gap-2.5 p-3 [perspective:1100px] sm:grid-cols-7 sm:grid-rows-5 sm:gap-3.5 sm:p-5"
      >
        {GRID_CELLS.map((cell) => (
          <div
            key={cell}
            data-splash-tile
            className="rounded-xl border border-border/55 bg-card/25 will-change-transform [transform-style:preserve-3d]"
          />
        ))}
      </div>

      {/* Masked portal layer: opaque surface with a rotating center cutout */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      >
        <defs>
          <mask id={maskId}>
            <rect width="1440" height="900" fill="white" />
            <g transform="translate(720 450)">
              <rect
                data-splash-hole
                x="-64"
                y="-64"
                width="128"
                height="128"
                rx="30"
                fill="black"
              />
            </g>
          </mask>
          <radialGradient id={`${maskId}-glow`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.14" />
            <stop offset="55%" stopColor="var(--color-primary)" stopOpacity="0.03" />
            <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g mask={`url(#${maskId})`}>
          <rect width="1440" height="900" fill="var(--color-background)" />
          <rect width="1440" height="900" fill={`url(#${maskId}-glow)`} />
        </g>

        {/* Expanding shockwave ring during Act 1 */}
        <g transform="translate(720 450)">
          <rect
            data-splash-ring
            x="-72"
            y="-72"
            width="144"
            height="144"
            rx="34"
            fill="none"
            stroke="var(--color-primary)"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
        </g>

        {/* Luminous brand-violet perimeter rim locked to the expanding portal cutout */}
        <g transform="translate(720 450)">
          <rect
            data-splash-rim
            x="-64"
            y="-64"
            width="128"
            height="128"
            rx="30"
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth="2.5"
          />
        </g>
      </svg>
    </>
  )
}
