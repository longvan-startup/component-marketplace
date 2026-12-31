/** Bilingual label defaults for MangaVolumeShelf. */

export interface MangaShelfLabels {
  stageLabel: string
  heading: string
  continueCta: string
  bookmarkAdd: string
  bookmarkRemove: string
  savedCountSuffix: string
  readingPrefix: string
  filterAll: string
  filterSaved: string
  emptySaved: string
}

export const DEFAULT_MANGA_SHELF_LABELS: MangaShelfLabels = {
  stageLabel: '3D manga volume cover shelf with reading progress',
  heading: 'Reading shelf',
  continueCta: 'Continue',
  bookmarkAdd: 'Save to shelf',
  bookmarkRemove: 'Remove bookmark',
  savedCountSuffix: 'saved',
  readingPrefix: 'Reading',
  filterAll: 'All titles',
  filterSaved: 'Saved',
  emptySaved: 'No saved volumes yet.',
}
