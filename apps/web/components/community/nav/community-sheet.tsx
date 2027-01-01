'use client'

/** Slide-over for the Community menu and the member list on phones and tablets. A portal keeps a transformed
 *  parent from clipping it. */
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

export function CommunitySheet({
  open,
  closeLabel,
  side = 'left',
  onClose,
  children,
}: {
  open: boolean
  closeLabel: string
  side?: 'left' | 'right'
  onClose: () => void
  children: ReactNode
}) {
  if (!open || typeof document === 'undefined') return null
  return createPortal(
    <div className="fixed inset-0 z-50 flex lg:hidden">
      <button
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className="absolute inset-0 bg-black/60"
      />
      <div
        className={`relative z-10 h-full w-[min(320px,88vw)] border-border bg-background ${
          side === 'right' ? 'ml-auto border-l' : 'border-r'
        }`}
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}
