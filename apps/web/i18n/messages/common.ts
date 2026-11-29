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
  errorBody: 'Trang chưa tải được. Bạn thử lại sau ít phút, hoặc quay về trang chủ.',
  globalErrorBody: 'Trang chưa tải được. Bạn thử lại sau ít phút.',
  notFoundTitle: 'Không tìm thấy trang',
  notFoundBody:
    'Trang bạn tìm không tồn tại hoặc đã được chuyển đi. Bạn có thể quay về trang chủ hoặc xem danh sách component.',
  viewComponents: 'Xem component',
}

const en: typeof vi = {
  siteDescription: 'Marketplace for reusable UI components and animations, built by developers.',
  processing: 'Working…',
  loadingPage: 'Loading page…',
  loading: 'Loading…',
  retry: 'Try again',
  backHome: 'Back to home',
  errorTitle: 'Something went wrong',
  errorBody: 'The page could not load. Try again in a few minutes, or go back to the home page.',
  globalErrorBody: 'The page could not load. Try again in a few minutes.',
  notFoundTitle: 'Page not found',
  notFoundBody:
    'The page you are looking for does not exist or has moved. Go back to the home page or browse the components.',
  viewComponents: 'Browse components',
}

export const common = { vi, en }
