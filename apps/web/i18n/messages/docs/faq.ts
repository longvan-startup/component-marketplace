/** /faq: the membership and license rules from docs/PRODUCT.md, plus support notes. */
const vi = {
  metaTitle: 'Câu hỏi thường gặp',
  metaDescription: 'Free và Pro, giấy phép, khi Pro hết hạn, cách cập nhật và hỗ trợ trình duyệt.',
  title: 'Câu hỏi thường gặp',
  lead: 'Gói, giấy phép và cách cài, trả lời ngắn gọn.',
  items: [
    {
      id: 'plans',
      q: 'Free và Pro khác nhau thế nào?',
      a: 'Free xem và chạy thử mọi component, cài được nhóm Free. Pro cài được mọi component, kể cả nhóm Pro, và luôn lấy bản mới nhất khi gói còn hiệu lực.',
    },
    {
      id: 'account',
      q: 'Cài component Free có cần tài khoản không?',
      a: 'Không. Lệnh cài Free tải thẳng từ registry. Tài khoản chỉ cần khi bạn cài component Pro.',
    },
    {
      id: 'license',
      q: 'Code Pro dùng giấy phép gì?',
      a: 'Các bản Pro mới dùng giấy phép Luva Pro: dùng và sửa thoải mái trong mọi dự án, kể cả dự án khách hàng, nhưng không được bán lại hay chia sẻ mã nguồn. Bản nào không kèm giấy phép này thì vẫn theo MIT. Code Free dùng MIT.',
    },
    {
      id: 'expiry',
      q: 'Hết hạn Pro thì code đã cài có sao không?',
      a: 'Không sao. Code đã nằm trong dự án nên vẫn chạy và vẫn dùng được, không giới hạn thời gian. Bạn chỉ chưa cài thêm hay cập nhật component Pro cho tới khi gia hạn.',
    },
    {
      id: 'updates',
      q: 'Cập nhật component thế nào?',
      a: 'Chạy lại lệnh cài. Không có phí theo phiên bản: gói Pro còn hạn thì luôn lấy được bản mới nhất.',
    },
    {
      id: 'browsers',
      q: 'Component chạy trên trình duyệt nào?',
      a: 'Component dùng React 19, Tailwind CSS v4 và API web như Canvas. Chúng tôi kiểm thử trên bản Chrome mới nhất.',
    },
    {
      id: 'motion',
      q: 'Component có theo cài đặt Giảm chuyển động không?',
      a: 'Có. Hiệu ứng tự chạy sẽ dừng khi máy bật Giảm chuyển động. Glass Bubble và Stacked Bars chỉ chuyển động khi bạn thao tác.',
    },
  ],
  guidesLink: 'Xem hướng dẫn cài đặt',
  pricingLink: 'Xem các gói',
}

const en: typeof vi = {
  metaTitle: 'FAQ',
  metaDescription: 'Free and Pro, licenses, when Pro expires, updates and browser support.',
  title: 'Common questions',
  lead: 'Plans, license and installing, answered briefly.',
  items: [
    {
      id: 'plans',
      q: 'How do Free and Pro differ?',
      a: 'Free lets you view and try every component and install the Free ones. Pro installs every component and gets the latest while the plan is active.',
    },
    {
      id: 'account',
      q: 'Do I need an account to install a Free component?',
      a: 'No. The Free command pulls straight from the registry. Only Pro needs an account.',
    },
    {
      id: 'license',
      q: 'What license does Pro code use?',
      a: 'New Pro releases use the Luva Pro License: use and change the code in any project, client work included, but do not resell or share the source. Releases without that text stay under MIT. Free code is MIT.',
    },
    {
      id: 'expiry',
      q: 'What happens to installed code when Pro expires?',
      a: 'Nothing. The code lives in your project, so it keeps running and stays yours to use. You just cannot install or update Pro components until you renew.',
    },
    {
      id: 'updates',
      q: 'How do I update a component?',
      a: 'Run the install command again. No per-version fees: an active Pro plan always gets the latest.',
    },
    {
      id: 'browsers',
      q: 'Which browsers do components support?',
      a: 'Components use React 19, Tailwind CSS v4 and web APIs such as Canvas. We test them on the latest version of Chrome.',
    },
    {
      id: 'motion',
      q: 'Do components follow the Reduce Motion setting?',
      a: 'Yes. Self-running effects stop when Reduce Motion is on. Glass Bubble and Stacked Bars only move when you interact.',
    },
  ],
  guidesLink: 'Read the install guide',
  pricingLink: 'See the plans',
}

export const faq = { vi, en }
