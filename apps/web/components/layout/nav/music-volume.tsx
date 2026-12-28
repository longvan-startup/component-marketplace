'use client'

/**
 * Volume slider drawn as the rising bars of the music button's equalizer, one
 * bar per step. A native range input on top handles mouse, touch and arrow keys.
 */
import { useId } from 'react'
import { useAmbient } from '../../../features/audio/ambient-context'
import { VOLUME_STEP } from '../../../features/audio/music-volume'
import { useMessages } from '../../../i18n/client'

const BARS = Array.from({ length: 100 / VOLUME_STEP }, (_, index) => ({
  level: (index + 1) * VOLUME_STEP,
  height: 6 + index,
}))

export function MusicVolume() {
  const m = useMessages().layout
  const labelId = useId()
  const { enabled, loading, suspended, volume, changeVolume } = useAmbient()
  const shown = enabled ? volume : 0
  const status = suspended ? m.musicPaused : loading ? m.musicLoading : m.musicVolume

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 whitespace-nowrap text-xs">
        <span id={labelId} className="sr-only">
          {m.musicVolume}
        </span>
        <span aria-live="polite" className="font-medium text-foreground">
          {status}
        </span>
        <span aria-hidden="true" className="tabular-nums text-muted-foreground">
          {shown}%
        </span>
      </div>
      <div className="relative flex h-11 items-center">
        <input
          type="range"
          min={0}
          max={100}
          step={VOLUME_STEP}
          value={shown}
          aria-labelledby={labelId}
          aria-valuetext={`${shown}%`}
          onChange={(event) => changeVolume(Number(event.target.value))}
          className="peer absolute inset-0 z-10 size-full cursor-pointer opacity-0"
        />
        <span
          aria-hidden="true"
          className="flex w-full items-end justify-between rounded-md px-1 py-1 peer-focus-visible:ring-2 peer-focus-visible:ring-ring"
        >
          {BARS.map((bar) => (
            <span
              key={bar.level}
              style={{ height: bar.height }}
              className={`w-1 rounded-full transition-colors duration-150 ${
                bar.level <= shown ? 'bg-primary' : 'bg-muted-foreground/35'
              }`}
            />
          ))}
        </span>
      </div>
    </div>
  )
}
