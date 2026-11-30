/* What a member keeps, and what stops, when Pro runs out. */
export function ExpiryNote({
  title,
  items,
}: {
  title: string
  items: readonly { id: 'keeps' | 'stops'; label: string; body: string }[]
}) {
  return (
    <section className="grid grid-cols-1 gap-4 rounded-card border border-dashed border-border p-6 sm:grid-cols-2 sm:p-8">
      <h2 className="text-lg font-semibold tracking-tight sm:col-span-2">{title}</h2>
      {items.map((item) => (
        <div key={item.id} className="flex h-full flex-col gap-1 rounded-xl bg-muted p-4">
          <h3 className={`text-sm font-semibold ${item.id === 'keeps' ? 'text-accent' : ''}`}>
            {item.label}
          </h3>
          <p className="text-sm leading-6 text-muted-foreground">{item.body}</p>
        </div>
      ))}
    </section>
  )
}
