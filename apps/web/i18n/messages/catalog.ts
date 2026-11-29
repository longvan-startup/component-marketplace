/** Catalog list, component cards and the detail page. */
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
  notFoundTitle: 'Không tìm thấy component',
  detailTitle: (name: string) => `${name} — component`,
  author: 'Tác giả',
  latestVersion: 'Phiên bản mới nhất',
  category: 'Danh mục',
  loadingList: 'Đang tải danh sách component…',
  loadingDetail: 'Đang tải component…',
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
  notFoundTitle: 'Component not found',
  detailTitle: (name: string) => `${name} — component`,
  author: 'Author',
  latestVersion: 'Latest version',
  category: 'Category',
  loadingList: 'Loading components…',
  loadingDetail: 'Loading component…',
}

export const catalog = { vi, en }
