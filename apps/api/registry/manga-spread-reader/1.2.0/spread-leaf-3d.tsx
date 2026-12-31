'use client'

import { computeLeafLighting, type MangaPage } from './spread-logic'
import { SpreadPageFace } from './spread-page-face'

interface SpreadLeaf3DProps {
  frontPage: MangaPage | null
  backPage: MangaPage | null
  progress: number
  paperBg: string
  pagePrefix: string
}

/** True double-sided 3D turning book leaf pivoted on the center spine with Lambertian lighting & cast shadow. */
export function SpreadLeaf3D({
  frontPage,
  backPage,
  progress,
  paperBg,
  pagePrefix,
}: SpreadLeaf3DProps) {
  const { angleDeg, frontShade, backShade, castOpacity, showBackFace } =
    computeLeafLighting(progress)

  return (
    <>
      {/* Dynamic cast shadow sweeping onto the underlying spread */}
      <div
        aria-hidden="true"
        style={{
          opacity: castOpacity,
          background: showBackFace
            ? 'linear-gradient(270deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.16) 45%, transparent 100%)'
            : 'linear-gradient(90deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.16) 45%, transparent 100%)',
          left: showBackFace ? 0 : '50%',
        }}
        className="pointer-events-none absolute inset-y-0 z-10 w-1/2"
      />

      {/* Physical 2-sided turning sheet anchored at the center spine */}
      <div
        aria-hidden="true"
        style={{
          transformOrigin: 'left center',
          transformStyle: 'preserve-3d',
          transform: `rotateY(${angleDeg}deg)`,
          willChange: 'transform',
        }}
        className="pointer-events-none absolute inset-y-0 right-0 z-20 w-1/2"
      >
        {/* Front side of turning page (0deg — right page lifting off) */}
        <div
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'translateZ(1px)',
            opacity: showBackFace ? 0 : 1,
          }}
          className="absolute inset-0 overflow-hidden shadow-[6px_0_24px_rgba(0,0,0,0.28)]"
        >
          <SpreadPageFace page={frontPage} side="right" paperBg={paperBg} pagePrefix={pagePrefix} />
          <div
            style={{
              opacity: frontShade,
              background:
                'linear-gradient(90deg, rgba(0,0,0,0.35) 0%, rgba(255,255,255,0.28) 28%, rgba(0,0,0,0.55) 100%)',
            }}
            className="pointer-events-none absolute inset-0"
          />
        </div>

        {/* Back side of turning page (180deg — next left page settling down) */}
        <div
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg) translateZ(1px)',
            opacity: showBackFace ? 1 : 0,
          }}
          className="absolute inset-0 overflow-hidden shadow-[-6px_0_24px_rgba(0,0,0,0.28)]"
        >
          <SpreadPageFace page={backPage} side="left" paperBg={paperBg} pagePrefix={pagePrefix} />
          <div
            style={{
              opacity: backShade,
              background:
                'linear-gradient(270deg, rgba(0,0,0,0.32) 0%, rgba(255,255,255,0.26) 28%, rgba(0,0,0,0.45) 100%)',
            }}
            className="pointer-events-none absolute inset-0"
          />
        </div>
      </div>
    </>
  )
}
