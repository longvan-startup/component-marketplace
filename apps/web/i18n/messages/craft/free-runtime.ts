/** Bilingual runtime copy for the Free Stacked Bars and Stone Skip components. */
const vi = {
  stackedBars: {
    labels: {
      title: 'Nguồn truy cập',
      note: 'Dữ liệu mẫu',
      chart: 'Biểu đồ cột chồng',
      columns: 'Các cột, dùng phím mũi tên để di chuyển',
      legend: 'Các nhóm, bấm để ẩn hoặc hiện',
      mode: 'Thang đo',
      valueMode: 'Giá trị',
      shareMode: 'Tỷ lệ',
      period: 'Cả kỳ',
      hint: 'Rê chuột, chạm hoặc dùng mũi tên để đọc cột.',
      empty: 'Chưa có dữ liệu để hiển thị.',
      allHidden: 'Mọi nhóm đang ẩn. Bật lại một nhóm ở trên.',
    },
    months: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'],
    series: ['Trực tiếp', 'Tìm kiếm', 'Giới thiệu'],
    locale: 'vi-VN',
  },
  stoneSkip: {
    labels: {
      region: 'Demo ném đá thia lia',
      scene: 'Mặt hồ lúc chạng vạng, có viên đá trên bờ để kéo lùi rồi ném.',
      prompt: 'Kéo viên đá lùi rồi thả.',
      aiming: 'Thả tay để ném. Chấm sáng là chỗ đá sẽ nảy.',
      flying: 'Viên đá đang lướt trên mặt hồ.',
      settled: 'Đá đã chìm. Kéo lại để thử lần nữa.',
      throwLabel: 'Ném thử',
      resetLabel: 'Ném lại',
      skips: 'Lần nảy',
      best: 'Kỷ lục',
      power: 'Lực',
    },
  },
}

const en: typeof vi = {
  stackedBars: {
    labels: {
      title: 'Traffic mix',
      note: 'Sample data',
      chart: 'Stacked bar chart',
      columns: 'Columns, use the arrow keys to move',
      legend: 'Series, press to show or hide',
      mode: 'Scale',
      valueMode: 'Value',
      shareMode: 'Share',
      period: 'Whole period',
      hint: 'Hover, tap or use the arrow keys to read a column.',
      empty: 'No data to show yet.',
      allHidden: 'Every series is hidden. Turn one back on above.',
    },
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    series: ['Direct', 'Search', 'Referral'],
    locale: 'en-US',
  },
  stoneSkip: {
    labels: {
      region: 'Stone skipping demo',
      scene: 'A lake at dusk with a stone on the bank to pull back and throw.',
      prompt: 'Pull the stone back and release.',
      aiming: 'Let go to throw. The bright dots show where it will skip.',
      flying: 'The stone is skimming across the lake.',
      settled: 'The stone sank. Pull it back to try again.',
      throwLabel: 'Throw',
      resetLabel: 'Throw again',
      skips: 'Skips',
      best: 'Best',
      power: 'Power',
    },
  },
}

export const freeCraftRuntime = { vi, en }
