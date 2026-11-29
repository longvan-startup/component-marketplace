/**
 * The home page. The hero heading is two lines in every language, and one word of
 * the first is highlighted.
 */
const vi = {
  heroStart: 'Thư viện',
  heroHighlight: 'component',
  heroEnd: 'sẵn',
  heroSecond: 'dùng cho dự án của bạn',
  heroSubtitle: 'Khám phá các component UI đã publish và tìm thông tin phù hợp cho dự án của bạn.',
  explore: 'Khám phá component',
  joinCommunity: 'Tham gia cộng đồng',
  featuredTitle: 'Component nổi bật',
  featuredSubtitle: 'Một số component đã publish trên thư viện.',
  previous: 'Xem component trước',
  next: 'Xem component tiếp theo',
  categoriesTitle: 'Duyệt theo danh mục',
  categoriesLabel: 'Danh mục component',
  updating: 'Đang cập nhật',
  componentCount: (count: number) => `${count} component`,
  whyTitle: 'Vì sao chọn Luva UI',
  whySubtitle: 'Mọi thứ bạn cần để tìm và dùng component nhanh hơn.',
  why: [
    {
      title: 'Khám phá component',
      body: 'Xem mô tả và thông tin phiên bản của từng component trong thư viện.',
    },
    {
      title: 'Lọc và tìm nhanh',
      body: 'Lọc theo danh mục, tìm theo từ khóa, có ngay component phù hợp.',
    },
    {
      title: 'Cộng đồng hỗ trợ',
      body: 'Tham gia forum, đặt câu hỏi, nhận phản hồi trực tiếp từ cộng đồng dev.',
    },
  ],
}

const en: typeof vi = {
  heroStart: 'A',
  heroHighlight: 'component',
  heroEnd: 'library',
  heroSecond: 'ready for your project',
  heroSubtitle: 'Discover published UI components and find what fits your project.',
  explore: 'Explore components',
  joinCommunity: 'Join the community',
  featuredTitle: 'Top components',
  featuredSubtitle: 'Some of the components published in the library.',
  previous: 'Previous component',
  next: 'Next component',
  categoriesTitle: 'Browse by category',
  categoriesLabel: 'Component categories',
  updating: 'Updating',
  componentCount: (count: number) => `${count} ${count === 1 ? 'component' : 'components'}`,
  whyTitle: 'Why Luva UI',
  whySubtitle: 'Everything you need to find and use components faster.',
  why: [
    {
      title: 'Discover components',
      body: 'Read the description and version details of every library component.',
    },
    {
      title: 'Filter and search',
      body: 'Filter by category, search by keyword and find the right one fast.',
    },
    {
      title: 'Community support',
      body: 'Join the forum, ask questions and get replies from the dev community.',
    },
  ],
}

export const home = { vi, en }
