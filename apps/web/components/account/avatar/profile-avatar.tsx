'use client'

import type { AuthUser } from '@marketplace/shared'
import { type GsapScopeApi, useGsapScope } from '@marketplace/web-kit/lib/gsap'
import type { ApiMode } from '@marketplace/web-kit/session/auth-source'
import { profileInitials, safeAvatarUrl } from '@marketplace/web-kit/session/profile-initials'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { type AvatarChange, AvatarDialog } from './avatar-dialog'
import { IconCamera } from './avatar-icons'

const SPARKS = Array.from({ length: 12 }, (_, index) => index)

/* The hero avatar, which is also the button that opens the photo editor. A
   camera slides in on hover or focus. After a change the photo pops back in,
   a halo flares out and sparks fly from the ring. */
export function ProfileAvatar({
  user,
  apiMode,
  onUserChange,
}: {
  user: AuthUser
  apiMode: ApiMode
  onUserChange: (patch: { image: string | null }) => void
}) {
  const m = useMessages().account
  const rootRef = useRef<HTMLDivElement>(null)
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  const [open, setOpen] = useState(false)
  const [announce, setAnnounce] = useState('')
  const [celebrate, setCelebrate] = useState(0)
  const photo = safeAvatarUrl(user.image)

  useGsapScope(rootRef, ({ gsap }) => {
    gsapRef.current = gsap
    return () => {
      gsapRef.current = null
    }
  })

  // Runs after the new photo or the initials are on screen.
  useEffect(() => {
    const gsap = gsapRef.current
    const root = rootRef.current
    if (!celebrate || !gsap || !root) return
    gsap.fromTo(
      root.querySelector('[data-avatar-face]'),
      { scale: 0.6, filter: 'blur(6px)' },
      {
        scale: 1,
        filter: 'blur(0px)',
        duration: 0.9,
        ease: 'elastic.out(1, 0.5)',
        clearProps: 'filter',
      },
    )
    gsap.fromTo(
      root.querySelector('[data-avatar-halo]'),
      { scale: 1, opacity: 0.9 },
      { scale: 1.7, opacity: 0, duration: 0.9, ease: 'power2.out' },
    )
    for (const spark of root.querySelectorAll('[data-avatar-spark]')) {
      const angle = Math.random() * Math.PI * 2
      const reach = 48 + Math.random() * 30
      gsap.fromTo(
        spark,
        { x: 0, y: 0, scale: 1, opacity: 1 },
        {
          x: Math.cos(angle) * reach,
          y: Math.sin(angle) * reach,
          scale: 0,
          opacity: 0,
          duration: 0.7 + Math.random() * 0.4,
          ease: 'power3.out',
        },
      )
    }
  }, [celebrate])

  const onSaved = useCallback(
    (change: AvatarChange) => {
      onUserChange({ image: change.image })
      setAnnounce(change.message)
      setCelebrate((count) => count + 1)
    },
    [onUserChange],
  )
  const onClose = useCallback(() => setOpen(false), [])

  return (
    <div ref={rootRef} className="relative flex size-[76px] shrink-0 items-center justify-center">
      {/* a turning ring of light around the avatar */}
      <span
        data-profile-ring=""
        aria-hidden="true"
        className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,var(--color-primary),transparent_35%,var(--color-violet-300),transparent_70%,var(--color-primary))] opacity-80"
      />
      <span
        data-avatar-halo=""
        aria-hidden="true"
        className="absolute inset-0 rounded-full border-2 border-primary-light opacity-0"
      />
      {SPARKS.map((spark) => (
        <span
          key={spark}
          data-avatar-spark=""
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 -ml-1 -mt-1 size-2 rounded-full bg-primary-light opacity-0 shadow-[0_0_8px_var(--color-primary)]"
        />
      ))}
      <span className="absolute inset-[3px] rounded-full bg-card" aria-hidden="true" />
      <button
        type="button"
        aria-label={m.avatarChange}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="group relative size-16 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
      >
        <span
          data-avatar-face=""
          className="flex size-full items-center justify-center overflow-hidden rounded-full bg-linear-45 from-violet-600 to-violet-400 text-xl font-semibold text-primary-foreground"
        >
          {photo ? (
            // biome-ignore lint/performance/noImgElement: a user photo from any https host; next/image would need every host allow-listed
            <img
              src={photo}
              alt=""
              className="size-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            profileInitials(user.name, user.email)
          )}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center rounded-full bg-stage/55 text-primary-foreground opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <IconCamera className="size-5 translate-y-1 transition-transform duration-300 group-hover:translate-y-0 group-focus-visible:translate-y-0" />
        </span>
      </button>
      <span role="status" className="sr-only">
        {announce}
      </span>
      {open ? (
        <AvatarDialog
          apiMode={apiMode}
          hasPhoto={Boolean(photo)}
          onSaved={onSaved}
          onClose={onClose}
        />
      ) : null}
    </div>
  )
}
