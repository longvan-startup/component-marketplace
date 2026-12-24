/** Component popup copy, same wording as the web. */
const vi = {
  popup: {
    chooseView: 'Chọn nội dung popup',
    animate: 'Tự chạy',
    preview: 'Xem trước',
    code: 'Mã nguồn',
    close: 'Đóng',
    none: 'Chưa có demo',
    loadingPreview: 'Đang tải bản xem trước…',
    previewFailed: 'Chưa tải được bản xem trước. Kiểm tra kết nối rồi thử lại.',
    tune: 'Thử điều chỉnh',
    resetKnobs: 'Đặt lại',
    community: 'Cộng đồng',
    communityLabel: (name: string) => `Thảo luận ${name} cùng cộng đồng`,
    stageThemeToggle: (next: 'light' | 'dark'): string =>
      next === 'light' ? 'Chuyển bản xem trước sang nền sáng' : 'Chuyển bản xem trước sang nền tối',
    use: (name: string) => `Dùng ${name}`,
    copyLink: (name: string) => `Sao chép link tới ${name}`,
    details: 'Chi tiết',
    author: 'Tác giả',
    category: 'Danh mục',
  },
  guide: {
    requirements: 'Yêu cầu',
    install: 'Cài đặt',
    usage: 'Cách dùng',
    copyExample: 'Sao chép ví dụ',
    copied: 'Đã sao chép',
    copyFailed: 'Không thể sao chép',
    type: 'Kiểu',
    defaultValue: 'Mặc định',
    description: 'Mô tả',
    noDefault: 'Không có',
    behavior: 'Tương tác',
    license: 'Giấy phép',
    props: 'Props',
  },
  source: {
    title: 'Source release',
    version: (version: string) => `Phiên bản ${version}`,
    copy: (path: string) => `Sao chép ${path}`,
    loading: 'Đang tải source release…',
    mockMode:
      'Source release được tải khi catalog chạy ở chế độ live. Ví dụ sử dụng và props vẫn có sẵn ở phía trên.',
    restrictedSignIn: 'Hãy đăng nhập để xem source của component Pro.',
    restrictedMembership:
      'Tài khoản của bạn chưa có gói Pro đang hoạt động nên chưa xem được source.',
    signIn: 'Đăng nhập',
    viewPricing: 'Xem gói thành viên',
    failed: 'Không tải được source khớp với phiên bản catalog. Kiểm tra kết nối rồi thử lại.',
    reload: 'Thử tải lại',
  },
  install: {
    title: 'Cài bằng lệnh',
    freeHint: 'Chạy một dòng trong dự án của bạn, shadcn CLI sẽ tải đủ các file của component.',
    proHint:
      'Component Pro cần token. Thêm registry này vào components.json, đặt biến LUVA_TOKEN rồi chạy lệnh bên dưới.',
    configLabel: 'components.json',
    copyCommand: 'Sao chép lệnh cài',
    copyConfig: 'Sao chép cấu hình registry',
    tokenLink: 'Tạo token ở trang Bảo mật',
  },
}

const en: typeof vi = {
  popup: {
    chooseView: 'Choose what the popup shows',
    animate: 'Animate',
    preview: 'Preview',
    code: 'Source',
    close: 'Close',
    none: 'No demo yet',
    loadingPreview: 'Loading preview…',
    previewFailed: 'The preview could not load. Check your connection and try again.',
    tune: 'Adjust it',
    resetKnobs: 'Reset',
    community: 'Community',
    communityLabel: (name) => `Discuss ${name} with the community`,
    stageThemeToggle: (next) =>
      next === 'light' ? 'Switch preview to light mode' : 'Switch preview to dark mode',
    use: (name) => `Using ${name}`,
    copyLink: (name) => `Copy link to ${name}`,
    details: 'Details',
    author: 'Author',
    category: 'Category',
  },
  guide: {
    requirements: 'Requirements',
    install: 'Installation',
    usage: 'Usage',
    copyExample: 'Copy example',
    copied: 'Copied',
    copyFailed: 'Could not copy',
    type: 'Type',
    defaultValue: 'Default',
    description: 'Description',
    noDefault: 'None',
    behavior: 'Interaction',
    license: 'License',
    props: 'Props',
  },
  source: {
    title: 'Source release',
    version: (version) => `Version ${version}`,
    copy: (path) => `Copy ${path}`,
    loading: 'Loading the source release…',
    mockMode:
      'The source release loads when the catalog runs in live mode. The usage example and props are above.',
    restrictedSignIn: 'Sign in to view the source of a Pro component.',
    restrictedMembership:
      'Your account has no active Pro plan, so the source is not available yet.',
    signIn: 'Sign in',
    viewPricing: 'View membership plans',
    failed:
      'The source matching the catalog version could not load. Check your connection and try again.',
    reload: 'Reload',
  },
  install: {
    title: 'Install with a command',
    freeHint:
      'Run one line in your project and the shadcn CLI fetches every file of the component.',
    proHint:
      'A Pro component needs a token. Add this registry to components.json, set LUVA_TOKEN, then run the command below.',
    configLabel: 'components.json',
    copyCommand: 'Copy install command',
    copyConfig: 'Copy registry config',
    tokenLink: 'Create a token in Security',
  },
}

export const benchCopy = { vi, en }
