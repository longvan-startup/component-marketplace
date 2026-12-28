/**
 * FAQ answers on native <details>: keyboard and screen reader support come
 * from the browser, and the page needs no client script. The negative margin cancels
 * the DocPage gap, so the lines of its header and links close the list.
 */
export function FaqList({ items }: { items: readonly { id: string; q: string; a: string }[] }) {
  return (
    <div className="-my-10 flex flex-col divide-y divide-border">
      {items.map((item) => (
        <details key={item.id} id={item.id} className="group scroll-mt-24">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-4 text-base font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
            <span>{item.q}</span>
            <span
              aria-hidden="true"
              className="font-mono text-lg leading-none text-primary transition-transform group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <p className="max-w-2xl pb-5 text-sm leading-6 text-muted-foreground">{item.a}</p>
        </details>
      ))}
    </div>
  )
}
