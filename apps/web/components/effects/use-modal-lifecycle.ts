'use client'

import { type GsapScopeApi, useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { type RefObject, useCallback, useEffect, useRef } from 'react'

/* Opens a native <dialog> as a modal on mount. The panel rises out of a blur;
   Escape, the backdrop or the returned close function sink it back first,
   then close the dialog, which calls `onClose`. Under reduced motion it
   simply closes. */
export function useModalLifecycle(
  dialogRef: RefObject<HTMLDialogElement | null>,
  panelRef: RefObject<HTMLDivElement | null>,
  onClose: () => void,
) {
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)

  const requestClose = useCallback(() => {
    const dialog = dialogRef.current
    const gsap = gsapRef.current
    if (!dialog) return
    if (!gsap || !panelRef.current) return dialog.close()
    gsap.to(panelRef.current, {
      y: 18,
      scale: 0.96,
      opacity: 0,
      filter: 'blur(6px)',
      duration: 0.28,
      ease: 'power2.in',
      onComplete: () => dialog.close(),
    })
  }, [dialogRef, panelRef])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (!dialog.open) dialog.showModal()
    const cancel = (event: Event) => {
      event.preventDefault()
      requestClose()
    }
    // A press that starts and ends on the backdrop (the dialog box itself) closes it.
    let fromBackdrop = false
    const down = (event: PointerEvent) => {
      fromBackdrop = event.target === dialog
    }
    const up = (event: PointerEvent) => {
      if (fromBackdrop && event.target === dialog) requestClose()
    }
    dialog.addEventListener('cancel', cancel)
    dialog.addEventListener('close', onClose)
    dialog.addEventListener('pointerdown', down)
    dialog.addEventListener('pointerup', up)
    return () => {
      dialog.removeEventListener('cancel', cancel)
      dialog.removeEventListener('close', onClose)
      dialog.removeEventListener('pointerdown', down)
      dialog.removeEventListener('pointerup', up)
    }
  }, [dialogRef, onClose, requestClose])

  useGsapScope(panelRef, ({ gsap, scope }) => {
    gsapRef.current = gsap
    gsap.fromTo(
      scope,
      { y: 28, scale: 0.94, opacity: 0, filter: 'blur(10px)' },
      {
        y: 0,
        scale: 1,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.6,
        ease: 'expo.out',
        clearProps: 'filter',
      },
    )
    return () => {
      gsapRef.current = null
    }
  })

  return requestClose
}
