/**
 * AuthBackdrop — what stands in for the card showcase on a phone, below `lg`:
 * the same sand-ripple dots as the desktop panel, a soft glow and a rare shooting
 * star, all held to the top of the page and faded out before the form fields so
 * the inputs stay clean. Purely decorative.
 */
import { MeteorShower } from '../effects/meteor-shower'
import { SandDots } from '../effects/sand-dots'

export function AuthBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-[460px] overflow-hidden [mask-image:linear-gradient(to_bottom,black_35%,transparent)] lg:hidden"
    >
      <div className="absolute -top-40 left-1/2 h-80 w-[150%] -translate-x-1/2 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-primary)_30%,transparent),transparent)]" />
      <div className="absolute -right-24 -top-16 size-64 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-accent-2)_22%,transparent),transparent)]" />
      <div className="absolute inset-0 opacity-70">
        <SandDots token="--color-primary" />
      </div>
      <MeteorShower />
    </div>
  )
}
