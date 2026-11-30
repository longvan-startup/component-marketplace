/** Catalog list, component cards and the details shown in the card popup. */
const vi = {
  title: 'Component',
  metaTitle: 'Danh mục component',
  metaDescription: 'Duyệt các component và hiệu ứng UI đã publish trên thư viện.',
  all: 'Tất cả',
  filterLabel: 'Lọc danh mục',
  categories: { animation: 'Hiệu ứng', 'react-component': 'Component React', tool: 'Công cụ' },
  status: { published: 'Đã publish', draft: 'Bản nháp' },
  summary: (total: number, query: string | undefined, page: number) =>
    `${total} kết quả${query ? ` cho “${query}”` : ''} · trang ${page}`,
  unavailable: 'Catalog tạm thời chưa tải được. Vui lòng thử lại sau.',
  empty: 'Chưa có component nào khớp. Thử từ khóa khác.',
  byAuthor: (author: string) => `bởi ${author}`,
  details: 'Chi tiết',
  author: 'Tác giả',
  category: 'Danh mục',
  loadingList: 'Đang tải danh sách component…',
}

const en: typeof vi = {
  title: 'Components',
  metaTitle: 'Component catalog',
  metaDescription: 'Browse the UI components and animations published in the library.',
  all: 'All',
  filterLabel: 'Filter by category',
  categories: { animation: 'Animation', 'react-component': 'React component', tool: 'Tool' },
  status: { published: 'Published', draft: 'Draft' },
  summary: (total: number, query: string | undefined, page: number) =>
    `${total} ${total === 1 ? 'result' : 'results'}${query ? ` matching “${query}”` : ''} · page ${page}`,
  unavailable: 'The catalog could not load. Please try again later.',
  empty: 'No components match yet. Try a different keyword.',
  byAuthor: (author: string) => `by ${author}`,
  details: 'Details',
  author: 'Author',
  category: 'Category',
  loadingList: 'Loading components…',
}

export const catalog = { vi, en }
