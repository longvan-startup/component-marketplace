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
  notFoundBody: 'Địa chỉ này không có trang nào. Số 0 cũng vừa rơi khỏi khay.',
  viewComponents: 'Xem component',
  searchHint: 'Tìm component…',
  putTileBack: 'Gắn lại số 0',
  takeTileOut: 'Tháo số 0 ra',
  tileHint: 'Kéo số 0 về ô trống',
  tileDone: 'Khớp rồi. Kéo ra để chơi lại',
  didYouMean: 'Có phải bạn tìm',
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
  notFoundBody: 'Nothing lives at this address. The zero fell out of its tray too.',
  viewComponents: 'Browse components',
  searchHint: 'Search components…',
  putTileBack: 'Put the zero back',
  takeTileOut: 'Take the zero out',
  tileHint: 'Drag the zero into the gap',
  tileDone: 'Back in place. Drag it out again',
  didYouMean: 'Were you looking for',
}

export const common = { vi, en }
