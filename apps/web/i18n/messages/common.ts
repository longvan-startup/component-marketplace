/** Site metadata, loading states and error pages. */
const vi = {
  siteDescription:
    'Chợ component và hiệu ứng UI tái sử dụng, do lập trình viên làm cho lập trình viên.',
  processing: 'Đang xử lý…',
  loadingPage: 'Đang tải trang…',
  loading: 'Đang tải…',
  retry: 'Thử lại',
  backHome: 'Về trang chủ',
  errorTitle: 'Có lỗi xảy ra',
  errorBody: 'Chồng khối bị đổ rồi. Bạn thử tải lại trang nhé.',
  globalErrorBody: 'Trang chưa tải được. Bạn thử lại sau ít phút.',
  notFoundTitle: 'Không tìm thấy trang',
  notFoundBody: 'Mảnh ghép này đã rơi mất. Thử tìm component khác nhé.',
  viewComponents: 'Xem component',
  searchHint: 'Tìm component…',
  putTileBack: 'Gắn lại số 0',
  takeTileOut: 'Tháo số 0 ra',
}

const en: typeof vi = {
  siteDescription: 'Marketplace for reusable UI components and animations, built by developers.',
  processing: 'Working…',
  loadingPage: 'Loading page…',
  loading: 'Loading…',
  retry: 'Try again',
  backHome: 'Back to home',
  errorTitle: 'Something went wrong',
  errorBody: 'The stack fell over. Try loading the page again.',
  globalErrorBody: 'The page could not load. Try again in a few minutes.',
  notFoundTitle: 'Page not found',
  notFoundBody: 'This piece fell out. Try searching for another component.',
  viewComponents: 'Browse components',
  searchHint: 'Search components…',
  putTileBack: 'Put the zero back',
  takeTileOut: 'Take the zero out',
}

export const common = { vi, en }
