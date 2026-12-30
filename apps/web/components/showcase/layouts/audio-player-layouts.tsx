'use client'

/**
 * Full-app audio showcase screens: Onda FM Music Player (customized sunset FFT
 * palette + Onda FM tracks + playlists + Up Next queue), Klang Mastering DAW
 * Console (vocal EQ curve + 4-stage signal chain), and Forma OS Sound Settings.
 */
import type { DemoTheme } from '../../../features/demo/demo-bridge'
import type { ComponentSceneConfig } from '../../../features/showcase/component-scenes'
import { ShowcaseSlot } from '../../../features/showcase/showcase-slot'
import { useMessages } from '../../../i18n/client'
import type { SceneCopyEntry } from '../../../i18n/messages/showcase-scenes-a'

interface LayoutProps {
  config: ComponentSceneConfig
  copy: SceneCopyEntry
  theme: DemoTheme
}

const ONDA_FM_TRACKS = [
  {
    id: 'onda-01',
    title: 'Midnight Analog Tape',
    artist: 'Sora Takahashi',
    bpm: 98,
    durationSec: 112,
    notes: [220, 261.63, 329.63, 392, 293.66, 349.23, 440, 329.63],
  },
  {
    id: 'onda-02',
    title: 'Rain on Shinjuku Glass',
    artist: 'Kuro Tape',
    bpm: 114,
    durationSec: 134,
    notes: [196, 246.94, 293.66, 392, 329.63, 293.66, 246.94, 220],
  },
  {
    id: 'onda-03',
    title: 'Velvet Rhodes Loop',
    artist: 'Nadia V.',
    bpm: 86,
    durationSec: 108,
    notes: [174.61, 220, 261.63, 329.63, 293.66, 261.63, 220, 196],
  },
] as const

export function OndaMusicAppLayout({ config, copy, theme }: LayoutProps) {
  const light = theme === 'light'
  const c = useMessages().showcase.chrome.onda
  const muted = light ? 'text-stone-600' : 'text-zinc-400'
  const hairline = light ? 'border-orange-200/75' : 'border-zinc-800/90'
  const surface = light ? 'bg-white border-orange-200/75' : 'bg-[#161211] border-zinc-800/90'

  return (
    <div
      className={`min-h-screen w-full transition-colors duration-200 ${
        light ? 'bg-[#fff6f0] text-stone-950' : 'bg-[#0e0b0a] text-zinc-100'
      }`}
    >
      <div className="mx-auto grid min-h-screen max-w-6xl grid-cols-1 lg:grid-cols-[200px_minmax(0,1fr)]">
        <aside
          className={`border-b p-5 lg:border-b-0 lg:border-r ${hairline} ${
            light ? 'bg-[#fdeee4]' : 'bg-[#14100e]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-orange-600" />
            <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
          </div>
          <nav aria-label={config.brand} className="mt-5 flex flex-row gap-1.5 lg:flex-col">
            {copy.nav.map((label, i) => (
              <span
                key={label}
                className={`rounded-lg px-3 py-2 text-xs font-medium ${
                  i === 0
                    ? light
                      ? 'bg-orange-600 text-white'
                      : 'bg-orange-600 text-white'
                    : muted
                }`}
              >
                {label}
              </span>
            ))}
          </nav>
          <div className={`mt-6 hidden border-t pt-4 lg:block ${hairline}`}>
            <p className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}>
              {c.playlistsHeading}
            </p>
            <ul className="mt-2.5 space-y-2 text-xs">
              {c.playlists.map((item, i) => (
                <li key={item} className={i === 0 ? 'font-medium' : muted}>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="grid min-w-0 grid-cols-1 gap-5 p-5 sm:p-6 lg:grid-cols-12">
          <div
            className={`flex flex-col gap-5 rounded-2xl border p-5 sm:p-6 lg:col-span-8 ${surface}`}
          >
            <div className="flex flex-wrap items-center gap-4">
              <div
                aria-hidden="true"
                className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-linear-to-br from-amber-500 via-orange-600 to-rose-700 shadow-md"
              >
                <span className="size-8 rounded-full border-4 border-black/35 bg-black/20" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-orange-500 uppercase">
                  {c.liveTag}
                </p>
                <h1 className="mt-1 truncate text-lg font-semibold tracking-tight sm:text-xl">
                  {copy.title}
                </h1>
                <p className={`mt-0.5 text-xs ${muted}`}>{c.hostLine}</p>
              </div>
            </div>
            <ShowcaseSlot
              slug="spectrum-audio-player"
              theme={theme}
              bare
              widgetProps={{ palette: 'sunset', barCount: 28, tracks: ONDA_FM_TRACKS }}
            />
          </div>

          <aside
            className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 lg:col-span-4 ${surface}`}
          >
            <div>
              <p className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}>
                {c.queueHeading}
              </p>
              <ul className={`mt-3 divide-y ${light ? 'divide-stone-200' : 'divide-zinc-800/90'}`}>
                {c.queue.map((row, idx) => (
                  <li
                    key={row.idx}
                    className="flex items-center justify-between gap-2 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className={`truncate ${idx === 0 ? 'font-semibold' : ''}`}>
                        <span className={`mr-2 font-mono text-[10px] ${muted}`}>{row.idx}</span>
                        {row.title}
                      </p>
                      <p className={`truncate pl-6 text-[11px] ${muted}`}>{row.artist}</p>
                    </div>
                    <span className={`shrink-0 font-mono text-[10.5px] tabular-nums ${muted}`}>
                      {row.dur}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className={`border-t pt-3 font-mono text-[10.5px] ${hairline} ${muted}`}>
              {c.formatMeta}
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

export function KlangMasteringLayout({ config, theme }: LayoutProps) {
  const light = theme === 'light'
  const c = useMessages().showcase.chrome.klang
  const muted = light ? 'text-slate-600' : 'text-slate-400'
  const hairline = light ? 'border-slate-300/80' : 'border-slate-800/90'
  const surface = light ? 'bg-white border-slate-300/80' : 'bg-[#111724] border-slate-800/90'

  return (
    <div
      className={`flex min-h-screen w-full flex-col transition-colors duration-200 ${
        light ? 'bg-[#e8eef5] text-slate-950' : 'bg-[#0a0e17] text-slate-100'
      }`}
    >
      <header
        className={`border-b px-5 py-3 sm:px-7 ${hairline} ${light ? 'bg-[#f4f7fb]' : 'bg-[#0e1421]'}`}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: config.accent }}
            />
            <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
            <span className={`font-mono text-[11px] ${muted}`}>{c.project}</span>
          </div>
          <span className={`font-mono text-[11px] ${muted}`}>{c.transport}</span>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-5 p-5 sm:p-6 lg:grid-cols-12">
        <aside
          className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 lg:col-span-3 ${surface}`}
        >
          <div>
            <p className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}>
              {c.chainHeading}
            </p>
            <ul className="mt-3 space-y-2">
              {c.chain.map((mod) => (
                <li
                  key={mod.slot}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs ${
                    mod.active
                      ? light
                        ? 'border-amber-500/50 bg-amber-500/10 font-semibold'
                        : 'border-amber-400/50 bg-amber-500/12 font-semibold'
                      : hairline
                  }`}
                >
                  <span className="truncate">
                    <span className={`mr-1.5 font-mono text-[10px] ${muted}`}>{mod.slot}</span>
                    {mod.name}
                  </span>
                  <span className={`font-mono text-[10px] ${muted}`}>{mod.status}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className={`border-t pt-3 font-mono text-[10.5px] ${hairline} ${muted}`}>
            {c.targetLabel}
          </p>
        </aside>

        <div className={`rounded-2xl border p-5 sm:p-6 lg:col-span-9 ${surface}`}>
          <ShowcaseSlot
            slug="studio-eq-mixer"
            theme={theme}
            bare
            widgetProps={{ defaultPreset: 'vocal' }}
          />
        </div>
      </div>
    </div>
  )
}
