'use client'

/** Topic of the post. The pill slides to the chosen one. */
import { useRef } from 'react'
import { useMessages } from '../../../i18n/client'
import { useTabDockMotion } from '../../catalog/gallery/use-tab-dock-motion'
import { COMPOSE_TOPICS, type ComposeTopic } from './topics'

export function TopicDock({
  value,
  onChange,
}: {
  value: ComposeTopic
  onChange: (next: ComposeTopic) => void
}) {
  const m = useMessages().community
  const dockRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)
  const hoverRef = useRef<HTMLSpanElement>(null)
  const motion = useTabDockMotion(dockRef, pillRef, hoverRef, value, 'data-topic')

  return (
    <fieldset className="min-w-0 flex-1">
      <legend className="sr-only">{m.composer.categoryLabel}</legend>
      <div
        ref={dockRef}
        onPointerLeave={motion.onDockLeave}
        className="relative flex overflow-x-auto [scrollbar-width:none]"
      >
        <span
          ref={hoverRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 rounded-lg bg-muted opacity-0"
        />
        <span
          ref={pillRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 rounded-lg bg-foreground opacity-0"
        />
        {COMPOSE_TOPICS.map((topic) => (
          <button
            key={topic}
            type="button"
            data-topic={topic}
            aria-pressed={value === topic}
            onPointerEnter={motion.onItemEnter}
            onClick={() => onChange(topic)}
            className={`relative min-h-9 shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${
              value === topic ? 'text-background' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {m.categories[topic]}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
