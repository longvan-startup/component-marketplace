'use client'

/**
 * Pixel Retro Controls — Composable 8-bit UI primitive kit exporting standalone
 * PixelButton, PixelSwitch, PixelProgress, and PixelBadge components. The default
 * export composes those primitives into an interactive preview.
 */
import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { PixelBadge, PixelButton, PixelProgress, PixelSwitch } from './pixel-primitives'
import { applyXpDelta, play8BitSfx } from './retro-audio'
import { DEFAULT_RETRO_LABELS, type PixelRetroControlsLabels } from './retro-labels'
import './pixel-retro-controls.css'

export {
  PixelBadge,
  type PixelBadgeProps,
  PixelButton,
  type PixelButtonProps,
  type PixelButtonSize,
  type PixelButtonVariant,
  PixelProgress,
  type PixelProgressProps,
  PixelSwitch,
  type PixelSwitchProps,
  type PixelTone,
} from './pixel-primitives'
export { applyXpDelta, play8BitSfx, triggerPixelSfx } from './retro-audio'
export type { PixelRetroControlsLabels } from './retro-labels'

export function PixelRetroControls({
  initialLevel = 3,
  initialXp = 40,
  accentColor,
  autoplayTick,
  theme = 'dark',
  bare = false,
  labels,
}: {
  initialLevel?: number
  initialXp?: number
  accentColor?: string
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<PixelRetroControlsLabels>
}) {
  const m: PixelRetroControlsLabels = { ...DEFAULT_RETRO_LABELS, ...labels }
  const [level, setLevel] = useState(initialLevel)
  const [xp, setXp] = useState(initialXp)
  const [sfxOn, setSfxOn] = useState(true)
  const [compact, setCompact] = useState(false)
  const [justLeveled, setJustLeveled] = useState(false)
  const audioRef = useRef<AudioContext | null>(null)
  const toastRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (toastRef.current) clearTimeout(toastRef.current)
    }
  }, [])

  useEffect(() => {
    if (!autoplayTick) return
    setXp((prev) => {
      const next = applyXpDelta(level, prev, 20)
      if (next.leveledUp) setLevel(next.level)
      return next.xp
    })
  }, [autoplayTick, level])

  const awardXp = (delta: number, soundKind: 'coin' | 'blip') => {
    const next = applyXpDelta(level, xp, delta)
    setLevel(next.level)
    setXp(next.xp)
    if (next.leveledUp) {
      if (sfxOn) play8BitSfx(audioRef, 'levelup')
      setJustLeveled(true)
      if (toastRef.current) clearTimeout(toastRef.current)
      toastRef.current = setTimeout(() => setJustLeveled(false), 1200)
    } else if (sfxOn) {
      play8BitSfx(audioRef, soundKind)
    }
  }

  const levelCode = `${m.levelPrefix} ${String(level).padStart(2, '0')}`
  const customStyle = accentColor ? ({ '--pxk-primary': accentColor } as CSSProperties) : undefined
  const btnSize = compact ? 'sm' : 'md'
  const canSubtract = xp > 0 || level > initialLevel

  return (
    <section
      aria-label={m.stageLabel}
      data-theme={theme}
      data-bare={bare ? 'true' : 'false'}
      style={customStyle}
      className="pxk-root pxk-sheet flex min-w-0 flex-col gap-5"
    >
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <PixelBadge tone="emerald">{levelCode}</PixelBadge>
          <PixelBadge tone={justLeveled ? 'amber' : 'neutral'}>
            {justLeveled ? m.levelUpToast : `${xp} / 100 XP`}
          </PixelBadge>
        </div>

        <PixelProgress
          value={xp}
          max={100}
          segments={10}
          tone={justLeveled ? 'amber' : 'emerald'}
          label={levelCode}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <PixelButton variant="primary" size={btnSize} onClick={() => awardXp(20, 'coin')}>
          {m.claimBtn}
        </PixelButton>
        <PixelButton variant="amber" size={btnSize} onClick={() => awardXp(35, 'coin')}>
          {m.boostBtn}
        </PixelButton>
        <PixelButton
          variant="secondary"
          size={btnSize}
          sfx={sfxOn}
          onClick={() => {
            setLevel(initialLevel)
            setXp(initialXp)
            setJustLeveled(false)
          }}
        >
          {m.resetBtn}
        </PixelButton>
        <PixelButton
          variant="danger"
          size={btnSize}
          disabled={!canSubtract}
          sfx={sfxOn}
          onClick={() => {
            if (xp >= 20) {
              setXp(xp - 20)
            } else if (level > initialLevel) {
              setLevel(level - 1)
              setXp(Math.max(0, 100 + xp - 20))
            }
          }}
        >
          {m.clearBtn}
        </PixelButton>
      </div>

      <div className="pxk-divider flex min-w-0 flex-col gap-3 pt-4">
        <PixelSwitch
          checked={sfxOn}
          onCheckedChange={setSfxOn}
          label={m.switchLabel}
          onText={m.switchOn}
          offText={m.switchOff}
          sfx
        />
        <PixelSwitch
          checked={compact}
          onCheckedChange={setCompact}
          label={m.compactLabel}
          onText={m.compactOn}
          offText={m.compactOff}
          sfx={sfxOn}
        />
      </div>
    </section>
  )
}
