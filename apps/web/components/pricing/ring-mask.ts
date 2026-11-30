/* Keeps only the padding of a box (everything minus its content area), so a fill
   shows as a ring. Written as a style because the `mask` shorthand would reset
   the composite mode. */
export const RING_MASK = {
  maskImage: 'linear-gradient(black, black), linear-gradient(black, black)',
  maskClip: 'content-box, border-box',
  maskComposite: 'exclude',
}
