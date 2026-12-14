/** Bilingual runtime copy for Wave 1 Pro craft components (Earth, Cube, Pond, Fluid Ink). */
const vi = {
  sandGlobe: {
    stageLabel: 'Quả địa cầu Trái Đất 3D bằng hạt cát tương tác',
    disperse: 'Thổi tan cát',
    paletteGold: 'Cát vàng',
    paletteViolet: 'Cát tím',
    paletteEarth: 'Lục địa thật',
    focusVn: 'Tâm Đông Nam Á',
    hint: 'Kéo xoay 360° theo quán tính · bấm thổi cát để bung 3D rồi tụ lại bản đồ',
  },
  glyphCube: {
    stageLabel: 'Khối lập phương 3D chấm ma trận biến đổi ký tự khi rê chuột',
    modeSymbols: 'Ký tự (#@%*)',
    modeNumbers: 'Chữ số (0-9)',
    modeBinary: 'Nhị phân (01)',
    pulse: 'Xung quét',
    hint: 'Rê chuột trên 3 mặt lập phương để biến hạt dot thành ký tự hoặc chữ số',
  },
  pondRipple: {
    stageLabel: 'Mặt hồ nước tĩnh lặng mô phỏng sóng giao thoa khi thả giọt nước',
    dropBtn: 'Thả giọt nước',
    rainOn: 'Mưa phùn: Bật',
    rainOff: 'Mưa phùn: Tắt',
    clearBtn: 'Làm phẳng mặt hồ',
    hint: 'Chạm hoặc kéo trên mặt hồ để tạo sóng khúc xạ và ánh sáng giao thoa',
  },
  fluidInk: {
    stageLabel: 'Nền mực lỏng chảy mượt trong nước tối tương tác bằng chuột',
    injectBtn: 'Bơm luồng mực',
    paletteCobalt: 'Xanh Cobalt',
    paletteObsidian: 'Tím Indigo',
    paletteEmerald: 'Lục Thủy',
    hint: 'Rê hoặc vuốt chuột để khuấy dải mực màu trôi nổi trong làn nước sâu',
  },
}

const en: typeof vi = {
  sandGlobe: {
    stageLabel: 'Interactive 3D sand particle Earth globe',
    disperse: 'Scatter sand',
    paletteGold: 'Gold sand',
    paletteViolet: 'Violet sand',
    paletteEarth: 'True Earth',
    focusVn: 'Focus SE Asia',
    hint: 'Drag to orbit 360° with inertia · scatter grains in 3D and watch Earth reform',
  },
  glyphCube: {
    stageLabel: 'Isometric 3D dot cube morphing into glyphs and digits on hover',
    modeSymbols: 'Symbols (#@%*)',
    modeNumbers: 'Digits (0-9)',
    modeBinary: 'Binary (01)',
    pulse: 'Sweep pulse',
    hint: 'Move across all three isometric faces to morph dots into symbols or digits',
  },
  pondRipple: {
    stageLabel: 'Realistic still pond water surface with physical wave refraction',
    dropBtn: 'Drop water',
    rainOn: 'Light rain: On',
    rainOff: 'Light rain: Off',
    clearBtn: 'Calm surface',
    hint: 'Tap or drag across the pond to cast refracted ripples and specular caustics',
  },
  fluidInk: {
    stageLabel: 'Interactive floating silk fluid ink ribbon in deep water',
    injectBtn: 'Inject ink',
    paletteCobalt: 'Cobalt Blue',
    paletteObsidian: 'Deep Indigo',
    paletteEmerald: 'Abyss Teal',
    hint: 'Glide or drag across the dark liquid to swirl floating ribbons of silk ink',
  },
}

export const wave1ProRuntime = { vi, en }
