'use client'

/**
 * Full-bleed Studio Hero layout. Shader/background components fill the entire
 * hero canvas edge-to-edge behind floating navbar and display typography.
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

const FULL_CANVAS_BACKDROPS = new Set([
  'fluid-ink-ribbon',
  'still-pond-ripple',
  'pixel-ripple-grid',
])

export function FullBleedHeroLayout({ config, copy, theme }: LayoutProps) {
  const light = theme === 'light'
  const isBackdrop = FULL_CANVAS_BACKDROPS.has(config.slug)

  if (isBackdrop) {
    return (
      <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#04050c] text-white">
        <div className="absolute inset-0">
          <ShowcaseSlot
            slug={config.slug}
            theme="dark"
            bare
            className="h-full w-full"
            widgetProps={
              config.slug === 'fluid-ink-ribbon'
                ? { defaultPalette: 'teal' }
                : config.slug === 'pixel-ripple-grid'
                  ? { defaultPalette: 'sunset', cellSize: 24, hideControls: true }
                  : { defaultRain: true, hideControls: true }
            }
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-r from-black/75 via-black/35 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-black/70 to-transparent"
        />

        <header className="pointer-events-none relative z-10">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5 sm:px-10">
            <div className="pointer-events-auto flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: config.accent }}
              />
              <span className="text-sm font-semibold tracking-tight text-white">
                {config.brand}
              </span>
            </div>
            <nav
              aria-label={config.brand}
              className="pointer-events-auto hidden items-center gap-7 text-xs text-white/75 sm:flex"
            >
              {copy.nav.map((label, i) => (
                <span key={label} className={i === 0 ? 'font-medium text-white' : ''}>
                  {label}
                </span>
              ))}
            </nav>
            <span className="pointer-events-auto rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-zinc-950">
              {copy.ctaPrimary}
            </span>
          </div>
        </header>

        <div className="pointer-events-none relative z-10 mx-auto w-full max-w-6xl px-6 py-12 sm:px-10 sm:py-16">
          <div className="flex max-w-xl flex-col gap-5">
            <p className="font-mono text-[11px] font-medium tracking-[0.18em] text-white/70 uppercase">
              {copy.kicker}
            </p>
            <h1 className="text-4xl font-semibold leading-[1.05] tracking-[-0.04em] text-white sm:text-6xl">
              {copy.title}
            </h1>
            <p className="max-w-md text-sm leading-6 text-white/80 sm:text-base">{copy.subtitle}</p>
            <div className="pointer-events-auto flex flex-wrap items-center gap-3 pt-2">
              <span className="inline-flex min-h-10 items-center rounded-full bg-white px-5 text-xs font-semibold text-zinc-950">
                {copy.ctaPrimary}
              </span>
              <span className="inline-flex min-h-10 items-center rounded-full border border-white/25 bg-black/30 px-5 text-xs font-medium text-white backdrop-blur-xs">
                {copy.ctaSecondary}
              </span>
            </div>
          </div>
        </div>

        <footer className="pointer-events-none relative z-10 border-t border-white/15">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-6 py-5 sm:grid-cols-3 sm:px-10">
            {copy.highlights.map((item, idx) => (
              <div key={item} className="flex items-baseline gap-3">
                <span className="font-mono text-[11px] tabular-nums text-white/55">0{idx + 1}</span>
                <p className="text-xs font-medium text-white/85 sm:text-sm">{item}</p>
              </div>
            ))}
          </div>
        </footer>
      </div>
    )
  }

  const muted = light ? 'text-slate-600' : 'text-zinc-400'
  const hairline = light ? 'border-slate-200/90' : 'border-white/10'
  const heroLightBg: Record<string, string> = {
    'sand-earth-globe': 'bg-[#eef6fc]',
    'glyph-morph-cube': 'bg-[#f1f0fc]',
    'glass-bubble': 'bg-white',
    'stone-skip': 'bg-[#edf7f2]',
  }
  const lightCanvas = heroLightBg[config.slug] ?? 'bg-white'

  if (config.slug === 'glyph-morph-cube') {
    return (
      <div
        className={`flex min-h-screen w-full flex-col justify-between overflow-hidden transition-colors duration-200 ${
          light ? 'bg-[#f1f0fc] text-slate-950' : 'bg-[#080912] text-zinc-50'
        }`}
      >
        <header className={`border-b ${hairline}`}>
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: config.accent }}
              />
              <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
            </div>
            <nav aria-label={config.brand} className="hidden items-center gap-6 text-xs sm:flex">
              {copy.nav.map((label, i) => (
                <span key={label} className={i === 0 ? 'font-medium' : muted}>
                  {label}
                </span>
              ))}
            </nav>
            <span
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
                light ? 'bg-slate-950 text-white' : 'bg-white text-zinc-950'
              }`}
            >
              {copy.ctaPrimary}
            </span>
          </div>
        </header>

        <div className="mx-auto w-full max-w-4xl px-5 pt-10 text-center sm:px-8 sm:pt-14">
          <p className={`font-mono text-[11px] font-medium tracking-[0.18em] uppercase ${muted}`}>
            {copy.kicker}
          </p>
          <h1 className="mt-3 text-3xl font-semibold leading-[1.08] tracking-[-0.035em] sm:text-5xl">
            {copy.title}
          </h1>
          <p className={`mx-auto mt-3 max-w-xl text-sm leading-6 sm:text-[15px] ${muted}`}>
            {copy.subtitle}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <span
              className={`inline-flex min-h-10 items-center rounded-full px-5 text-xs font-semibold ${
                light ? 'bg-slate-950 text-white' : 'bg-white text-zinc-950'
              }`}
            >
              {copy.ctaPrimary}
            </span>
            <span
              className={`inline-flex min-h-10 items-center rounded-full border px-5 text-xs font-medium ${hairline} ${muted}`}
            >
              {copy.ctaSecondary}
            </span>
          </div>
        </div>

        <div className="w-full pt-4">
          <ShowcaseSlot
            slug="glyph-morph-cube"
            theme={theme}
            bare
            widgetProps={{ shape: 'mountain', density: 12, morphRadius: 112 }}
          />
        </div>
      </div>
    )
  }

  return (
    <div
      className={`min-h-screen w-full transition-colors duration-200 ${
        light ? `${lightCanvas} text-slate-950` : 'bg-[#07070a] text-zinc-50'
      }`}
    >
      <header className={`border-b ${hairline}`}>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: config.accent }}
            />
            <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
          </div>
          <nav aria-label={config.brand} className="hidden items-center gap-6 text-xs sm:flex">
            {copy.nav.map((label, i) => (
              <span key={label} className={i === 0 ? 'font-medium' : muted}>
                {label}
              </span>
            ))}
          </nav>
          <span
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
              light ? 'bg-zinc-950 text-white' : 'bg-white text-zinc-950'
            }`}
          >
            {copy.ctaPrimary}
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-5 lg:col-span-5">
            <p className={`font-mono text-[11px] font-medium tracking-[0.18em] uppercase ${muted}`}>
              {copy.kicker}
            </p>
            <h1 className="text-3xl font-semibold leading-[1.08] tracking-[-0.035em] sm:text-5xl">
              {copy.title}
            </h1>
            <p className={`max-w-md text-sm leading-6 sm:text-[15px] ${muted}`}>{copy.subtitle}</p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span
                className={`inline-flex min-h-10 items-center rounded-full px-5 text-xs font-semibold ${
                  light ? 'bg-zinc-950 text-white' : 'bg-white text-zinc-950'
                }`}
              >
                {copy.ctaPrimary}
              </span>
              <span
                className={`inline-flex min-h-10 items-center rounded-full border px-5 text-xs font-medium ${hairline} ${muted}`}
              >
                {copy.ctaSecondary}
              </span>
            </div>
          </div>
          <div className="min-w-0 lg:col-span-7">
            <ShowcaseSlot
              slug={config.slug}
              theme={theme}
              bare
              widgetProps={
                config.slug === 'sand-earth-globe'
                  ? {
                      palette: 'gold',
                      grainSize: 19,
                      hideControls: true,
                      markers: [
                        { lat: 10.8, lon: 106.7, label: 'Saigon · 4ms' },
                        { lat: 1.35, lon: 103.82, label: 'Singapore · 8ms' },
                        { lat: 35.68, lon: 139.69, label: 'Tokyo · 11ms' },
                        { lat: 50.11, lon: 8.68, label: 'Frankfurt · 29ms' },
                        { lat: 40.71, lon: -74.0, label: 'New York · 24ms' },
                        { lat: -33.87, lon: 151.21, label: 'Sydney · 19ms' },
                      ],
                    }
                  : undefined
              }
            />
          </div>
        </div>
      </div>
    </div>
  )
}
