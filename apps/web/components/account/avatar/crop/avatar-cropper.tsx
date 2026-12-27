'use client'

import { type GsapScopeApi, tweenTo, useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { useMessages } from '../../../../i18n/client'
import type { LoadedPhoto } from '../avatar-image'
import { type CropState, coverScale, zoomProgress } from './crop-math'
import { CropOverlay } from './crop-overlay'
import { useCropGestures } from './use-crop-gestures'

/** Diameter of the crop circle, in CSS pixels. */
export const CROP_DIAMETER = 232
const PREVIEW = 48

/* The round cropper. The new photo opens out of the point where it was
   dropped, sharpening from a blur, while the circle's edge draws itself in.
   A thirds grid shows while the photo is being moved, and a small live
   preview shows it at header size. */
export function AvatarCropper({
  photo,
  revealFrom,
  cropRef,
  onPickAnother,
}: {
  photo: LoadedPhoto
  revealFrom: { x: number; y: number } | null
  cropRef: { current: CropState }
  onPickAnother: () => void
}) {
  const m = useMessages().account
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const previewRef = useRef<HTMLImageElement>(null)
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  const [zoom, setZoomValue] = useState(0)
  const cover = coverScale(photo.size, CROP_DIAMETER)

  const apply = useCallback(
    (state: CropState) => {
      const scale = state.scale / cover
      const k = PREVIEW / CROP_DIAMETER
      if (imageRef.current) {
        imageRef.current.style.transform = `translate(-50%, -50%) translate(${state.x}px, ${state.y}px) scale(${scale})`
      }
      if (previewRef.current) {
        previewRef.current.style.transform = `translate(-50%, -50%) translate(${state.x * k}px, ${state.y * k}px) scale(${scale})`
      }
      setZoomValue(zoomProgress(state.scale, photo.size, CROP_DIAMETER))
    },
    [cover, photo.size],
  )

  useLayoutEffect(() => {
    cropRef.current = { scale: cover, x: 0, y: 0 }
    apply(cropRef.current)
  }, [cropRef, cover, apply])

  const onActive = useCallback((active: boolean) => {
    const grid = rootRef.current?.querySelector('[data-crop-grid]')
    if (grid) tweenTo(grid, { opacity: active ? 1 : 0, duration: active ? 0.2 : 0.5 })
  }, [])

  const { setZoom, onKeyDown } = useCropGestures({
    stageRef,
    cropRef,
    size: photo.size,
    diameter: CROP_DIAMETER,
    apply,
    getGsap: () => gsapRef.current,
    onActive,
  })

  useGsapScope(rootRef, ({ gsap, q, scope }) => {
    gsapRef.current = gsap
    const stage = q<HTMLElement>('[data-crop-stage]')
    const box = stage?.getBoundingClientRect()
    const at =
      revealFrom && box ? `${revealFrom.x - box.left}px ${revealFrom.y - box.top}px` : '50% 50%'
    const timeline = gsap.timeline()
    timeline
      .fromTo(
        q('[data-crop-reveal]'),
        { clipPath: `circle(0% at ${at})`, filter: 'blur(14px)', scale: 1.12 },
        {
          clipPath: `circle(150% at ${at})`,
          filter: 'blur(0px)',
          scale: 1,
          duration: 1,
          ease: 'expo.out',
          clearProps: 'clipPath,filter',
        },
      )
      .fromTo(
        q('[data-crop-edge]'),
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' },
        0.15,
      )
      .fromTo(
        q('[data-crop-grid]'),
        { opacity: 0 },
        { opacity: 1, duration: 0.25, yoyo: true, repeat: 1, repeatDelay: 0.3 },
        0.5,
      )
      .from(
        scope.querySelectorAll('[data-crop-rise]'),
        { y: 10, opacity: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out' },
        0.35,
      )
    return () => {
      gsapRef.current = null
    }
  })

  const imageStyle = { width: photo.size.width * cover, height: photo.size.height * cover }
  const k = PREVIEW / CROP_DIAMETER
  return (
    <div ref={rootRef} className="flex flex-col items-center gap-5">
      <div
        ref={stageRef}
        data-crop-stage=""
        className="relative size-72 touch-none select-none overflow-hidden rounded-card bg-muted"
      >
        <div data-crop-reveal="" className="absolute inset-0 will-change-transform">
          {/* biome-ignore lint/performance/noImgElement: a local blob: preview of the picked file */}
          <img
            ref={imageRef}
            src={photo.url}
            alt=""
            draggable={false}
            style={imageStyle}
            className="absolute left-1/2 top-1/2 max-w-none"
          />
        </div>
        <CropOverlay label={m.avatarCropLabel} onKeyDown={onKeyDown} />
      </div>
      <div data-crop-rise="" className="flex w-full max-w-72 items-center gap-4">
        <span
          className="relative size-12 shrink-0 overflow-hidden rounded-full bg-muted ring-2 ring-primary/40"
          title={m.avatarPreview}
        >
          {/* biome-ignore lint/performance/noImgElement: a local blob: preview of the picked file */}
          <img
            ref={previewRef}
            src={photo.url}
            alt={m.avatarPreview}
            draggable={false}
            style={{ width: imageStyle.width * k, height: imageStyle.height * k }}
            className="absolute left-1/2 top-1/2 max-w-none"
          />
        </span>
        <label className="flex flex-1 flex-col gap-1.5 text-xs font-medium text-muted-foreground">
          {m.avatarZoom}
          <input
            type="range"
            min={0}
            max={1}
            step={0.001}
            value={zoom}
            onChange={(event) => setZoom(Number(event.target.value))}
            className="h-1.5 w-full cursor-pointer accent-primary"
          />
        </label>
      </div>
      <button
        type="button"
        data-crop-rise=""
        onClick={onPickAnother}
        className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {m.avatarPickAnother}
      </button>
    </div>
  )
}
