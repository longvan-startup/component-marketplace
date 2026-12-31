'use client'

/** Category choice of the thread composer. Announcements are for moderators only. */
import {
  FORUM_CATEGORIES,
  type ForumCategorySlug,
} from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'

export function CategoryPicker({
  value,
  onChange,
}: {
  value: ForumCategorySlug
  onChange: (next: ForumCategorySlug) => void
}) {
  const m = useMessages().community
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-xs font-semibold text-foreground">{m.composer.categoryLabel}</legend>
      <div className="flex flex-wrap gap-2">
        {FORUM_CATEGORIES.filter((category) => !category.modOnly).map(({ slug }) => (
          <button
            key={slug}
            type="button"
            aria-pressed={value === slug}
            onClick={() => onChange(slug)}
            className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
              value === slug
                ? 'border-primary/50 bg-primary/14 text-primary'
                : 'border-border bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            {m.categories[slug]}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
