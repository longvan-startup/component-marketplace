'use client'

import type { VolumeTier } from './volume-math'

/** Dynamic speaker icon reflecting muted, low, mid, high, and peak acoustic tiers. */
export function VolumeSpeakerIcon({
  tier,
  className = 'tvs-icon',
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
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 5 6 9H3.5a.5.5 0 0 0-.5.5v5a.5.5 0 0 0 .5.5H6l5 4V5Z" />
      {tier === 'muted' ? (
        <path d="m16 9.2 4.6 5.6m0-5.6-4.6 5.6" />
      ) : (
        <>
          <path d="M15.1 9.5a3.6 3.6 0 0 1 0 5" />
          {tier === 'mid' || tier === 'high' || tier === 'peak' ? (
            <path d="M17.9 6.9a7.2 7.2 0 0 1 0 10.2" />
          ) : null}
          {tier === 'peak' ? <path d="M20.6 4.7a10.4 10.4 0 0 1 0 14.6" /> : null}
        </>
      )}
    </svg>
  )
}

/** Compact sine-wave icon for the reference monitor tone toggle key. */
export function ToneWaveIcon({ className = 'tvs-tone-icon' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.5 10c1.4-4.2 3.1-4.2 4.5 0s3.1 4.2 4.5 0 3.1-4.2 4.5 0 1.5 1.8 1.5 0" />
    </svg>
  )
}
