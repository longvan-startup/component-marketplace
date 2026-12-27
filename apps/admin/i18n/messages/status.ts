/** The 404 and error pages. */
const vi = {
  notFoundTitle: 'Không tìm thấy trang',
  notFoundBody: 'Địa chỉ này không có trong trang quản trị.',
  errorTitle: 'Trang gặp lỗi',
  errorBody: 'Thử lại. Nếu vẫn lỗi, tải lại trang sau ít phút.',
  retry: 'Thử lại',
  home: 'Về trang tổng quan',
}

const en: typeof vi = {
  notFoundTitle: 'Page not found',
  notFoundBody: 'This address is not part of the admin.',
  errorTitle: 'This page failed',
  errorBody: 'Try again. If it still fails, reload in a few minutes.',
  retry: 'Try again',
  home: 'Back to overview',
}

export const status = { vi, en }
