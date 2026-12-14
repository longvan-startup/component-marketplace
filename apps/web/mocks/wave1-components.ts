/** Wave 1 mock catalog entries compatible with the shared CatalogComponent contract. */
import type { CatalogItem } from '../features/catalog/catalog-source'

export const WAVE1_COMPONENTS: CatalogItem[] = [
  {
    id: '4f8d2c19-7a3e-4b61-9c24-8e15a0f73b11',
    slug: 'sand-earth-globe',
    name: '3D Sand Earth Globe',
    summary: 'Quả địa cầu Trái Đất 3D bằng hạt cát thật, xoay quán tính và thổi cát bung 3D.',
    description:
      'Dựng bản đồ các châu lục thật trên mặt cầu 3D từ hơn 1.800 hạt cát sáng trên nền không gian sâu. Kéo xoay 360 độ theo quán tính, đổi bảng màu hoặc thổi cát bung ra rồi tụ lại đúng đường bờ biển.',
    category: 'animation',
    tags: ['earth', 'globe', 'sand', '3d'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'pro',
  },
  {
    id: '91c6e4a2-5b8d-4f10-8e37-2d49c6a81f22',
    slug: 'glyph-morph-cube',
    name: 'Glyph Morph 3D Cube',
    summary:
      'Khối lập phương 3D ma trận dot đứng tĩnh, rê chuột biến thành ký tự đặc biệt hoặc chữ số.',
    description:
      'Khối lập phương isometric dựng từ lưới chấm chính xác trên cả 3 mặt sáng tối. Rê trỏ chuột để tạo vùng biến hình mượt từ hạt dot sang ký tự đặc biệt (#@%*), chữ số (0-9) hoặc nhị phân (01).',
    category: 'animation',
    tags: ['cube', 'matrix', 'glyph', 'hover'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'pro',
  },
  {
    id: '62a4b9d1-3e7f-4c82-a516-7b30e1d94c33',
    slug: 'still-pond-ripple',
    name: 'Still Pond Water Ripple',
    summary:
      'Mặt hồ nước tĩnh chân thực mô phỏng phương trình sóng 2D, khúc xạ đáy sỏi và ánh sáng.',
    description:
      'Mô phỏng vật lý chiều cao mặt nước thời gian thực trên nền đáy sỏi tối giản. Chạm hoặc vuốt tay tạo giọt nước và sóng giao thoa khúc xạ ánh sáng chân thực, tự ngủ về 0% CPU khi mặt hồ phẳng lặng.',
    category: 'animation',
    tags: ['water', 'ripple', 'physics', 'refraction'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'pro',
  },
  {
    id: '7d25f1e8-4c9a-41b3-b682-3f94a2e65d44',
    slug: 'fluid-ink-ribbon',
    name: 'Fluid Ink Ribbon',
    summary:
      'Dải mực màu lụa trôi nổi trong nước sâu bằng shader WebGL2 tương tác mượt theo trỏ chuột.',
    description:
      'Hiệu ứng nền mực lỏng chuyển động kiểu lụa xanh Cobalt trong nước tối bằng GLSL domain-warped shader (kèm fallback Canvas2D). Rê chuột hoặc bơm áp suất để khuấy các dải mực uốn lượn tự nhiên.',
    category: 'animation',
    tags: ['shader', 'fluid', 'ink', 'webgl'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'pro',
  },
  {
    id: '3b7e8a45-2d6c-49f1-84a3-9c12b5e76e55',
    slug: 'mono-color-curtain',
    name: 'Mono Color Curtain',
    summary:
      'Màn kéo quang học chuyển mượt giữa ảnh Trắng-Đen film và ảnh Màu thật có lực quán tính.',
    description:
      'Thanh gạt chuyển sắc độ theo thời gian thực giữa ảnh trắng đen tương phản cao và ảnh màu rực rỡ. Hỗ trợ kéo chuột, chạm mobile, mốc snap 15/50/85% và phím mũi tên.',
    category: 'animation',
    tags: ['compare', 'curtain', 'editorial', 'photo'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'free',
  },
  {
    id: '8a1c3f67-9e4b-4d28-b735-5a81c3f47f66',
    slug: 'kinetic-otp-vault',
    name: 'Kinetic OTP Vault',
    summary:
      'Ô nhập mã OTP 6 số có khung focus trượt từ tính, sóng mở khóa và quét laser khi sai mã.',
    description:
      'Trải nghiệm nhập OTP cao cấp: nhảy ô mượt, dán 6 số tức thì, bật sóng nâng từng ô kèm hợp âm mở chốt khi nhập đúng 123456, hoặc quét tia đỏ xóa mã theo lò xo khi nhập sai.',
    category: 'react-component',
    tags: ['otp', 'auth', 'passcode', 'input'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'free',
  },
  {
    id: '5e9b2d34-6f1a-48c7-91e4-6b23d8a58a77',
    slug: 'tactile-controls',
    name: 'Tactile Switch Studio',
    summary:
      'Khay 4 kiểu công tắc tắt mở chế tác: trượt nhôm Braun, bập bênh I/O, gạt Sáng/Tối và cầu dao bảo mật.',
    description:
      'Bộ sưu tập 4 công tắc ON/OFF tương tác vật lý dành riêng cho giao diện thực chiến: công tắc trượt nhôm Braun kèm LED, công tắc bập bênh 3D I/O, nút gạt Sáng/Tối và cầu dao khóa an toàn kèm âm click cơ học.',
    category: 'react-component',
    tags: ['switch', 'toggle', 'rocker', 'micro-ui'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'free',
  },
  {
    id: '2c4f9a81-8b3d-4e52-a719-4d60e2f19b88',
    slug: 'sculpted-buttons',
    name: 'Sculpted Button Studio',
    summary:
      'Bộ sưu tập 6 kiểu nút bấm chế tác: phím cơ CNC, hút từ tính, viền sáng, mực loang, async morph và cuộn chữ.',
    description:
      'Khay mẫu 6 kiểu button thực chiến cho mọi giao diện: phím CNC có độ lún vật lý 3D, nút hút từ tính theo chuột, nút viền ánh sáng trượt cạnh, nút mực loang từ điểm chạm, nút chuyển trạng thái tải và nút cuộn chữ 2 tầng.',
    category: 'react-component',
    tags: ['button', 'magnetic', 'micro-ui', 'cnc'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'free',
  },
  {
    id: '7a3d9c54-2e1b-4f86-9a42-6e10b7d24c99',
    slug: 'rotary-knob',
    name: 'Rotary Detent Knob',
    summary:
      'Núm vặn cơ học nhôm phay có khấc dừng, âm click từng nấc và màn hình LED đo Gain, Filter, Tempo.',
    description:
      'Núm xoay kiểu bàn mixer phòng thu với 24 khấc dừng cơ học quanh cung 270 độ. Hỗ trợ xoay vòng quanh núm, lăn chuột, phím mũi tên, ghi nhớ riêng 3 kênh thông số và phát âm khấc nhẹ chân thực.',
    category: 'react-component',
    tags: ['knob', 'dial', 'audio', 'detent'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'pro',
  },
  {
    id: '9e6b1d42-4c7a-4a95-b318-8c25f4e13daa',
    slug: 'hold-to-confirm',
    name: 'Hold-to-Confirm Detent',
    summary:
      'Nút giữ để xác nhận hành động quan trọng với vòng tiến độ SVG, lớp mực đảo tương phản và bật hồi lò xo.',
    description:
      'Cơ chế khóa an toàn cho thao tác xóa, deploy hay chuyển khoản: nhấn giữ để nạp vòng tròn và thanh mực tương phản theo nhịp tick tăng dần, nhả sớm sẽ bật hồi về 0 và chốt khóa kèm hợp âm khi đầy.',
    category: 'react-component',
    tags: ['confirm', 'hold', 'button', 'safety'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'free',
  },
]
