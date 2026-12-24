'use client'

/**
 * Reusable portal-mounted slide-over drawer/sheet overlay for the Community Hub
 * on mobile/tablet so parent transforms never clip the fixed backdrop.
 */
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

export function CommunitySheet({
  open,
  side,
  closeLabel,
  hiddenAbove,
  onClose,
  children,
}: {
  open: boolean
  side: 'left' | 'right'
  closeLabel: string
  hiddenAbove: 'lg' | 'xl'
  onClose: () => void
  children: ReactNode
}) {
  if (!open || typeof document === 'undefined') return null
  const hideClass = hiddenAbove === 'lg' ? 'lg:hidden' : 'xl:hidden'
  const alignClass = side === 'right' ? 'justify-end' : ''
  const edgeClass = side === 'left' ? 'border-r border-border' : 'border-l border-border'

  return createPortal(
    <div className={`fixed inset-0 z-50 flex ${alignClass} ${hideClass}`}>
      <button
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className="absolute inset-0 bg-black/60"
      />
      <div
        className={`relative z-10 h-full bg-background shadow-2xl ${edgeClass} ${
          side === 'left' ? 'w-[min(336px,92vw)]' : 'w-[min(288px,86vw)]'
        }`}
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}
