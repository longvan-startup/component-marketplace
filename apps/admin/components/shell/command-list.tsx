import type { CatalogCategory } from '@marketplace/shared'
import type { IconCube } from '../admin-icons'
import { AdminStageThumb } from '../admin-stage-thumb'

export type Command = {
  id: string
  group: string
  label: string
  hint?: string
  slug?: string
  category?: CatalogCategory
  published?: boolean
  run: () => void
  Icon: typeof IconCube
}

/* Grouped ARIA listbox for the command palette. Component rows show miniature
   visual stage thumbnails and a live status indicator. */
export function CommandList({
  listId,
  title,
  commands,
  pick,
  setActive,
  onKey,
}: {
  listId: string
  title: string
  commands: Command[]
  pick: number
  setActive: (index: number) => void
  onKey: (event: React.KeyboardEvent) => void
}) {
  const groups: { name: string; rows: { command: Command; index: number }[] }[] = []
  commands.forEach((command, index) => {
    const last = groups.at(-1)
    if (last?.name === command.group) last.rows.push({ command, index })
    else groups.push({ name: command.group, rows: [{ command, index }] })
  })
  return (
    <div
      id={listId}
      role="listbox"
      aria-label={title}
      className="max-h-[50dvh] overflow-y-auto p-1.5 empty:hidden"
    >
      {groups.map((group, g) => (
        // biome-ignore lint/a11y/useSemanticElements: ARIA listbox groups must be role="group", not fieldset
        <div key={group.name} role="group" aria-labelledby={`${listId}-g${g}`}>
          <div
            id={`${listId}-g${g}`}
            className="px-2.5 pb-1 pt-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground"
          >
            {group.name}
          </div>
          {group.rows.map(({ command, index }) => {
            const selected = index === pick
            return (
              <div
                key={command.id}
                id={`${listId}-${command.id}`}
                role="option"
                aria-selected={selected}
                tabIndex={-1}
                onPointerMove={() => setActive(index)}
                onClick={command.run}
                onKeyDown={onKey}
                className={`relative flex h-11 cursor-pointer items-center gap-3 rounded-md px-3 text-sm transition-colors ${selected ? 'bg-muted text-foreground' : 'text-muted-foreground'}`}
              >
                {selected ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-2 left-0 w-[2px] rounded-xs bg-primary"
                  />
                ) : null}
                {command.slug ? (
                  <AdminStageThumb slug={command.slug} category={command.category} size="xs" />
                ) : (
                  <command.Icon
                    className={`size-4 shrink-0 ${selected ? 'text-primary' : 'text-muted-foreground'}`}
                  />
                )}
                <span className="truncate font-medium">{command.label}</span>
                {command.hint ? (
                  <span className="ml-auto inline-flex items-center gap-2 truncate font-mono text-xs text-muted-foreground">
                    {command.published !== undefined ? (
                      <span
                        aria-hidden="true"
                        className={`size-1.5 shrink-0 rounded-[2px] ${command.published ? 'bg-accent' : 'bg-muted-foreground/45'}`}
                      />
                    ) : null}
                    <span className="truncate">{command.hint}</span>
                  </span>
                ) : null}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
