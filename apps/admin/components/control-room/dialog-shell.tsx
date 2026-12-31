'use client'

import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { type RefObject, useEffect, useRef } from 'react'

/* The modal of the Control Room: title, content, and buttons on the right. */
export function DialogShell({
  dialogRef,
  title,
  onClose,
  actions,
  children,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>
  title: string
  onClose: () => void
  actions: React.ReactNode
  children: React.ReactNode
}) {
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [dialogRef])

  useGsapScope(panelRef, ({ gsap, scope }) => {
    gsap.fromTo(
      scope,
      { y: 8, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.2, ease: 'power3.out', clearProps: 'transform' },
    )
    return undefined
  })

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="control-room-dialog-title"
      onClose={onClose}
      className="m-auto w-[min(460px,calc(100vw-24px))] bg-transparent p-0 text-foreground backdrop:bg-stage/55"
    >
      <div
        ref={panelRef}
        className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-2xl"
      >
        <h2 id="control-room-dialog-title" className="text-lg font-semibold">
          {title}
        </h2>
        {children}
        <div className="flex flex-wrap justify-end gap-2">{actions}</div>
      </div>
    </dialog>
  )
}
