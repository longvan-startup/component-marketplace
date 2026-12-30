/** Bilingual copy for universal UI pattern groups on /components. */
import type { CollectionId } from '../../features/catalog/catalog-collections'

const vi = {
  collectionFilterLabel: 'Lọc theo nhóm UI',
  allCollections: 'Mọi nhóm UI',
  collections: {
    controls: 'Nút & Điều khiển',
    cards: 'Thẻ & Bố cục',
    data: 'Biểu đồ & Dữ liệu',
    media: 'Âm thanh & Trình xem',
    backgrounds: 'Nền & 3D',
    dev: 'Chữ & Dev',
  } satisfies Record<CollectionId, string>,
}

const en: typeof vi = {
  collectionFilterLabel: 'Filter by UI pattern',
  allCollections: 'All patterns',
  collections: {
    controls: 'Controls & Inputs',
    cards: 'Cards & Layouts',
    data: 'Charts & Data',
    media: 'Media & Audio',
    backgrounds: 'Backgrounds & 3D',
    dev: 'Text & Dev',
  },
}

export const catalogCollectionsCopy = { vi, en }
