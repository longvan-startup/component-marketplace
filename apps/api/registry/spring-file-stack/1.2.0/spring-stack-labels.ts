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
  specTag?: string
  recTab: string
  recTitle: string
  recBody: string
  recFoot: string
  recTag?: string
  cadTab: string
  cadTitle: string
  cadBody: string
  cadFoot: string
  cadTag?: string
  arcTab: string
  arcTitle: string
  arcBody: string
  arcFoot: string
  arcTag?: string
  hint: string
}

export const DEFAULT_SPRING_STACK_LABELS: SpringFileStackLabels = {
  stageLabel: 'Archival tabbed filing folders with spring fan motion',
  heading: 'Archival folders',
  soundOn: 'Audio enabled',
  soundOff: 'Audio muted',
  prev: 'Previous',
  next: 'Next',
  fanOut: 'Fan open',
  collapse: 'Stack up',
  specTab: 'Guidelines',
  specTitle: 'Paper Stock & Type Spec',
  specBody: 'Weight tolerances, uncoated ink gain, and baseline rhythm notes.',
  specFoot: 'Oct 14, 2025',
  specTag: 'Rev 4',
  recTab: 'Ledger',
  recTitle: 'Bindery Invoice #418',
  recBody: 'Smyth-sewn signature proofs, cover foil die, and batch shipping.',
  recFoot: 'Sep 28, 2025',
  recTag: 'Settled',
  cadTab: 'Plans',
  cadTitle: 'Exhibition Floor Plan',
  cadBody: 'North wall elevation, oak plinth spacing, and reading bench clearances.',
  cadFoot: 'Aug 19, 2025',
  cadTag: 'Scale 1:50',
  arcTab: 'Archive',
  arcTitle: 'Press Approval Packet',
  arcBody: 'Color-checked proofs, cotton rag swatches, and final sign-off sheet.',
  arcFoot: 'Jun 03, 2025',
  arcTag: 'Signed',
  hint: 'Select or drag any folder tab to bring it forward',
}
