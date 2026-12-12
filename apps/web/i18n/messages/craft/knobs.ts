/** Bilingual tuning knob labels for the five tactile craft components. */
const vi = {
  rpm: 'Tốc độ đĩa (RPM)',
  lift: 'Độ nhô đĩa (px)',
  friction: 'Độ trớn quán tính',
  magnify: 'Độ phóng kim đo',
  shade: 'Độ sâu bóng gập',
  stiffness: 'Độ đàn hồi giấy',
  scramble: 'Nhịp giải mã ký tự',
  holdMs: 'Thời gian giữ soi (ms)',
  flipMs: 'Tốc độ lật lá (ms)',
  cascade: 'Độ trễ dây chuyền (ms)',
  volatility: 'Biên độ biến động',
  candles: 'Số cây nến',
  tilt: 'Góc nghiêng 3D (°)',
  sheen: 'Độ phản xạ kim loại (%)',
}

const en: typeof vi = {
  rpm: 'Platter speed (RPM)',
  lift: 'Sleeve lift (px)',
  friction: 'Inertia glide',
  magnify: 'Needle magnification',
  shade: 'Crease shadow depth',
  stiffness: 'Paper spring',
  scramble: 'Cipher steps',
  holdMs: 'Reveal hold time (ms)',
  flipMs: 'Flap flip speed (ms)',
  cascade: 'Column stagger (ms)',
  volatility: 'Price volatility',
  candles: 'Candle count',
  tilt: 'Max 3D tilt (°)',
  sheen: 'Metallic sheen (%)',
}

export const craftKnobLabels = { vi, en }
