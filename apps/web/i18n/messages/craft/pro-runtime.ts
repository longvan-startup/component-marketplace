/** Bilingual runtime copy for Market Candle Chart and Metallic Identity Card. */
const vi = {
  market: {
    chartLabel: 'Biểu đồ nến chứng khoán tương tác',
    liveOn: 'Khớp lệnh trực tiếp: Bật',
    liveOff: 'Khớp lệnh trực tiếp: Tắt',
    modeCandles: 'Nến Nhật',
    modeLine: 'Đường giá',
    open: 'Mở',
    high: 'Cao',
    low: 'Thấp',
    close: 'Đóng',
    vol: 'KL',
    maLabel: 'MA7',
    hint: 'Rê ngang trên biểu đồ để soi từng cây nến · đổi khung giờ 1D/1W/1M/1Y',
  },
  card: {
    stageLabel: 'Thẻ kim loại & thẻ ID tương tác 3D',
    flipFront: 'Lật mặt trước',
    flipBack: 'Lật mặt sau',
    presets: {
      titanium: 'Thẻ Titanium',
      id: 'Thẻ ID Studio',
      gold: 'Thẻ Private Gold',
    },
    holdCvv: 'Giữ soi CVV',
    verified: 'ĐÃ XÁC THỰC · NFC',
    memberId: 'MÃ THÀNH VIÊN',
    department: 'KỸ THUẬT GIAO DIỆN',
    validThru: 'HIỆU LỰC',
    authorized: 'CHỮ KÝ CHỦ THẺ',
    hint: 'Rê chuột nghiêng thẻ 3D bắt sáng kim loại · bấm thẻ để lật mặt sau',
  },
}

const en: typeof vi = {
  market: {
    chartLabel: 'Interactive stock candlestick chart',
    liveOn: 'Live ticks: On',
    liveOff: 'Live ticks: Off',
    modeCandles: 'Candles',
    modeLine: 'Line',
    open: 'O',
    high: 'H',
    low: 'L',
    close: 'C',
    vol: 'Vol',
    maLabel: 'MA7',
    hint: 'Scrub across candles to inspect OHLC · switch timeframes 1D/1W/1M/1Y',
  },
  card: {
    stageLabel: 'Interactive 3D metallic bank and ID card',
    flipFront: 'Flip to front',
    flipBack: 'Flip to back',
    presets: {
      titanium: 'Titanium Bank',
      id: 'Studio ID Badge',
      gold: 'Private Gold',
    },
    holdCvv: 'Hold for CVV',
    verified: 'VERIFIED · NFC',
    memberId: 'MEMBER SERIAL',
    department: 'DESIGN ENGINEERING',
    validThru: 'VALID THRU',
    authorized: 'AUTHORIZED SIGNATURE',
    hint: 'Move pointer to tilt 3D metallic sheen · click card to flip back',
  },
}

export const proCraftRuntime = { vi, en }
