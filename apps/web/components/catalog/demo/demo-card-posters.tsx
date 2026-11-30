import { getImageAccordionSamples } from '../../../features/demo/image-accordion-data'
import {
  STACKED_BARS_SAMPLE_DATA,
  STACKED_BARS_SAMPLE_SERIES,
} from '../../../features/demo/stacked-bars-data'
import { useMessages } from '../../../i18n/client'
import { STONE_SCENE } from '../stone-skip-physics'
import { StoneSkipScene } from '../stone-skip-scene'
import '../stone-skip.css'
import '../demo-posters.css'

const IMAGE_ACCORDION_POSTER_ITEMS = getImageAccordionSamples()

export function ImageAccordionCardPoster() {
  const m = useMessages().demo.posters
  return (
    <div aria-hidden="true" className="absolute inset-0 bg-zinc-950 p-2">
      <div className="flex h-full gap-1.5">
        {IMAGE_ACCORDION_POSTER_ITEMS.map((item, index) => (
          <div
            key={item.name}
            className={`relative min-w-0 overflow-hidden rounded-md border border-white/15 ${index === 0 ? 'flex-[4]' : 'flex-1'}`}
            style={{
              backgroundImage: `linear-gradient(to top, rgb(9 9 11 / 0.55), transparent 55%), url(${item.src})`,
              backgroundPosition: 'center',
              backgroundSize: 'cover',
            }}
          >
            <span className="absolute left-1.5 top-1.5 font-mono text-[9px] text-white/85">
              {String(index + 1).padStart(2, '0')}
            </span>
          </div>
        ))}
      </div>
      <span className="absolute bottom-2 left-2 rounded-full bg-zinc-950/80 px-2 py-1 text-[10px] font-medium text-white">
        {m.imageAccordion}
      </span>
    </div>
  )
}

export function StoneSkipCardPoster() {
  const m = useMessages().demo.posters
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-zinc-950">
      <div className="luva-stone-skip-poster absolute inset-x-2 bottom-8 top-2 flex items-center justify-center">
        <StoneSkipScene
          pull={null}
          flight={null}
          progress={0}
          stone={{ ...STONE_SCENE.rest, rotation: 0 }}
          onPointerDown={() => {}}
          onPointerMove={() => {}}
          onPointerUp={() => {}}
          onPointerCancel={() => {}}
        />
      </div>
      <span className="absolute bottom-2 left-2 rounded-full bg-zinc-950/80 px-2 py-1 text-[10px] font-medium text-white">
        {m.stoneSkip}
      </span>
    </div>
  )
}

export function StackedBarsCardPoster() {
  const m = useMessages().demo.posters
  const bars = STACKED_BARS_SAMPLE_DATA.slice(0, 8)
  const maxTotal = Math.max(...bars.map((bar) => bar.values.reduce((sum, value) => sum + value, 0)))

  return (
    <div aria-hidden="true" className="absolute inset-0 bg-zinc-950 p-2">
      <div className="relative h-full overflow-hidden rounded-lg bg-zinc-900 px-5 pb-3 pt-4">
        <div className="absolute left-5 top-3 text-[9px] font-medium text-zinc-300">
          {m.stackedBarsTitle}
        </div>
        <div className="flex h-full items-end justify-between gap-1 border-b border-zinc-700 pt-6">
          {bars.map((bar) => {
            const total = bar.values.reduce((sum, value) => sum + value, 0)
            return (
              <div
                key={bar.label}
                className="flex h-full min-w-0 flex-1 items-end"
                style={{ height: `${(total / maxTotal) * 82}%` }}
              >
                <div className="flex w-full flex-col-reverse overflow-hidden rounded-t-sm">
                  {bar.values.map((value, seriesIndex) => (
                    <span
                      key={`${bar.label}-${STACKED_BARS_SAMPLE_SERIES[seriesIndex]?.label}`}
                      className="block min-h-1 border-t border-zinc-900"
                      style={{
                        backgroundColor: STACKED_BARS_SAMPLE_SERIES[seriesIndex]?.color,
                        height: `${(value / total) * 100}%`,
                      }}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <span className="absolute bottom-2 left-2 rounded-full bg-zinc-950/80 px-2 py-1 text-[10px] font-medium text-white">
        {m.stackedBarsHint}
      </span>
    </div>
  )
}

export function GlassBubbleCardPoster() {
  const m = useMessages().demo.posters
  const image = '/demo/image-accordion/violet-dunes.svg'
  return (
    <div aria-hidden="true" className="absolute inset-0 bg-[#efede7] p-2">
      <div className="relative h-full overflow-hidden rounded-xl">
        <div
          className="h-full w-full bg-cover bg-center"
          style={{ backgroundImage: `url("${image}")` }}
        />
        <div className="absolute left-1/2 top-1/2 size-24 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border border-white/80 bg-white/15 shadow-lg">
          <div
            className="absolute left-[-55%] top-[-25%] h-[150%] w-[210%] scale-110 bg-cover bg-center"
            style={{ backgroundImage: `url("${image}")` }}
          />
          <span className="absolute inset-0 rounded-full border border-white/45 bg-[radial-gradient(ellipse_at_34%_24%,rgb(255_255_255_/_0.48),transparent_42%)] shadow-[inset_0_0_0_1px_rgb(255_255_255_/_0.48)]" />
        </div>
      </div>
      <span className="absolute bottom-2 left-2 rounded-full bg-zinc-950/80 px-2 py-1 text-[10px] font-medium text-white">
        {m.glassBubble}
      </span>
    </div>
  )
}
