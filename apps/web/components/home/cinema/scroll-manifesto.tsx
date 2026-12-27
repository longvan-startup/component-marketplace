'use client'

import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
/**
 * Scroll-pinned narrative statement. While the sticky stage holds position in
 * the viewport, scrolling illuminates the typography character-by-character
 * over a starry backdrop before releasing naturally into the 4K studio video.
 * Under prefers-reduced-motion the track collapses and text renders at full opacity.
 */
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Fragment, useRef } from 'react'
import { useMessages } from '../../../i18n/client'
import { StarfieldCanvas } from './starfield-canvas'

interface CharToken {
  id: string
  char: string
}

interface WordToken {
  id: string
  chars: CharToken[]
  hasTrailingSpace: boolean
}

function tokenizeLine(text: string, prefix: string): WordToken[] {
  const words = text.split(' ')
  let offset = 0
  return words.map((word, wordPosition) => {
    const start = offset
    offset += word.length + 1
    const chars = Array.from(word).map((char, charOffset) => ({
      id: `${prefix}-${start + charOffset}-${char}`,
      char,
    }))
    return {
      id: `${prefix}-w-${start}-${word}`,
      chars,
      hasTrailingSpace: wordPosition < words.length - 1,
    }
  })
}

function SplitWords({
  text,
  prefix,
  accent = false,
}: {
  text: string
  prefix: string
  accent?: boolean
}) {
  const tokens = tokenizeLine(text, prefix)
  return (
    <span className="block">
      {tokens.map((word) => (
        <Fragment key={word.id}>
          <span className="inline-block whitespace-nowrap">
            {word.chars.map((token) => (
              <span
                key={token.id}
                data-reveal-char
                className={accent ? 'text-violet-200' : 'text-white'}
              >
                {token.char}
              </span>
            ))}
          </span>
          {word.hasTrailingSpace ? ' ' : null}
        </Fragment>
      ))}
    </span>
  )
}

export function ScrollManifesto() {
  const m = useMessages().home
  const trackRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef(0)

  useGsapScope(trackRef, ({ gsap, qa }) => {
    gsap.registerPlugin(ScrollTrigger)
    const chars = qa<HTMLElement>('[data-reveal-char]')
    if (chars.length === 0) return

    gsap.set(chars, { opacity: 0.22 })

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: trackRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.25,
        onUpdate: (self) => {
          progressRef.current = self.progress
        },
      },
    })

    timeline.to(chars, {
      opacity: 1,
      stagger: 0.04,
      duration: 0.12,
      ease: 'none',
    })
    /* Hold the fully illuminated sentence briefly before unpinning to the video. */
    timeline.to({}, { duration: 0.32 })
  })

  return (
    <section
      aria-labelledby="home-manifesto-title"
      className="relative left-1/2 w-screen -translate-x-1/2 bg-[#05040c] text-white"
    >
      <div ref={trackRef} className="relative min-h-[210svh] motion-reduce:min-h-0">
        <div className="sticky top-0 flex min-h-[100svh] items-center justify-center overflow-hidden px-4 py-20 motion-reduce:static motion-reduce:min-h-[380px] md:px-8">
          <StarfieldCanvas progressRef={progressRef} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(620px_circle_at_50%_50%,rgba(124,58,237,0.16),transparent_68%)]"
          />

          <h2
            id="home-manifesto-title"
            className="relative z-10 max-w-4xl text-balance text-center text-[clamp(1.45rem,4.8vw,3.75rem)] font-bold leading-[1.18] tracking-tight"
          >
            <SplitWords text={m.manifestoLine1} prefix="l1" />
            <SplitWords text={m.manifestoLine2} prefix="l2" accent />
          </h2>
        </div>
      </div>
    </section>
  )
}
