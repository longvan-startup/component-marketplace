'use client'

import { buttonClasses } from '@marketplace/web-kit/ui/button'
import { useMessages } from '../../../i18n/client'

export function JoinButton({
  joined,
  group,
  plain = false,
  onToggle,
}: {
  joined: boolean
  /** Names the group on the button, where the page around it is about something else. */
  group?: string
  /** Words only, for a list where every row has one. */
  plain?: boolean
  onToggle: () => void
}) {
  const hub = useMessages().community.hub
  return (
    <button
      type="button"
      aria-pressed={joined}
      onClick={onToggle}
      className={
        plain
          ? `relative z-10 h-8 cursor-pointer rounded text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              joined
                ? 'text-muted-foreground hover:text-foreground'
                : 'text-primary hover:underline'
            }`
          : buttonClasses({
              variant: joined ? 'ghost' : group ? 'primary' : 'secondary',
              size: 'sm',
              className: `min-w-0 shrink! ${joined ? 'text-muted-foreground' : ''}`,
            })
      }
    >
      <span className="truncate">
        {joined ? hub.joined : group ? hub.joinGroup(group) : hub.join}
      </span>
    </button>
  )
}
