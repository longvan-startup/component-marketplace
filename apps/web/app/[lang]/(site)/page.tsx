import type { CatalogCategory } from '@marketplace/shared'
import Link from 'next/link'
import { ComponentCard } from '@/components/catalog/component-card'
import { HeroBackdrop } from '@/components/home/hero/hero-backdrop'
import { HeroText } from '@/components/home/hero/hero-text'
import { Words } from '@/components/home/hero/hero-words'
import { CategoryFan } from '@/components/home/sections/category-fan'
import { FeaturedCarousel } from '@/components/home/sections/featured-carousel'
import { WhyGrid } from '@/components/home/sections/why-grid'
import { buttonClasses } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CATEGORIES_IN_ORDER } from '@/features/catalog/catalog-labels'
import { getCatalogSource } from '@/features/catalog/catalog-source'
import { getDemoManifest } from '@/features/demo/demo-source'
import { getMessages } from '@/i18n/server'

/* Home — Server Component. Layout follows the Figma Home frame (13:18): hero,
   featured components, category links and "Why Luva UI". Every list reads the
   catalog data layer; the copy about categories and featured items only claims
   what the catalog really does. */
/* Static page regenerated in the background every 60 seconds, so visits are
   served from the CDN. A catalog outage is cached only until the next
   regeneration after the API recovers (at most about a minute). */
export const revalidate = 60

const CATEGORIES = CATEGORIES_IN_ORDER

/* The featured row slides, so it carries more than the four a grid would fit. */
const FEATURED_COUNT = 8

export default async function HomePage() {
  const m = await getMessages()
  const source = getCatalogSource()
  /* Any failure (not just 503 or a network error) becomes an unavailable
     result, so a bad API response never fails the build or the render. */
  const list = (query: { category?: CatalogCategory; pageSize: number }) =>
    source.list(query).catch(() => ({
      items: [],
      page: 1,
      pageSize: query.pageSize,
      total: 0,
      unavailable: true,
    }))
  const [featured, ...counts] = await Promise.all([
    list({ pageSize: FEATURED_COUNT }),
    ...CATEGORIES.map((category) => list({ category, pageSize: 1 })),
  ])
  const highlights = featured.items.slice(0, FEATURED_COUNT)
  const featuredHeading = (
    <div className="flex flex-col gap-2">
      <h2 className="text-2xl font-semibold tracking-tight">{m.home.featuredTitle}</h2>
      <p className="text-sm text-muted-foreground">{m.home.featuredSubtitle}</p>
    </div>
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
          <p className="max-w-[640px] text-base leading-6 text-muted-foreground">
            <Words>{m.home.heroSubtitle}</Words>
          </p>
        </HeroText>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/components"
            className={buttonClasses({ size: 'lg', className: 'h-12 px-6 text-base' })}
          >
            {m.home.explore}
          </Link>
          <span
            aria-disabled="true"
            className={buttonClasses({
              variant: 'secondary',
              size: 'lg',
              className: 'h-12 cursor-default px-6 text-base',
            })}
          >
            {m.home.joinCommunity}
          </span>
        </div>
      </section>

      <section className="flex flex-col gap-8">
        {featured.unavailable ? (
          <>
            {featuredHeading}
            <p className="rounded-card border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
              {m.catalog.unavailable}
            </p>
          </>
        ) : (
          <FeaturedCarousel heading={featuredHeading}>
            {highlights.map((item) => (
              <ComponentCard key={item.id} item={item} demo={getDemoManifest(item.slug)} />
            ))}
          </FeaturedCarousel>
        )}
      </section>

      <section className="flex flex-col gap-8">
        <h2 className="text-2xl font-semibold tracking-tight">{m.home.categoriesTitle}</h2>
        <CategoryFan label={m.home.categoriesLabel}>
          {CATEGORIES.map((category, index) => (
            <Link
              key={category}
              href={`/components?category=${category}`}
              className="block h-full rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {/* the text sits on the right: in the fan, the card before covers the left edge */}
              <Card className="flex h-full min-h-48 flex-col items-end justify-between p-6 text-right shadow-lg transition-colors hover:border-primary/40">
                <span className="font-mono text-xs text-muted-foreground">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="flex flex-col gap-2">
                  <span className="text-xl font-semibold tracking-tight">
                    {m.catalog.categories[category]}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {counts[index]?.unavailable
                      ? m.home.updating
                      : m.home.componentCount(counts[index]?.total ?? 0)}
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </CategoryFan>
      </section>

      <section className="flex flex-col gap-10">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-semibold tracking-tight">{m.home.whyTitle}</h2>
          <p className="text-sm text-muted-foreground">{m.home.whySubtitle}</p>
        </div>
        <WhyGrid items={m.home.why} />
      </section>
    </div>
  )
}
