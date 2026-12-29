'use client'

/**
 * Renders a tailored real-world product page around any Luva component slug
 * using 4 crisp layout archetypes (hero-split, app-workspace, focused-panel,
 * media-stage) with authentic Light/Dark surfaces and interactive navigation.
 */
import type { DemoTheme } from '../../features/demo/demo-bridge'
import { getComponentScene } from '../../features/showcase/component-scenes'
import { ShowcaseSlot } from '../../features/showcase/showcase-slot'
import { useMessages } from '../../i18n/client'

export function ComponentSceneRenderer({
  slug,
  componentName,
  theme,
}: {
  slug: string
  componentName?: string
  theme: DemoTheme
}) {
  const m = useMessages().showcase
  const config = getComponentScene(slug)
  const copy = m.scenes[slug] ?? m.fallbackScene(componentName ?? slug)
  const isLight = theme === 'light'

  const surfaceBg = isLight ? 'bg-[#f5f4ef] text-zinc-900' : 'bg-[#09090d] text-zinc-100'
  const headerBg = isLight
    ? 'border-zinc-200/90 bg-white/95 text-zinc-900'
    : 'border-zinc-800/80 bg-zinc-950/90 text-zinc-100'
  const mutedText = isLight ? 'text-zinc-600' : 'text-zinc-400'
  const cardBg = isLight ? 'border-zinc-200 bg-white' : 'border-zinc-800/90 bg-zinc-950/85'

  return (
    <div className={`min-h-full w-full transition-colors duration-200 ${surfaceBg}`}>
      <header className={`border-b px-4 py-3.5 sm:px-6 ${headerBg}`}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className={`inline-block h-2.5 w-2.5 rounded-sm ${
                isLight ? 'bg-violet-600' : 'bg-violet-400'
              }`}
            />
            <span className="text-sm font-semibold tracking-tight">{config.brand}</span>
          </div>
          <nav aria-label={config.brand} className="flex flex-wrap items-center gap-4 text-xs">
            {copy.nav.map((label, idx) => (
              <span
                key={label}
                className={
                  idx === 0
                    ? isLight
                      ? 'font-semibold text-zinc-900'
                      : 'font-semibold text-zinc-100'
                    : mutedText
                }
              >
                {label}
              </span>
            ))}
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-6xl p-4 sm:p-6">
        {config.layout === 'hero-split' ? (
          <section
            className={`grid grid-cols-1 items-center gap-6 rounded-3xl border p-5 sm:p-7 lg:grid-cols-12 ${cardBg}`}
          >
            <div className="flex min-w-0 flex-col gap-3.5 lg:col-span-5">
              <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
                {copy.title}
              </h1>
              <p className={`text-sm leading-6 ${mutedText}`}>{copy.subtitle}</p>
              <p
                className={`rounded-xl border px-3.5 py-2.5 text-xs leading-5 ${
                  isLight
                    ? 'border-zinc-200 bg-zinc-50 text-zinc-700'
                    : 'border-zinc-800 bg-zinc-900/70 text-zinc-300'
                }`}
              >
                {copy.note}
              </p>
            </div>
            <ShowcaseSlot slug={slug} theme={theme} focused className="lg:col-span-7" />
          </section>
        ) : config.layout === 'app-workspace' ? (
          <section className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{copy.title}</h1>
              <p className={`text-sm ${mutedText}`}>{copy.subtitle}</p>
            </div>
            {config.companionSlug ? (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <ShowcaseSlot slug={slug} theme={theme} focused className="lg:col-span-7" />
                <ShowcaseSlot
                  slug={config.companionSlug}
                  theme={theme}
                  heading={m.companionBadge}
                  className="lg:col-span-5"
                />
              </div>
            ) : (
              <ShowcaseSlot slug={slug} theme={theme} focused />
            )}
            <p className={`text-xs ${mutedText}`}>{copy.note}</p>
          </section>
        ) : config.layout === 'focused-panel' ? (
          <section className="mx-auto flex max-w-3xl flex-col gap-5">
            <div className="flex flex-col gap-1.5 text-center">
              <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{copy.title}</h1>
              <p className={`text-sm leading-6 ${mutedText}`}>{copy.subtitle}</p>
            </div>
            <ShowcaseSlot slug={slug} theme={theme} focused />
            <p className={`text-center text-xs ${mutedText}`}>{copy.note}</p>
          </section>
        ) : (
          <section className="flex flex-col gap-5">
            <div className={`rounded-3xl border p-5 sm:p-6 ${cardBg}`}>
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-0">
                  <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{copy.title}</h1>
                  <p className={`mt-1 text-sm ${mutedText}`}>{copy.subtitle}</p>
                </div>
                <span className={`font-mono text-xs ${mutedText}`}>{config.mockDomain}</span>
              </div>
              <ShowcaseSlot slug={slug} theme={theme} focused />
              <p className={`mt-3 text-xs ${mutedText}`}>{copy.note}</p>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
