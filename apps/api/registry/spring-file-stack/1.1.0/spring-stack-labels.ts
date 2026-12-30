export interface SpringFileStackLabels {
  stageLabel: string
  heading: string
  soundOn: string
  soundOff: string
  prev: string
  next: string
  fanOut: string
  collapse: string
  specTab: string
  specTitle: string
  specBody: string
  specFoot: string
  recTab: string
  recTitle: string
  recBody: string
  recFoot: string
  cadTab: string
  cadTitle: string
  cadBody: string
  cadFoot: string
  arcTab: string
  arcTitle: string
  arcBody: string
  arcFoot: string
  hint: string
}

export const DEFAULT_SPRING_STACK_LABELS: SpringFileStackLabels = {
  stageLabel: 'Physical dossier stack fanning smoothly with spring lift',
  heading: 'SPRING FILE STACK',
  soundOn: 'Paper sfx: On',
  soundOff: 'Paper sfx: Off',
  prev: 'Prev',
  next: 'Next',
  fanOut: 'Fan out',
  collapse: 'Stack up',
  specTab: 'UI SPEC',
  specTitle: 'Luva Motion Spec v2.8',
  specBody: '60fps spring curves, inertia glide, and tactile press feel.',
  specFoot: 'Updated · Today',
  recTab: 'RECEIPT',
  recTitle: 'Luva Studio Pro License',
  recBody: 'Full source access across every pro craft component and template.',
  recFoot: 'Settled · #842',
  cadTab: 'BLUEPRINT',
  cadTitle: '12-Column Responsive Grid',
  cadBody: 'Layout rhythm verified cleanly from 360px mobile to 1440px desktop.',
  cadFoot: 'Scale · 1:1 Retina',
  arcTab: 'ARCHIVE',
  arcTitle: 'Release Sign-off Log v2.8',
  arcBody: 'All automated suites and AA contrast checks passed cleanly.',
  arcFoot: 'Verified · OK',
  hint: 'Hover the deck to fan open, flick horizontally, or click any folder',
}
