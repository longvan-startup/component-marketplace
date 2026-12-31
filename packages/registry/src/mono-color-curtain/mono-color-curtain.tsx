'use client'

import './mono-color-curtain.css'
import './mono-color-curtain-bar.css'

import { MonoCurtainBar } from './mono-curtain-bar'
import { MonoCurtainStage } from './mono-curtain-stage'
import { clampCurtain, useMonoCurtain } from './use-mono-curtain'

export interface MonoColorCurtainLabels {
  stageLabel: string
  badgeBw: string
  badgeColor: string
  handleLabel: string
  snapBw: string
  snapMid: string
  snapColor: string
  hint: string
}

export interface MonoColorCurtainProps {
  initialPos?: number
  curtainPos?: number
  position?: number
  onPositionChange?: (pos: number) => void
  contrast?: number
  imageUrl?: string
  imageAlt?: string
  beforeImageUrl?: string
  afterImageUrl?: string
  hideControls?: boolean
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<MonoColorCurtainLabels>
}

const DEFAULT_LABELS: MonoColorCurtainLabels = {
  stageLabel: 'Monochrome and color darkroom print comparison mat',
  badgeBw: 'Monochrome',
  badgeColor: 'Color',
  handleLabel: 'Drag horizontally to compare monochrome and color proofs',
  snapBw: '15% Mono',
  snapMid: '50% Split',
  snapColor: '85% Color',
  hint: 'Drag the brass divider or use left and right arrow keys to compare proofs',
}

const DEFAULT_EDITORIAL_IMAGE = '/demo/mono-color-curtain/editorial-scene.jpg'

export function MonoColorCurtain({
  initialPos,
  curtainPos = 50,
  position,
  onPositionChange,
  contrast = 116,
  imageUrl = DEFAULT_EDITORIAL_IMAGE,
  imageAlt = 'Coastal concrete pavilion at golden hour',
  beforeImageUrl,
  afterImageUrl,
  hideControls = false,
  autoplayTick,
  theme = 'light',
  bare = false,
  labels,
}: MonoColorCurtainProps) {
  const m: MonoColorCurtainLabels = { ...DEFAULT_LABELS, ...labels }
  const isControlled = position !== undefined
  const effectivePos = clampCurtain(isControlled ? position : (initialPos ?? curtainPos))
  const isTwoImage = Boolean(beforeImageUrl?.trim())
  const resolvedAfterUrl = afterImageUrl?.trim() ? afterImageUrl : imageUrl
  const resolvedBeforeUrl = isTwoImage && beforeImageUrl ? beforeImageUrl : resolvedAfterUrl

  const { readout, bwRef, lineRef, needleRef, physRef, handleUserJump } = useMonoCurtain({
    effectivePos,
    isControlled,
    autoplayTick,
    hideControls,
    onPositionChange,
  })

  const stage = (
    <MonoCurtainStage
      bwRef={bwRef}
      lineRef={lineRef}
      physRef={physRef}
      effectivePos={effectivePos}
      isControlled={isControlled}
      isTwoImage={isTwoImage}
      contrast={contrast}
      readout={readout}
      beforeImageUrl={resolvedBeforeUrl}
      afterImageUrl={resolvedAfterUrl}
      imageAlt={imageAlt}
      handleLabel={m.handleLabel}
      theme={theme}
      bare={bare}
      onJump={handleUserJump}
    />
  )

  if (bare) return stage

  return (
    <section aria-label={m.stageLabel} data-theme={theme} className="mcc-mat">
      <div className="mcc-header">
        <span className="mcc-proof" data-active={readout >= 50}>
          <span className="mcc-proof-dot" aria-hidden="true" />
          {m.badgeBw}
        </span>
        <span className="mcc-proof" data-active={readout <= 50}>
          {m.badgeColor}
          <span className="mcc-proof-dot" aria-hidden="true" />
        </span>
      </div>
      {stage}
      {!hideControls && (
        <MonoCurtainBar
          needleRef={needleRef}
          initialPos={effectivePos}
          readout={readout}
          snapBw={m.snapBw}
          snapMid={m.snapMid}
          snapColor={m.snapColor}
          onJump={handleUserJump}
        />
      )}
    </section>
  )
}
