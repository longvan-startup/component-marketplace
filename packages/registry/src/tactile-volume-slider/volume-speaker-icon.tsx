'use client'

import type { VolumeTier } from './volume-math'

/** Dynamic speaker SVG icon reflecting muted, low, mid, and high acoustic output waves. */
export function VolumeSpeakerIcon({
  tier,
  className = 'size-5',
}: {
  tier: VolumeTier
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      {tier === 'muted' ? (
        <path d="m16 9 5 6m0-6-5 6" />
      ) : (
        <>
          <path d="M15.2 9.4a3.8 3.8 0 0 1 0 5.2" />
          {tier === 'mid' || tier === 'high' || tier === 'peak' ? (
            <path d="M18 6.8a7.4 7.4 0 0 1 0 10.4" />
          ) : null}
          {tier === 'peak' ? <path d="M20.6 4.6a10.6 10.6 0 0 1 0 14.8" /> : null}
        </>
      )}
    </svg>
  )
}
