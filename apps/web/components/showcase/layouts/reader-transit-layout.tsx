'use client'

/**
 * Authentic multi-panel layouts for Sora Press Comic Reader (chapter rail +
 * sepia paper spread), Sora Press Digital Library (sidebar + filter bar + 3D
 * shelf), and Solari Air Terminal 2 Departures Screen (board + flight table).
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

export function ReaderTransitLayout({ config, copy, theme }: LayoutProps) {
  const light = theme === 'light'
  const showcaseMsg = useMessages().showcase
  const chrome = showcaseMsg.chrome
  const custom = showcaseMsg.custom
  const muted = light ? 'text-zinc-600' : 'text-zinc-400'
  const hairline = light ? 'border-zinc-200' : 'border-zinc-800/90'
  const surface = light ? 'bg-white border-zinc-200' : 'bg-[#111218] border-zinc-800/90'

  if (config.slug === 'manga-spread-reader') {
    const c = chrome.soraReader
    return (
      <div
        className={`flex min-h-screen w-full flex-col transition-colors duration-200 ${
          light ? 'bg-[#eef1f6] text-slate-950' : 'bg-[#090a12] text-zinc-100'
        }`}
      >
        <header
          className={`border-b px-5 py-3 sm:px-7 ${hairline} ${
            light ? 'bg-white' : 'bg-[#0e101a]'
          }`}
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: config.accent }}
              />
              <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
              <span className={`text-xs ${muted}`}>/</span>
              <span className="text-xs font-medium">{c.series}</span>
              <span className={`hidden font-mono text-[11px] sm:inline ${muted}`}>{c.volume}</span>
            </div>
            <nav aria-label={config.brand} className="flex items-center gap-4 text-xs">
              {copy.nav.map((label, i) => (
                <span key={label} className={i === 0 ? 'font-semibold' : muted}>
                  {label}
                </span>
              ))}
            </nav>
          </div>
        </header>

        <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside
            className={`hidden border-r p-4 lg:block ${hairline} ${
              light ? 'bg-[#f7f9fc]' : 'bg-[#0c0e18]'
            }`}
          >
            <p className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}>
              {c.chaptersHeading}
            </p>
            <ul className="mt-3 space-y-1.5">
              {c.chapters.map((ch) => (
                <li
                  key={ch.num}
                  className={`rounded-lg px-3 py-2 text-xs ${
                    ch.active
                      ? light
                        ? 'bg-stone-900 font-semibold text-white'
                        : 'bg-violet-600/25 font-semibold text-violet-200'
                      : muted
                  }`}
                >
                  <span className="font-mono text-[10.5px] opacity-80">{ch.num}</span>
                  <p className="truncate">{ch.title}</p>
                </li>
              ))}
            </ul>
          </aside>

          <div className="flex items-center justify-center p-4 sm:p-7">
            <ShowcaseSlot
              slug="manga-spread-reader"
              theme={theme}
              bare
              widgetProps={{ pages: custom.soraPages, paperTone: light ? 'sepia' : 'dark' }}
            />
          </div>
        </div>
      </div>
    )
  }

  if (config.slug === 'split-flap') {
    const c = chrome.solari
    return (
      <div
        className={`flex min-h-screen w-full flex-col transition-colors duration-200 ${
          light ? 'bg-[#e5ecf3] text-slate-950' : 'bg-[#070a10] text-slate-100'
        }`}
      >
        <header
          className={`border-b px-5 py-3.5 sm:px-8 ${
            light
              ? 'border-slate-800 bg-[#0f172a] text-white'
              : 'border-slate-800 bg-[#0c111b] text-slate-100'
          }`}
        >
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: config.accent }}
              />
              <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
              <span className="font-mono text-[11px] text-slate-400 uppercase">{copy.kicker}</span>
            </div>
            <span className="font-mono text-[11px] text-amber-400">{c.gateMeta}</span>
          </div>
        </header>

        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-6 px-5 py-7 sm:px-8">
          <ShowcaseSlot slug="split-flap" theme={theme} bare />

          <div className={`overflow-hidden rounded-2xl border ${surface}`}>
            <div
              className={`grid grid-cols-5 border-b px-4 py-2.5 font-mono text-[10px] tracking-[0.12em] uppercase ${hairline} ${muted}`}
            >
              {c.cols.map((col) => (
                <span key={col}>{col}</span>
              ))}
            </div>
            <div
              className={`divide-y font-mono text-xs ${light ? 'divide-zinc-200' : 'divide-zinc-800/90'}`}
            >
              {c.flights.map((f, idx) => (
                <div key={f.code} className="grid grid-cols-5 items-center px-4 py-3">
                  <span className="font-semibold">{f.code}</span>
                  <span>{f.dest}</span>
                  <span className="tabular-nums">{f.time}</span>
                  <span className={muted}>{f.gate}</span>
                  <span className={idx === 0 ? 'font-semibold text-amber-500' : 'text-emerald-500'}>
                    {f.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const c = chrome.soraShelf
  return (
    <div
      className={`min-h-screen w-full transition-colors duration-200 ${
        light ? 'bg-[#f1effa] text-slate-950' : 'bg-[#0a0a14] text-zinc-100'
      }`}
    >
      <div className="mx-auto grid min-h-screen max-w-6xl grid-cols-1 lg:grid-cols-[200px_minmax(0,1fr)]">
        <aside
          className={`border-b p-5 lg:border-b-0 lg:border-r ${
            light ? 'border-indigo-200/70 bg-white' : 'border-indigo-950 bg-[#0e0f1c]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: config.accent }}
            />
            <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
          </div>
          <nav aria-label={config.brand} className="mt-5 flex flex-row gap-1.5 lg:flex-col">
            {c.sidebar.map((label, idx) => (
              <span
                key={label}
                className={`rounded-lg px-3 py-2 text-xs font-medium ${
                  idx === 1
                    ? light
                      ? 'bg-indigo-600 text-white'
                      : 'bg-indigo-600 text-white'
                    : muted
                }`}
              >
                {label}
              </span>
            ))}
          </nav>
          <div className={`mt-6 hidden border-t pt-4 lg:block ${hairline}`}>
            <p className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}>
              {c.genresHeading}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {c.genres.map((g) => (
                <span
                  key={g}
                  className={`rounded-md border px-2 py-1 text-[11px] ${hairline} ${muted}`}
                >
                  {g}
                </span>
              ))}
            </div>
          </div>
        </aside>

        <div className="min-w-0 p-5 sm:p-7">
          <div
            className={`mb-5 flex flex-wrap items-center justify-between gap-3 border-b pb-3.5 ${hairline}`}
          >
            <h1 className="text-lg font-semibold tracking-tight">{copy.title}</h1>
            <div className="flex items-center gap-1.5">
              {c.filters.map((f, idx) => (
                <span
                  key={f}
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    idx === 0
                      ? light
                        ? 'bg-stone-900 text-white'
                        : 'bg-zinc-100 text-zinc-950'
                      : muted
                  }`}
                >
                  {f}
                </span>
              ))}
            </div>
          </div>
          <ShowcaseSlot
            slug="manga-volume-shelf"
            theme={theme}
            bare
            widgetProps={{ volumes: custom.soraVolumes }}
          />
        </div>
      </div>
    </div>
  )
}
