'use client'

import {
  type GsapScopeApi,
  prefersReducedMotion,
  useGsapScope,
} from '@marketplace/web-kit/lib/gsap'
/**
 * Native <dialog> modal lifecycle for SearchDialog: showModal(), three-beat
 * morph entrance/exit via search-morph.ts, backdrop dismiss, and Esc handling.
 */
import { type RefObject, useCallback, useEffect, useRef } from 'react'
import { playSearchClose, playSearchOpen } from './search-morph'

function isOutsideDialog(event: PointerEvent, box: DOMRect): boolean {
  return (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  )
}

export function useSearchDialogLifecycle({
  dialogRef,
  panelRef,
  inputRef,
  originRef,
  animateEntrance,
  onClose,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>
  panelRef: RefObject<HTMLDivElement | null>
  inputRef: RefObject<HTMLInputElement | null>
  originRef: RefObject<HTMLElement | null>
  animateEntrance: boolean
  onClose: () => void
}) {
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  const closingRef = useRef(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.setAttribute('closedby', 'any')
    if (!dialog.open) dialog.showModal()
    inputRef.current?.focus({ preventScroll: true })
  }, [dialogRef, inputRef])

  useGsapScope(dialogRef, ({ gsap }) => {
    gsapRef.current = gsap
    const panel = panelRef.current
    if (!panel) return
    playSearchOpen(gsap, panel, originRef.current, animateEntrance)
  })

  const requestClose = useCallback(() => {
    const dialog = dialogRef.current
    if (!dialog || closingRef.current) return
    closingRef.current = true
    const panel = panelRef.current
    const gsap = gsapRef.current
    if (!panel || !gsap || prefersReducedMotion()) {
      dialog.close()
      return
    }
    playSearchClose(gsap, panel, originRef.current, () => dialog.close())
  }, [dialogRef, originRef, panelRef])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    let pressedOutside = false
    const onPointerDown = (event: PointerEvent) => {
      pressedOutside = isOutsideDialog(event, dialog.getBoundingClientRect())
    }
    const onPointerUp = (event: PointerEvent) => {
      if (pressedOutside && isOutsideDialog(event, dialog.getBoundingClientRect())) {
        requestClose()
      }
      pressedOutside = false
    }
    const onCancel = (event: Event) => {
      event.preventDefault()
      requestClose()
    }
    dialog.addEventListener('pointerdown', onPointerDown)
    dialog.addEventListener('pointerup', onPointerUp)
    dialog.addEventListener('cancel', onCancel)
    dialog.addEventListener('close', onClose)
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown)
      dialog.removeEventListener('pointerup', onPointerUp)
      dialog.removeEventListener('cancel', onCancel)
      dialog.removeEventListener('close', onClose)
    }
  }, [dialogRef, onClose, requestClose])

  return requestClose
}
