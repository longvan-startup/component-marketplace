'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { createFrameLoop, prefersReducedMotion } from '../_shared/frame-loop'
import { playTactileClick } from '../_shared/tactile-click'
import {
  DEFAULT_MESSAGE,
  getCycleLength,
  isValidPalette,
  resolveMatrixPalette,
  STATION_PRESETS,
} from './matrix-config'
import { type MatrixPaletteId, normalizeMatrixText, rasterizeMatrixText } from './matrix-font'

interface UseMatrixBoardOptions {
  text?: string
  initialText: string
  onTextChange?: (text: string) => void
  palette?: MatrixPaletteId
  defaultPalette: MatrixPaletteId
  onPaletteChange?: (palette: MatrixPaletteId) => void
  scrollSpeed: number
  autoplayTick?: number
}

/** Manages controlled/uncontrolled text, phosphor palette, and column scroll timing. */
export function useMatrixBoard({
  text: textProp,
  initialText,
  onTextChange,
  palette: paletteProp,
  defaultPalette,
  onPaletteChange,
  scrollSpeed,
  autoplayTick,
}: UseMatrixBoardOptions) {
  const isTextControlled = textProp !== undefined
  const isPaletteControlled = paletteProp !== undefined
  const [internalText, setInternalText] = useState(() => normalizeMatrixText(initialText))
  const [internalPalette, setInternalPalette] = useState<MatrixPaletteId>(() =>
    resolveMatrixPalette(defaultPalette),
  )
  const [draft, setDraft] = useState('')
  const [scrolling, setScrolling] = useState(true)
  const [offsetCols, setOffsetCols] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(false)
  const audioRef = useRef<AudioContext | null>(null)
  const accRef = useRef(0)

  const text = normalizeMatrixText(isTextControlled ? textProp : internalText)
  const palette: MatrixPaletteId = isPaletteControlled
    ? resolveMatrixPalette(paletteProp)
    : internalPalette
  const prevTextRef = useRef(text)
  const bitmap = useMemo(() => rasterizeMatrixText(text), [text])
  const contentCols = bitmap[0]?.length ?? 1
  const animateScroll = scrolling && !reducedMotion

  useEffect(() => {
    setReducedMotion(prefersReducedMotion())
  }, [])

  useEffect(() => {
    if (isTextControlled) return
    setInternalText(normalizeMatrixText(initialText))
  }, [initialText, isTextControlled])

  useEffect(() => {
    if (isTextControlled || !autoplayTick) return
    const next = STATION_PRESETS[autoplayTick % STATION_PRESETS.length] ?? DEFAULT_MESSAGE
    setInternalText(next)
  }, [autoplayTick, isTextControlled])

  useEffect(() => {
    if (prevTextRef.current === text) return
    prevTextRef.current = text
    setOffsetCols(0)
    accRef.current = 0
  }, [text])

  useEffect(() => {
    if (!animateScroll) {
      setOffsetCols(0)
      accRef.current = 0
      return
    }
    const totalCycle = getCycleLength(contentCols)
    const loop = createFrameLoop((dt) => {
      accRef.current += Math.min(dt, 0.05) * Math.max(4, scrollSpeed)
      if (accRef.current >= 1) {
        const step = Math.floor(accRef.current)
        accRef.current -= step
        setOffsetCols((prev) => (prev + step) % totalCycle)
      }
    })
    loop.wake()
    return () => loop.sleep()
  }, [animateScroll, contentCols, scrollSpeed])

  const applyCustom = () => {
    if (!draft.trim()) return
    const next = normalizeMatrixText(draft)
    if (!isTextControlled) setInternalText(next)
    onTextChange?.(next)
    setDraft('')
    setOffsetCols(0)
    accRef.current = 0
    playTactileClick(audioRef, 'on')
  }

  const changePalette = (next: MatrixPaletteId) => {
    if (!isValidPalette(next)) return
    if (!isPaletteControlled) setInternalPalette(next)
    onPaletteChange?.(next)
    playTactileClick(audioRef, 'on')
  }

  const toggleScroll = () => {
    setScrolling((prev) => !prev)
    playTactileClick(audioRef, 'on')
  }

  return {
    text,
    palette,
    draft,
    scrolling,
    offsetCols,
    bitmap,
    contentCols,
    animateScroll,
    setDraft,
    applyCustom,
    changePalette,
    toggleScroll,
  }
}
