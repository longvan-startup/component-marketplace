/** Bilingual label defaults for MangaSpreadReader. */

export interface MangaSpreadLabels {
  stageLabel: string
  chapterHeading: string
  pagePrefix: string
  prevSpread: string
  nextSpread: string
  toneDark: string
  toneSepia: string
  toneCrisp: string
  soundOn: string
  soundOff: string
  hint: string
}

export const DEFAULT_MANGA_SPREAD_LABELS: MangaSpreadLabels = {
  stageLabel: 'Double-page manga reader with 3D page turn',
  chapterHeading: 'Star Hunter · Chapter 42',
  pagePrefix: 'Page',
  prevSpread: 'Prev',
  nextSpread: 'Next',
  toneDark: 'Dark',
  toneSepia: 'Sepia',
  toneCrisp: 'Crisp',
  soundOn: 'Page SFX: On',
  soundOff: 'Page SFX: Off',
  hint: 'Drag across the book to flip the page live, click Prev/Next, or use Left/Right arrows',
}
