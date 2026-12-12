import type { IconCube } from '../admin-icons'

export type Command = {
  id: string
  group: string
  label: string
  hint?: string
  run: () => void
  Icon: typeof IconCube
}

/* The command results as a grouped ARIA listbox. The input keeps focus and
   points at the active row with aria-activedescendant. */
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
      className="max-h-[50dvh] overflow-y-auto p-2 empty:hidden"
    >
      {groups.map((group, g) => (
        // biome-ignore lint/a11y/useSemanticElements: ARIA listbox groups must be role="group", not fieldset
        <div key={group.name} role="group" aria-labelledby={`${listId}-g${g}`}>
          <div
            id={`${listId}-g${g}`}
            className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground"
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
                className={`flex h-11 cursor-pointer items-center gap-3 rounded-[14px] px-3 text-sm transition-colors ${selected ? 'bg-primary/12 text-foreground' : 'text-muted-foreground'}`}
              >
                <command.Icon className={`size-5 shrink-0 ${selected ? 'text-primary' : ''}`} />
                <span className="truncate">{command.label}</span>
                {command.hint ? (
                  <span className="ml-auto truncate font-mono text-xs text-muted-foreground">
                    {command.hint}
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
