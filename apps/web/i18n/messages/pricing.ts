/** Pricing page. Free and Pro are plan names in both languages. */
const vi = {
  metaTitle: 'Gói thành viên',
  metaDescription: 'Gói Free và Pro của Luva UI. Giá Pro chưa chốt, chưa có thanh toán.',
  title: 'Gói thành viên',
  freePrice: '0đ',
  createFree: 'Tạo tài khoản Free',
  proPrice: 'Giá chưa chốt',
  proStatus: 'Chưa mở thanh toán',
  freePoints: ['Xem và xem trước mọi component', 'Cài component nhãn Free'],
  proPoints: ['Mọi quyền của gói Free', 'Cài component nhãn Pro', 'Nhận bản Pro mới nhất'],
  expiryTitle: 'Khi Pro hết hạn',
  keeps: 'Vẫn chạy',
  keepsBody: 'Code Pro đã cài vẫn dùng được.',
  stops: 'Tạm dừng',
  stopsBody: 'Không cài hay kéo bản Pro mới.',
}

const en: typeof vi = {
  metaTitle: 'Pricing',
  metaDescription: 'The Luva UI Free and Pro plans. Pro pricing is not final; no payments yet.',
  title: 'Pricing',
  freePrice: '$0',
  createFree: 'Create a Free account',
  proPrice: 'Price not final',
  proStatus: 'Payments not open',
  freePoints: ['View and preview every component', 'Install Free components'],
  proPoints: ['Everything in Free', 'Install Pro components', 'Get the latest Pro versions'],
  expiryTitle: 'When Pro ends',
  keeps: 'Keeps working',
  keepsBody: 'Installed Pro code still works.',
  stops: 'Paused',
  stopsBody: 'No new Pro installs or pulls.',
}

export const pricing = { vi, en }
