/**
 * The home page. The hero heading is two lines in every language, and one word of
 * the first is highlighted.
 */
const vi = {
  heroStart: 'Giao diện',
  heroHighlight: 'có hồn.',
  heroEnd: '',
  heroSecond: 'Chạm là cảm nhận.',
  heroSubtitle: 'Thử trực tiếp, chỉnh thông số, cài gọn vào dự án của bạn.',
  explore: 'Khám phá component',
  viewPricing: 'Xem gói Pro',
  featuredTitle: 'Component nổi bật',
  featuredEyebrow: 'Triển lãm tuyển chọn',
  featuredOpenStudio: 'Mở Studio',
  featuredBrowseAll: 'Xem tất cả',
  featuredRailLabel: 'Danh sách component nổi bật',
  previewAction: 'Xem thử',
  previous: 'Xem component trước',
  next: 'Xem component tiếp theo',
  categoriesTitle: 'Duyệt theo danh mục',
  categoriesLabel: 'Danh mục component',
  updating: 'Đang cập nhật',
  componentCount: (count: number) => `${count} component`,
  proPromoLabel: 'Luva Pro',
  proPromoTitle: 'Mở khóa trọn bộ hiệu ứng Pro',
  proPromoBody:
    'Một gói thành viên để cài mọi component Pro, nhận bản cập nhật mới và giữ code đã cài.',
  proPromoCta: 'Xem gói thành viên',
  proPromoSecondary: 'Duyệt danh mục',
  whyTitle: 'Vì sao chọn Luva UI',
  why: [
    {
      title: 'Mã nguồn trọn vẹn',
      body: 'Chép code từ popup hoặc lệnh CLI thẳng vào dự án, tự do chỉnh sửa.',
    },
    {
      title: 'Chuyển động GSAP mượt',
      body: 'Chỉnh thông số trực tiếp trong popup, tôn trọng chế độ giảm chuyển động.',
    },
    {
      title: 'Hai giao diện, hai ngôn ngữ',
      body: 'Hỗ trợ nền Sáng và Tối, song ngữ Việt Anh từ điện thoại tới desktop.',
    },
  ],
  manifestoLine1: 'Khi thiếu mảnh ghép đúng,',
  manifestoLine2: 'chúng tôi tự tay rèn nó.',
  videoLabel: 'Video giới thiệu không gian 3D Luva UI',
  videoPause: 'Tạm dừng video',
  videoPlay: 'Phát video',
  sandTitle: 'Người tạo nên Luva UI',
  sandModes: {
    photo: 'Màu thật',
    violet: 'Cát tím',
    gold: 'Cát vàng',
  },
  sandDisperse: 'Thổi cát',
  sandCanvasLabel: 'Chân dung hạt cát tương tác của Đào Dũng Văn và Nguyễn Tư Minh Long',
  sandLoading: 'Đang dựng 14.583 hạt cát…',
  sandError: 'Không tải được dữ liệu chân dung hạt cát.',
  makers: [
    {
      name: 'Đào Dũng Văn',
      handle: '@DaoDungVan',
      href: 'https://github.com/DaoDungVan',
      role: 'Frontend · Motion · Design Systems',
    },
    {
      name: 'Nguyễn Tư Minh Long',
      handle: '@NguyenTuMinhLong',
      href: 'https://github.com/NguyenTuMinhLong',
      role: 'Backend · Database · Architecture',
    },
  ],
}

const en: typeof vi = {
  heroStart: 'Interfaces',
  heroHighlight: 'alive.',
  heroEnd: '',
  heroSecond: 'Built to be felt.',
  heroSubtitle: 'Play live, tune in Studio, ship straight into your app.',
  explore: 'Explore components',
  viewPricing: 'View Pro plan',
  featuredTitle: 'Top components',
  featuredEyebrow: 'Curated exhibition',
  featuredOpenStudio: 'Open Studio',
  featuredBrowseAll: 'Browse all',
  featuredRailLabel: 'Featured components index',
  previewAction: 'Preview',
  previous: 'Previous component',
  next: 'Next component',
  categoriesTitle: 'Browse by category',
  categoriesLabel: 'Component categories',
  updating: 'Updating',
  componentCount: (count: number) => `${count} ${count === 1 ? 'component' : 'components'}`,
  proPromoLabel: 'Luva Pro',
  proPromoTitle: 'Unlock every Pro motion craft',
  proPromoBody:
    'One membership to install all Pro components, get the latest updates, and keep the code you install.',
  proPromoCta: 'View membership plans',
  proPromoSecondary: 'Browse catalog',
  whyTitle: 'Why Luva UI',
  why: [
    {
      title: 'Full source code',
      body: 'Copy code from the popup or CLI straight into your project to adapt.',
    },
    {
      title: 'Smooth GSAP motion',
      body: 'Tune controls live inside the popup, respecting reduced-motion settings.',
    },
    {
      title: 'Two themes, two languages',
      body: 'Built for Light and Dark modes, bilingual from phone to desktop.',
    },
  ],
  manifestoLine1: 'When nothing fits right,',
  manifestoLine2: 'we craft our own pieces.',
  videoLabel: 'Luva UI 3D studio showcase video',
  videoPause: 'Pause video',
  videoPlay: 'Play video',
  sandTitle: 'Built by the Makers',
  sandModes: {
    photo: 'True color',
    violet: 'Violet sand',
    gold: 'Gold sand',
  },
  sandDisperse: 'Scatter sand',
  sandCanvasLabel: 'Interactive sand portraits of Đào Dũng Văn and Nguyễn Tư Minh Long',
  sandLoading: 'Preparing 14,583 sand grains…',
  sandError: 'Could not load sand portrait data.',
  makers: [
    {
      name: 'Đào Dũng Văn',
      handle: '@DaoDungVan',
      href: 'https://github.com/DaoDungVan',
      role: 'Frontend · Motion · Design Systems',
    },
    {
      name: 'Nguyễn Tư Minh Long',
      handle: '@NguyenTuMinhLong',
      href: 'https://github.com/NguyenTuMinhLong',
      role: 'Backend · Database · Architecture',
    },
  ],
}

export const home = { vi, en }
