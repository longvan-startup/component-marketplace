'use client'

/**
 * Full-bleed Studio Hero and Editorial Magazine layouts for visual, 3D,
 * photography, and industrial-spec showcase pages.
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

export function FullBleedHeroLayout({ config, copy, theme }: LayoutProps) {
  const light = theme === 'light'
  const muted = light ? 'text-zinc-600' : 'text-zinc-400'
  const hairline = light ? 'border-zinc-200/90' : 'border-white/10'

  return (
    <div
      className={`min-h-full w-full transition-colors duration-200 ${
        light ? 'bg-[#f8f7f3] text-zinc-950' : 'bg-[#07070a] text-zinc-50'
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
            <ShowcaseSlot slug={config.slug} theme={theme} />
          </div>
        </div>

        <div className={`mt-12 grid grid-cols-1 gap-4 border-t pt-6 sm:grid-cols-3 ${hairline}`}>
          {copy.highlights.map((item, idx) => (
            <div key={item} className="flex items-baseline gap-3">
              <span className={`font-mono text-[11px] tabular-nums ${muted}`}>0{idx + 1}</span>
              <p className="text-xs font-medium sm:text-sm">{item}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function EditorialMagazineLayout({ config, copy, theme }: LayoutProps) {
  const light = theme === 'light'
  const muted = light ? 'text-stone-600' : 'text-zinc-400'
  const hairline = light ? 'border-stone-300/80' : 'border-zinc-800'

  return (
    <div
      className={`min-h-full w-full transition-colors duration-200 ${
        light ? 'bg-[#f4f1ea] text-stone-950' : 'bg-[#0b0b0d] text-zinc-100'
      }`}
    >
      <header className={`border-b ${hairline}`}>
        <div className="mx-auto grid max-w-5xl grid-cols-3 items-center px-5 py-4 sm:px-8">
          <span className={`font-mono text-[10px] tracking-[0.16em] uppercase ${muted}`}>
            {copy.kicker.split('·')[0]?.trim()}
          </span>
          <span className="text-center text-sm font-semibold tracking-[0.14em] uppercase">
            {config.brand}
          </span>
          <nav
            aria-label={config.brand}
            className="hidden items-center justify-end gap-5 text-xs sm:flex"
          >
            {copy.nav.map((label) => (
              <span key={label} className={muted}>
                {label}
              </span>
            ))}
          </nav>
        </div>
      </header>

      <article className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-2xl text-center">
          <p className={`font-mono text-[11px] tracking-[0.18em] uppercase ${muted}`}>
            {copy.kicker}
          </p>
          <h1 className="mt-3 text-3xl font-semibold leading-[1.12] tracking-[-0.03em] sm:text-4xl">
            {copy.title}
          </h1>
          <p className={`mt-3 text-sm leading-6 sm:text-base ${muted}`}>{copy.subtitle}</p>
        </div>

        <div className="mt-8">
          <ShowcaseSlot slug={config.slug} theme={theme} />
        </div>

        <div className={`mt-10 grid grid-cols-1 gap-4 border-t pt-6 sm:grid-cols-3 ${hairline}`}>
          {copy.highlights.map((note, idx) => (
            <div key={note} className="flex flex-col gap-1">
              <span className={`font-mono text-[10px] tracking-widest uppercase ${muted}`}>
                PLATE 0{idx + 1}
              </span>
              <p className="text-xs font-medium leading-5 sm:text-sm">{note}</p>
            </div>
          ))}
        </div>
      </article>
    </div>
  )
}
