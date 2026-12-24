/** Bilingual UI copy for the catalog tag filter bar and clickable card/detail tags. */
const vi = {
  tagFilterLabel: 'Lọc theo tag',
  allTags: 'Mọi tag',
  filterByTag: (tag: string) => `Lọc theo tag #${tag}`,
  clearTag: 'Bỏ lọc tag',
}

const en: typeof vi = {
  tagFilterLabel: 'Filter by tag',
  allTags: 'All tags',
  filterByTag: (tag: string) => `Filter by tag #${tag}`,
  clearTag: 'Clear tag filter',
}

export const catalogTagsCopy = { vi, en }
