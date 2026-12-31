export interface CompareRow {
  label: string
  free: string | boolean
  pro: string | boolean
}

export const pricingVi = {
  heroSubtitle:
    'Mọi component đều kèm mã nguồn trọn vẹn. Chỉnh trực tiếp trong Studio rồi cài vào dự án.',
  billingLabel: 'Chọn chu kỳ thanh toán',
  billingYearly: 'Theo năm',
  billingMonthly: 'Theo tháng',
  saveBadge: '-30%',
  freeBadge: 'Miễn phí',
  freePrice: '0đ',
  freePeriod: '/ mãi mãi',
  freeCaption: 'Khám phá Studio và cài đặt mọi component nhóm Free.',
  createFree: 'Tạo tài khoản Free',
  proBadge: 'Phổ biến',
  demoBadge: 'Mô phỏng',
  proYearlyPrice: '1.490k',
  proYearlyStrike: '2.148k',
  proYearlyPeriod: '/ năm',
  proYearlyCaption: 'Tiết kiệm 658k mỗi năm (~124k/tháng).',
  proMonthlyPrice: '179k',
  proMonthlyPeriod: '/ tháng',
  proMonthlyCaption: 'Linh hoạt từng tháng, hủy bất cứ lúc nào.',
  billingFootnote: 'Mức giá tham khảo ở chế độ mô phỏng. Chưa mở cổng thanh toán thật.',
  proStatus: 'Chưa mở thanh toán',
  freePoints: [
    'Xem trước và chỉnh mọi component trong Studio',
    'Cài không giới hạn các component nhãn Free',
    'Mã nguồn MIT sạch, hỗ trợ nền Sáng và Tối',
    'Dùng tự do cho dự án cá nhân và khách hàng',
  ],
  proPoints: [
    'Mọi quyền lợi có trong gói Free',
    'Mở khóa cài đặt toàn bộ 23+ component nhãn Pro',
    'Nhận mọi component Pro mới phát hành',
    'Chuyển động vật lý, âm thanh và 3D',
    'Code đã cài được dùng vĩnh viễn',
  ],
  currentPlan: 'Gói hiện tại',
  signInForPro: 'Đăng nhập để dùng Pro',
  compareHeading: 'Bạn nhận được gì',
  includedLabel: 'Có',
  notIncludedLabel: 'Không bao gồm',
  compareRows: [
    {
      label: 'Mã nguồn trọn vẹn',
      free: 'Nhóm Free',
      pro: 'Tất cả 23+',
    },
    {
      label: 'Xem trước & chỉnh trực tiếp trong Studio',
      free: 'Tất cả 23+',
      pro: 'Tất cả 23+',
    },
    {
      label: 'Cài bằng lệnh CLI vào dự án',
      free: 'Nhóm Free',
      pro: 'Tất cả 23+',
    },
    {
      label: 'Dùng cho dự án thương mại & khách hàng',
      free: true,
      pro: true,
    },
    {
      label: 'Nhận mọi component Pro mới phát hành',
      free: false,
      pro: true,
    },
    {
      label: 'Giao diện Sáng / Tối & song ngữ VI / EN',
      free: true,
      pro: true,
    },
    {
      label: 'Code đã cài vẫn chạy khi gói hết hạn',
      free: true,
      pro: true,
    },
  ] as CompareRow[],
  faqHeading: 'Câu hỏi thường gặp',
  faqs: [
    {
      id: 'free',
      question: 'Gói Free bao gồm những gì?',
      answer:
        'Bạn có thể xem trước, chỉnh thông số trực tiếp trong Studio cho toàn bộ thư viện và cài không giới hạn các component mang nhãn Free với giấy phép MIT.',
    },
    {
      id: 'pro',
      question: 'Gói Pro mở khóa thêm quyền lợi nào?',
      answer:
        'Pro mở khóa cài đặt toàn bộ component nhãn Pro cùng mọi phiên bản và component Pro mới được phát hành trong thời gian gói còn hiệu lực.',
    },
    {
      id: 'expiry',
      question: 'Khi gói Pro hết hạn, code đã cài có bị khóa không?',
      answer:
        'Không. Mã nguồn đã cài được dùng và chạy mãi trong dự án của bạn. Chỉ cài mới hoặc cập nhật Pro tạm dừng.',
    },
    {
      id: 'commercial',
      question: 'Có dùng được cho dự án thương mại và khách hàng không?',
      answer:
        'Có. Cả component Free lẫn Pro đều được tự do chỉnh sửa và dùng cho sản phẩm thương mại hay dự án khách hàng. Riêng mã nguồn các bản Pro theo giấy phép Luva Pro thì không được bán lại hay chia sẻ.',
    },
    {
      id: 'billing',
      question: 'Thanh toán hoạt động thế nào?',
      answer:
        'Các mức giá theo tháng và năm đang hiển thị là bảng giá tham khảo ở chế độ mô phỏng. Nút nâng cấp Pro hiện chạy bản thử nghiệm và không thu tiền thật.',
    },
  ],
}
