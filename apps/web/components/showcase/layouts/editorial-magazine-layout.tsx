'use client'

/**
 * Editorial Magazine / Print Monograph layout for photography essays and
 * industrial optical spec sheets.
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

const SORA_LOOKBOOK_SLIDES = [
  {
    id: 'rose-canyon',
    title: 'Rose Canyon',
    caption: 'Sculpted sandstone walls at dusk',
    imageUrl: '/demo/image-accordion/rose-canyon.webp',
  },
  {
    id: 'violet-dunes',
    title: 'Violet Dunes',
    caption: 'Twilight wind ridges across open sand',
    imageUrl: '/demo/image-accordion/violet-dunes.webp',
  },
  {
    id: 'coastal-monolith',
    title: 'Coastal Monolith',
    caption: 'Raw concrete pavilion by the Atlantic',
    imageUrl: '/demo/mono-color-curtain/editorial-scene.jpg',
  },
] as const

const KINO_REEL_CARDS = [
  {
    id: 'monolith-01',
    title: 'Coastal Monolith',
    subtitle: 'REEL 01 · 35MM',
    imageUrl: '/demo/mono-color-curtain/editorial-scene.jpg',
    fallbackFrom: '#334155',
    fallbackTo: '#0f172a',
  },
  {
    id: 'violet-02',
    title: 'Violet Dunes',
    subtitle: 'REEL 02 · ANAMORPHIC',
    imageUrl: '/demo/image-accordion/violet-dunes.webp',
    fallbackFrom: '#6d28d9',
    fallbackTo: '#2e1065',
  },
  {
    id: 'rose-03',
    title: 'Rose Canyon',
    subtitle: 'REEL 03 · DUSK PRINT',
    imageUrl: '/demo/image-accordion/rose-canyon.webp',
    fallbackFrom: '#be123c',
    fallbackTo: '#4c0519',
  },
  {
    id: 'jade-04',
    title: 'Jade Valley',
    subtitle: 'REEL 04 · MORNING FOG',
    imageUrl: '/demo/image-accordion/jade-valley.webp',
    fallbackFrom: '#047857',
    fallbackTo: '#064e3b',
  },
  {
    id: 'blue-05',
    title: 'Blue Horizon',
    subtitle: 'REEL 05 · FIRST LIGHT',
    imageUrl: '/demo/image-accordion/blue-horizon.webp',
    fallbackFrom: '#0284c7',
    fallbackTo: '#0c4a6e',
  },
] as const

export function EditorialMagazineLayout({ config, copy, theme }: LayoutProps) {
  const light = theme === 'light'
  const muted = light ? 'text-slate-600' : 'text-zinc-400'
  const hairline = light ? 'border-slate-300/80' : 'border-zinc-800'
  const lightCanvas =
    config.slug === 'image-accordion'
      ? 'bg-[#eaedf2]'
      : config.slug === 'pixel-dissolve-reveal'
        ? 'bg-[#eef6f4]'
        : config.slug === 'pixel-slide-stream'
          ? 'bg-[#eef0f8]'
          : config.slug === 'vernier-ruler'
            ? 'bg-[#fafafa]'
            : 'bg-white'

  return (
    <div
      className={`min-h-screen w-full transition-colors duration-200 ${
        light ? `${lightCanvas} text-slate-950` : 'bg-[#0b0b0d] text-zinc-100'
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

        <div className="mx-auto mt-8 max-w-4xl">
          <ShowcaseSlot
            slug={config.slug}
            theme={theme}
            bare
            widgetProps={
              config.slug === 'mono-color-curtain'
                ? {
                    imageUrl: '/demo/image-accordion/rose-canyon.webp',
                    imageAlt: 'Red sandstone canyon at sunset',
                    initialPos: 38,
                  }
                : config.slug === 'pixel-dissolve-reveal'
                  ? { slides: SORA_LOOKBOOK_SLIDES, pixelSize: 20 }
                  : config.slug === 'pixel-slide-stream'
                    ? { cards: KINO_REEL_CARDS, pixelSize: 7, speed: 58 }
                    : config.slug === 'vernier-ruler'
                      ? { initialValue: 35 }
                      : undefined
            }
          />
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
