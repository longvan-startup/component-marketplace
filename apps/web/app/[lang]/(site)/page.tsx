import { SandPortraits } from '@/components/home/cinema/sand-portraits'
import { ScrollManifesto } from '@/components/home/cinema/scroll-manifesto'
import { VideoLoopBand } from '@/components/home/cinema/video-loop-band'
import { HeroActions } from '@/components/home/hero/hero-actions'
import { HeroBackdrop } from '@/components/home/hero/hero-backdrop'
import { HeroText } from '@/components/home/hero/hero-text'
import { Words } from '@/components/home/hero/hero-words'
import { HomeCatalogRecovery } from '@/components/home/home-catalog-recovery'
import { CategoryCard } from '@/components/home/sections/category-card'
import { CategoryFan } from '@/components/home/sections/category-fan'
import { FeaturedCard } from '@/components/home/sections/featured-card'
import { FeaturedCarousel } from '@/components/home/sections/featured-carousel'
import { ProPromoBanner } from '@/components/home/sections/pro-promo-banner'
import { WhyGrid } from '@/components/home/sections/why-grid'
import { CATEGORIES_IN_ORDER } from '@/features/catalog/catalog-labels'
import { getCatalogSource, resolveApiMode } from '@/features/catalog/catalog-source'
import { getDemoManifest } from '@/features/demo/demo-source'
import { getMessages } from '@/i18n/server'

/* Home — Server Component. Layout follows the upgraded Home showcase: hero,
   VIP featured carousel, category fan, Pro ad banner, Why Luva UI, scroll-pinned
   manifesto, pure 3D studio video loop, and interactive sand portraits above
   the footer. Reads the catalog ONCE (instead of 4 fan-out requests). */
export const revalidate = 60

const CATEGORIES = CATEGORIES_IN_ORDER

/* The featured row slides, so it carries more than the four a grid would fit. */
const FEATURED_COUNT = 8
const HOME_CATALOG_PAGE_SIZE = 48

export default async function HomePage() {
  const m = await getMessages()
  const source = getCatalogSource()
  const sourceMode = resolveApiMode()
  const catalog = await source.list({ pageSize: HOME_CATALOG_PAGE_SIZE }).catch(() => ({
    items: [],
    page: 1,
    pageSize: HOME_CATALOG_PAGE_SIZE,
    total: 0,
    unavailable: true,
  }))
  const highlights = catalog.items.slice(0, FEATURED_COUNT)
  const categoryCounts = CATEGORIES.map(
    (category) => catalog.items.filter((item) => item.category === category).length,
  )
  const featuredHeading = (
    <h2 className="text-2xl font-semibold tracking-tight">{m.home.featuredTitle}</h2>
  )

  return (
    <div className="flex flex-col gap-24 pb-8">
      {/* The hero reaches up under the transparent navbar, so the bubbles are not
          cut by a hard edge below it: -mt-26 is the navbar (72px) plus the main
          padding (32px), and pt-50 gives that height back to the content. */}
      <section className="relative left-1/2 isolate -mt-26 flex w-screen -translate-x-1/2 flex-col items-center gap-6 overflow-hidden pb-24 pt-50 text-center">
        <HeroBackdrop />
        <HeroText>
          <h1 className="max-w-[800px] text-[clamp(1.5rem,7.2vw,2.25rem)] font-bold leading-[1.125] md:text-[56px] lg:text-[64px] lg:leading-[72px]">
            {/* Two lines in every language (see i18n/line-parity.ts). */}
            <span className="block whitespace-nowrap">
              <Words>{m.home.heroStart}</Words>{' '}
              <span className="text-primary">
                <Words>{m.home.heroHighlight}</Words>
              </span>{' '}
              <Words>{m.home.heroEnd}</Words>
            </span>{' '}
            <span className="block whitespace-nowrap">
              <Words>{m.home.heroSecond}</Words>
            </span>
          </h1>
          <p className="max-w-[19rem] text-balance text-base leading-6 text-muted-foreground sm:max-w-[640px]">
            <Words>{m.home.heroSubtitle}</Words>
          </p>
        </HeroText>
        <HeroActions />
      </section>

      {catalog.unavailable ? (
        <HomeCatalogRecovery sourceMode={sourceMode} />
      ) : (
        <>
          <section className="flex flex-col gap-8">
            <FeaturedCarousel heading={featuredHeading}>
              {highlights.map((item) => (
                <FeaturedCard
                  key={item.id}
                  item={item}
                  demo={getDemoManifest(item.slug)}
                  sourceMode={sourceMode}
                />
              ))}
            </FeaturedCarousel>
          </section>

          <section className="flex flex-col gap-8">
            <h2 className="text-2xl font-semibold tracking-tight">{m.home.categoriesTitle}</h2>
            <CategoryFan label={m.home.categoriesLabel}>
              {CATEGORIES.map((category, index) => (
                <CategoryCard
                  key={category}
                  category={category}
                  index={index}
                  name={m.catalog.categories[category]}
                  count={m.home.componentCount(categoryCounts[index] ?? 0)}
                />
              ))}
            </CategoryFan>
          </section>
        </>
      )}

      <ProPromoBanner />

      <section className="flex flex-col gap-10">
        <h2 className="text-2xl font-semibold tracking-tight">{m.home.whyTitle}</h2>
        <WhyGrid items={m.home.why} />
      </section>

      <div className="flex flex-col">
        <ScrollManifesto />
        <VideoLoopBand />
      </div>

      <SandPortraits />
    </div>
  )
}
