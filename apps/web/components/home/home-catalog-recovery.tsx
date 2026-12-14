'use client'

/**
 * Client-side self-healing fallback for the Home featured + categories bands.
 * Only mounted when SSR/ISR encountered a transient backend outage, so normal
 * visits stay 100% server-rendered while cold-start hiccups recover seamlessly.
 */
import { CATEGORIES_IN_ORDER } from '../../features/catalog/catalog-labels'
import type { ApiMode } from '../../features/catalog/catalog-source'
import { useCatalogRecovery } from '../../features/catalog/use-catalog-recovery'
import { getDemoManifest } from '../../features/demo/demo-source'
import { useMessages } from '../../i18n/client'
import { CatalogNotice } from '../catalog/gallery/catalog-header'
import { CategoryCard } from './sections/category-card'
import { CategoryFan } from './sections/category-fan'
import { FeaturedCard } from './sections/featured-card'
import { FeaturedCarousel } from './sections/featured-carousel'

const FEATURED_COUNT = 8

export function HomeCatalogRecovery({ sourceMode }: { sourceMode: ApiMode }) {
  const m = useMessages()
  const { items, unavailable, recovering, retry } = useCatalogRecovery({
    initialItems: [],
    initialUnavailable: true,
    sourceMode,
  })
  const highlights = items.slice(0, FEATURED_COUNT)
  const featuredHeading = (
    <h2 className="text-2xl font-semibold tracking-tight">{m.home.featuredTitle}</h2>
  )

  return (
    <>
      <section className="flex flex-col gap-8">
        {recovering ? (
          <>
            {featuredHeading}
            <p
              role="status"
              className="rounded-card border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground"
            >
              {m.common.loading}
            </p>
          </>
        ) : unavailable ? (
          <>
            {featuredHeading}
            <CatalogNotice
              message={m.catalog.unavailable}
              action={m.common.retry}
              onAction={() => void retry()}
            />
          </>
        ) : (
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
        )}
      </section>

      <section className="flex flex-col gap-8">
        <h2 className="text-2xl font-semibold tracking-tight">{m.home.categoriesTitle}</h2>
        <CategoryFan label={m.home.categoriesLabel}>
          {CATEGORIES_IN_ORDER.map((category, index) => {
            const count = items.filter((item) => item.category === category).length
            return (
              <CategoryCard
                key={category}
                category={category}
                index={index}
                name={m.catalog.categories[category]}
                count={unavailable || recovering ? m.home.updating : m.home.componentCount(count)}
              />
            )
          })}
        </CategoryFan>
      </section>
    </>
  )
}
