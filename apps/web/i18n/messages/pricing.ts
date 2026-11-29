/** Pricing page. Free and Pro are plan names in both languages. */
const vi = {
  metaTitle: 'Gói thành viên',
  metaDescription: 'Gói Free và Pro của Luva UI. Giá Pro chưa chốt, chưa có thanh toán.',
  title: 'Gói thành viên',
  intro: 'Hai gói. Không mua từng component. Giá Pro chưa chốt, và trang này không thu tiền.',
  freeNote: 'Gói mặc định khi có tài khoản.',
  freePoints: [
    'Xem và xem trước mọi component.',
    'Cài các component gắn nhãn Free.',
    'Tài khoản mới từ email, Google hoặc GitHub là gói Free.',
  ],
  createFree: 'Tạo tài khoản Free',
  proNote: 'Quyền cài khi gói còn hiệu lực.',
  proPoints: [
    'Cài mọi component, gồm cả nhãn Pro, khi gói còn hiệu lực.',
    'Luôn lấy được bản mới nhất của component Pro trong thời gian đó.',
    'Hết hạn thì code đã cài vẫn chạy. Chỉ không cài thêm hoặc kéo bản Pro mới.',
  ],
  noPrice: 'Giá chưa chốt',
}

const en: typeof vi = {
  metaTitle: 'Pricing',
  metaDescription: 'The Luva UI Free and Pro plans. Pro pricing is not final; no payments yet.',
  title: 'Pricing',
  intro:
    'Two plans. No per-component purchases. Pro pricing is not final, and this page takes no money.',
  freeNote: 'The default plan for every account.',
  freePoints: [
    'View and preview every component.',
    'Install components marked Free.',
    'New accounts from email, Google or GitHub start on Free.',
  ],
  createFree: 'Create a Free account',
  proNote: 'Install rights while the plan is active.',
  proPoints: [
    'Install every component, Pro included, while the plan is active.',
    'Always get the latest version of Pro components during that time.',
    'After it ends, installed code keeps working. You just cannot install or pull new Pro versions.',
  ],
  noPrice: 'Price not final',
}

export const pricing = { vi, en }
