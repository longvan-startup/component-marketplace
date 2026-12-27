import { useLocale } from '@marketplace/web-kit/i18n/locale'
import { getImageAccordionSamples } from '../../../features/demo/image-accordion-data'
import { useMessages } from '../../../i18n/client'
import {
  niceCeiling,
  STACKED_BARS_SAMPLE_DATA,
  STACKED_BARS_SAMPLE_SERIES,
} from '../stacked-bars/stacked-bars-data'
import { StoneSkipScene } from '../stone-skip/stone-skip-scene'
import '../stone-skip/stone-skip.css'
import '../demo-posters.css'

const IMAGE_ACCORDION_POSTER_ITEMS = getImageAccordionSamples()

export function ImageAccordionCardPoster({ showHint = true }: { showHint?: boolean }) {
  const m = useMessages().demo.posters
  return (
    <div aria-hidden="true" className={`absolute inset-0 bg-zinc-950 ${showHint ? 'p-2' : 'p-0'}`}>
      <div className={`flex h-full ${showHint ? 'gap-1.5' : 'gap-1'}`}>
        {IMAGE_ACCORDION_POSTER_ITEMS.map((item, index) => (
          <div
            key={item.name}
            className={`relative min-w-0 overflow-hidden ${showHint ? 'rounded-md border border-white/15' : ''} ${index === 0 ? 'flex-[4]' : 'flex-1'}`}
            style={{
              backgroundImage: `linear-gradient(to top, rgb(9 9 11 / 0.55), transparent 55%), url(${item.src})`,
              backgroundPosition: 'center',
              backgroundSize: 'cover',
            }}
          >
            {showHint ? (
              <span className="absolute left-1.5 top-1.5 font-mono text-[9px] text-white/85">
                {String(index + 1).padStart(2, '0')}
              </span>
            ) : null}
          </div>
        ))}
      </div>
      {showHint ? (
        <span className="absolute bottom-2 left-2 rounded-full bg-zinc-950/80 px-2 py-1 text-[10px] font-medium text-white">
          {m.imageAccordion}
        </span>
      ) : null}
    </div>
  )
}

export function StoneSkipCardPoster({ showHint = true }: { showHint?: boolean }) {
  const m = useMessages().demo.posters
  return (
    <div
      aria-hidden="true"
      className="luva-stone-skip-poster absolute inset-0 overflow-hidden bg-zinc-950"
    >
      <StoneSkipScene fit="cover" />
      {showHint ? (
        <span className="absolute bottom-2 left-2 rounded-full bg-zinc-950/80 px-2 py-1 text-[10px] font-medium text-white">
          {m.stoneSkip}
        </span>
      ) : null}
    </div>
  )
}

const POSTER_TOTALS = STACKED_BARS_SAMPLE_DATA.map((bar) => bar.values.reduce((a, b) => a + b, 0))
const POSTER_CEILING = niceCeiling(Math.max(...POSTER_TOTALS))
const POSTER_SUM = POSTER_TOTALS.reduce((a, b) => a + b, 0)

export function StackedBarsCardPoster({
  showHint = true,
  bottomInset = 'overlay',
}: {
  showHint?: boolean
  bottomInset?: 'overlay' | 'flush'
}) {
  const m = useMessages().demo.posters
  const locale = useLocale()

  return (
    <div aria-hidden="true" className="absolute inset-0 bg-zinc-950 p-2">
      <div
        className={`relative flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-zinc-900 px-4 ${
          showHint ? 'pb-3 pt-3' : bottomInset === 'flush' ? 'pb-4 pt-11' : 'pb-20 pt-14'
        }`}
      >
        {showHint ? <div className="text-[9px] text-zinc-400">{m.stackedBarsTitle}</div> : null}
        <div className="flex items-end justify-between gap-3">
          <span className="text-lg font-semibold tabular-nums leading-none text-zinc-100">
            {new Intl.NumberFormat(locale === 'vi' ? 'vi-VN' : 'en-US').format(POSTER_SUM)}
          </span>
          <span className="flex gap-1.5">
            {STACKED_BARS_SAMPLE_SERIES.map((entry) => (
              <span
                key={entry.label}
                className="size-1.5 rounded-[2px]"
                style={{ backgroundColor: entry.color }}
              />
            ))}
          </span>
        </div>
        <div className="relative mt-3 flex flex-1 items-end gap-1 border-b border-white/20">
          {[0.25, 0.5, 0.75].map((tick) => (
            <span
              key={tick}
              className="absolute inset-x-0 h-px bg-white/5"
              style={{ bottom: `${tick * 100}%` }}
            />
          ))}
          {STACKED_BARS_SAMPLE_DATA.map((bar, index) => (
            <div
              key={bar.label}
              data-poster-bar=""
              className="relative flex min-w-0 flex-1 flex-col-reverse gap-[2px] overflow-hidden rounded-t-[4px]"
              style={{ height: `${((POSTER_TOTALS[index] ?? 0) / POSTER_CEILING) * 100}%` }}
            >
              {bar.values.map((value, seriesIndex) => (
                <span
                  key={STACKED_BARS_SAMPLE_SERIES[seriesIndex]?.label}
                  className="block"
                  style={{
                    backgroundColor: STACKED_BARS_SAMPLE_SERIES[seriesIndex]?.color,
                    flexGrow: value,
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      {showHint ? (
        <span className="absolute bottom-2 left-2 rounded-full bg-zinc-950/80 px-2 py-1 text-[10px] font-medium text-white">
          {m.stackedBarsHint}
        </span>
      ) : null}
    </div>
  )
}

export function GlassBubbleCardPoster({ showHint = true }: { showHint?: boolean }) {
  const m = useMessages().demo.posters
  const image = '/demo/glass-bubble/optical-specimen.svg'
  return (
    <div aria-hidden="true" className={`absolute inset-0 bg-[#0d0f14] ${showHint ? 'p-2' : ''}`}>
      <div
        className={`relative h-full overflow-hidden ${showHint ? 'rounded-xl border border-white/10' : ''}`}
      >
        <div
          className="h-full w-full bg-cover bg-center"
          style={{ backgroundImage: `url("${image}")` }}
        />
        <span className="pointer-events-none absolute left-1/2 top-[44%] size-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/55 blur-md" />
        <div className="absolute left-1/2 top-[42%] size-28 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full shadow-[inset_0_0_0_1px_rgb(255_255_255_/_0.6),0_16px_32px_rgb(0_0_0_/_0.6)]">
          <div
            className="absolute left-[-72%] top-[-44%] h-[195%] w-[245%] scale-125 bg-cover bg-center"
            style={{ backgroundImage: `url("${image}")` }}
          />
          <span
            data-gal-shimmer=""
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-linear-to-r from-transparent via-white/20 to-transparent"
          />
          <span className="absolute inset-[2px] rounded-full shadow-[inset_1.5px_0_2px_rgb(125_211_252_/_0.5),inset_-1.5px_0_2px_rgb(251_146_60_/_0.45),inset_0_1.5px_2px_rgb(255_255_255_/_0.75)]" />
          <span className="absolute inset-0 rounded-full bg-[radial-gradient(ellipse_46%_26%_at_36%_22%,rgb(255_255_255_/_0.6),transparent_70%),radial-gradient(circle_at_50%_50%,transparent_64%,rgb(0_0_0_/_0.34)_100%)]" />
        </div>
      </div>
      {showHint ? (
        <span className="absolute bottom-2 left-2 rounded-full bg-zinc-950/85 px-2 py-1 text-[10px] font-medium text-white">
          {m.glassBubble}
        </span>
      ) : null}
    </div>
  )
}
