'use client'

import { type RefObject, useEffect, useState } from 'react'

/* Lets the whole dialog take a dropped photo. Reports whether a file is being
   dragged over it, and hands the dropped file over with the drop point, so
   the cropper can open the photo out of that spot. Listeners are attached
   directly because the dialog is not itself an interactive control. */
export function usePhotoDrop(
  targetRef: RefObject<HTMLElement | null>,
  onFile: (file: File, point: { x: number; y: number }) => void,
) {
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    const target = targetRef.current
    if (!target) return
    // dragenter and dragleave fire for every child; count them to know when
    // the pointer has really left.
    let depth = 0
    const carriesFiles = (event: DragEvent) =>
      Array.from(event.dataTransfer?.types ?? []).includes('Files')

    const enter = (event: DragEvent) => {
      if (!carriesFiles(event)) return
      event.preventDefault()
      depth += 1
      setDragging(true)
    }
    const over = (event: DragEvent) => {
      if (!carriesFiles(event)) return
      event.preventDefault()
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
    }
    const leave = (event: DragEvent) => {
      if (!carriesFiles(event)) return
      depth = Math.max(0, depth - 1)
      if (depth === 0) setDragging(false)
    }
    const drop = (event: DragEvent) => {
      if (!carriesFiles(event)) return
      event.preventDefault()
      depth = 0
      setDragging(false)
      const file = event.dataTransfer?.files[0]
      if (file) onFile(file, { x: event.clientX, y: event.clientY })
    }

    target.addEventListener('dragenter', enter)
    target.addEventListener('dragover', over)
    target.addEventListener('dragleave', leave)
    target.addEventListener('drop', drop)
    return () => {
      target.removeEventListener('dragenter', enter)
      target.removeEventListener('dragover', over)
      target.removeEventListener('dragleave', leave)
      target.removeEventListener('drop', drop)
    }
  }, [targetRef, onFile])

  return dragging
}
