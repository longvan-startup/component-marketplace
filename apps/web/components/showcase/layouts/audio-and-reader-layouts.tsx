'use client'

/**
 * Tactile Audio Listening Room and Digital Comic Press / Transit Hall layouts
 * for Web Audio consoles, turntables, manga readers, and split-flap boards.
 */
import type { DemoTheme } from '../../../features/demo/demo-bridge'
import type { ComponentSceneConfig } from '../../../features/showcase/component-scenes'
import { ShowcaseSlot } from '../../../features/showcase/showcase-slot'
import type { SceneCopyEntry } from '../../../i18n/messages/showcase-scenes-a'

interface LayoutProps {
  config: ComponentSceneConfig
  copy: SceneCopyEntry
  theme: DemoTheme
}

export function AudioRoomLayout({ config, copy, theme }: LayoutProps) {
  const light = theme === 'light'
  const muted = light ? 'text-stone-600' : 'text-zinc-400'
  const hairline = light ? 'border-stone-200' : 'border-zinc-800/90'

  return (
    <div
      className={`min-h-full w-full transition-colors duration-200 ${
        light ? 'bg-[#f2f0ea] text-stone-950' : 'bg-[#0a0a0d] text-zinc-100'
      }`}
    >
      <header className={`border-b px-5 py-3.5 sm:px-8 ${hairline}`}>
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: config.accent }}
            />
            <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
          </div>
          <nav aria-label={config.brand} className="hidden items-center gap-5 text-xs sm:flex">
            {copy.nav.map((label, i) => (
              <span key={label} className={i === 0 ? 'font-semibold' : muted}>
                {label}
              </span>
            ))}
          </nav>
          <span className={`font-mono text-[11px] ${muted}`}>{config.mockDomain}</span>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-10">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className={`font-mono text-[10px] tracking-[0.18em] uppercase ${muted}`}>
              {copy.kicker}
            </p>
            <h1 className="mt-2 text-2xl font-semibold leading-tight tracking-[-0.03em] sm:text-3xl">
              {copy.title}
            </h1>
            <p className={`mt-2 text-sm leading-6 ${muted}`}>{copy.subtitle}</p>
          </div>
          <span
            className={`rounded-full px-4 py-2 text-xs font-semibold ${
              light ? 'bg-stone-900 text-white' : 'bg-zinc-100 text-zinc-950'
            }`}
          >
            {copy.ctaPrimary}
          </span>
        </div>

        <ShowcaseSlot slug={config.slug} theme={theme} />

        <div className={`mt-8 grid grid-cols-1 gap-4 border-t pt-5 sm:grid-cols-3 ${hairline}`}>
          {copy.highlights.map((item, idx) => (
            <div key={item} className="flex items-baseline gap-2.5">
              <span className={`font-mono text-[10px] ${muted}`}>CH 0{idx + 1}</span>
              <p className={`text-xs ${muted}`}>{item}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function ReaderTransitLayout({ config, copy, theme }: LayoutProps) {
  const light = theme === 'light'
  const isTransit = config.slug === 'split-flap'
  const muted = light ? 'text-zinc-600' : 'text-zinc-400'
  const hairline = light ? 'border-zinc-200' : 'border-zinc-800/90'

  return (
    <div
      className={`min-h-full w-full transition-colors duration-200 ${
        isTransit
          ? light
            ? 'bg-[#efefec] text-zinc-950'
            : 'bg-[#09090b] text-zinc-100'
          : light
            ? 'bg-[#f6f3eb] text-stone-950'
            : 'bg-[#0b0a0e] text-zinc-100'
      }`}
    >
      <header className={`border-b px-5 py-3.5 sm:px-8 ${hairline}`}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: config.accent }}
            />
            <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
            <span
              className={`hidden font-mono text-[10px] tracking-[0.14em] uppercase sm:inline ${muted}`}
            >
              {copy.kicker}
            </span>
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

      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div className="max-w-xl">
            <h1 className="text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">{copy.title}</h1>
            <p className={`mt-1.5 text-sm leading-6 ${muted}`}>{copy.subtitle}</p>
          </div>
          <span
            className={`rounded-lg px-4 py-2 text-xs font-semibold ${
              light ? 'bg-zinc-950 text-white' : 'bg-white text-zinc-950'
            }`}
          >
            {copy.ctaPrimary}
          </span>
        </div>

        <ShowcaseSlot slug={config.slug} theme={theme} />

        <div className={`mt-8 grid grid-cols-1 gap-4 border-t pt-5 sm:grid-cols-3 ${hairline}`}>
          {copy.highlights.map((item) => (
            <p key={item} className={`text-xs ${muted}`}>
              {item}
            </p>
          ))}
        </div>
      </div>
    </div>
  )
}
