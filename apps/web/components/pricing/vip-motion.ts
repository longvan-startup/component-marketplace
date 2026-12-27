/**
 * The motion of the Pro card: loops that run on their own (border beam, halo,
 * shine, sparkles, crown) and the tilt and spotlight that follow the mouse.
 */
import type { GsapScopeApi } from '@marketplace/web-kit/lib/gsap'

export interface VipParts {
  card: HTMLElement
  halo: HTMLElement
  beam: HTMLElement
  shine: HTMLElement
  spot: HTMLElement
  crown: HTMLElement
  sparks: Element[]
}

export interface VipPointer {
  /* the pointer's place inside the card, in px, and the card's size */
  move: (x: number, y: number, width: number, height: number) => void
  leave: () => void
  /** Looping tweens created for the VIP card, ready for `observeMotion()`. */
  animations: readonly { pause: () => unknown; resume: () => unknown }[]
}

const TILT_DEG = 7

export function playVip(
  gsap: GsapScopeApi['gsap'],
  parts: VipParts,
  options: { tiltDeg?: number } = {},
): VipPointer {
  const tiltDeg = options.tiltDeg ?? TILT_DEG
  const animations: { pause: () => unknown; resume: () => unknown }[] = [
    gsap.to(parts.beam, { rotation: 360, duration: 4.5, ease: 'none', repeat: -1 }),
    gsap.fromTo(
      parts.halo,
      { opacity: 0.25, scale: 0.98 },
      { opacity: 0.6, scale: 1.02, duration: 2.2, ease: 'sine.inOut', repeat: -1, yoyo: true },
    ),
    gsap.fromTo(
      parts.shine,
      { opacity: 1, xPercent: -180, skewX: -18 },
      { xPercent: 420, duration: 1.5, ease: 'power2.inOut', repeat: -1, repeatDelay: 2.6 },
    ),
    gsap.to(parts.crown, {
      y: -6,
      rotation: 8,
      duration: 1.8,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
    }),
  ]
  parts.sparks.forEach((spark, index) => {
    animations.push(
      gsap.fromTo(
        spark,
        { opacity: 0, scale: 0.3, rotation: 0, transformOrigin: '50% 50%' },
        {
          opacity: 1,
          scale: 1,
          rotation: 90,
          duration: 0.8,
          delay: index * 0.37,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
          repeatDelay: 0.5 + (index % 3) * 0.4,
        },
      ),
    )
  })

  gsap.set(parts.card, { transformPerspective: 900 })
  gsap.set(parts.spot, { xPercent: -50, yPercent: -50 })
  const follow = { duration: 0.5, ease: 'power3.out' }
  const tiltX = gsap.quickTo(parts.card, 'rotationX', follow)
  const tiltY = gsap.quickTo(parts.card, 'rotationY', follow)
  const spotX = gsap.quickTo(parts.spot, 'x', follow)
  const spotY = gsap.quickTo(parts.spot, 'y', follow)

  return {
    animations,
    move: (x, y, width, height) => {
      tiltX((0.5 - y / height) * tiltDeg)
      tiltY((x / width - 0.5) * tiltDeg)
      spotX(x)
      spotY(y)
      gsap.to(parts.spot, { opacity: 1, duration: 0.25, overwrite: 'auto' })
    },
    leave: () => {
      tiltX(0)
      tiltY(0)
      gsap.to(parts.spot, { opacity: 0, duration: 0.4, overwrite: 'auto' })
    },
  }
}
