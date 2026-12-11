'use client'

/**
 * Miniature visual stages rendered inside the three Home "Why Luva UI" cards:
 * 01 MIT code packet transfer, 02 live GSAP easing curve & Luva block, and
 * 03 Dark/Light scanline preview with bilingual VI/EN switch pill.
 */
export function WhyStage({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="relative flex h-full w-full items-center justify-center gap-7 px-4">
        <div className="flex w-24 flex-col gap-1.5 rounded-xl border border-border bg-card/95 p-2.5 shadow-sm">
          <span className="h-1.5 w-10 rounded-full bg-primary/80" />
          <span className="h-1.5 w-16 rounded-full bg-foreground/30" />
          <span className="h-1.5 w-12 rounded-full bg-accent/65" />
          <span className="h-1.5 w-14 rounded-full bg-foreground/20" />
        </div>
        <span
          data-why-packet=""
          className="absolute left-1/2 top-1/2 z-10 -ml-3.5 -mt-3.5 flex size-7 items-center justify-center rounded-[7px] border border-white/45 bg-linear-to-br from-primary-light via-primary to-primary-dark font-mono text-[10px] font-bold text-white shadow-[0_6px_18px_color-mix(in_srgb,var(--color-violet-600)_55%,transparent)]"
        >
          {'</>'}
        </span>
        <div
          data-why-dest=""
          className="flex h-[58px] w-20 flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-primary/45 bg-primary/8 p-2"
        >
          <span className="size-3.5 rounded-[4px] bg-primary/75" />
          <span className="h-1.5 w-10 rounded-full bg-primary/35" />
        </div>
      </div>
    )
  }

  if (index === 1) {
    return (
      <div className="flex h-full w-full items-center justify-center px-4">
        <div className="relative h-[76px] w-[180px]">
          <svg viewBox="0 0 180 76" className="size-full overflow-visible" aria-hidden="true">
            <path
              d="M 16 60 C 58 60, 66 16, 164 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-border"
            />
            <path
              data-why-path=""
              d="M 16 60 C 58 60, 66 16, 164 16"
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="195"
              strokeDashoffset="195"
            />
          </svg>
          <span
            data-why-ghost=""
            className="pointer-events-none absolute left-[8px] top-[52px] size-4 rounded-[5px] bg-primary/30"
          />
          <span
            data-why-cube=""
            className="pointer-events-none absolute left-[6px] top-[50px] size-5 rounded-[6px] border border-white/45 bg-linear-to-br from-primary-light via-primary to-primary-dark shadow-[0_6px_16px_color-mix(in_srgb,var(--color-violet-600)_55%,transparent)]"
          />
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center gap-3 px-4">
      <div className="relative flex h-16 w-28 overflow-hidden rounded-xl border border-border shadow-sm">
        <div className="flex w-1/2 flex-col justify-center gap-1.5 bg-zinc-950 p-2.5">
          <span className="size-3 rounded-[4px] bg-violet-400" />
          <span className="h-1.5 w-8 rounded-full bg-white/75" />
          <span className="h-1.5 w-6 rounded-full bg-white/30" />
        </div>
        <div className="flex w-1/2 flex-col justify-center gap-1.5 bg-zinc-100 p-2.5">
          <span className="size-3 rounded-[4px] bg-violet-600" />
          <span className="h-1.5 w-8 rounded-full bg-zinc-900/75" />
          <span className="h-1.5 w-6 rounded-full bg-zinc-900/30" />
        </div>
        <span
          data-why-scan=""
          className="pointer-events-none absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-primary shadow-[0_0_12px_var(--color-violet-400)]"
        />
      </div>
      <div className="relative flex items-center rounded-badge border border-border bg-card p-1 font-mono text-[10px] font-semibold shadow-sm">
        <span
          data-why-lang=""
          className="absolute inset-y-1 left-1 w-6 rounded-badge border border-primary/50 bg-primary/20"
        />
        <span className="relative z-10 flex w-6 justify-center text-foreground">VI</span>
        <span className="relative z-10 flex w-6 justify-center text-foreground">EN</span>
      </div>
    </div>
  )
}
