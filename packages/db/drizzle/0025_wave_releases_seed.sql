-- Release ledger for the 12 components that were published without one, so
-- `GET /r/:slug.json` answered "Component release not found". Rows that already
-- exist (including admin edits to a component) are left as they are.
-- On a blank database the fixed created_at keeps the earlier seeds first in the
-- catalog, which lists newest first.
INSERT INTO components (
  id, slug, name, description, category, tags, latest_version, is_published, access_tier, created_at
)
VALUES
  ('7a3d9c54-2e1b-4f86-9a42-6e10b7d24c99', 'rotary-knob', 'Rotary Detent Knob',
   'Núm vặn cơ học có khấc dừng, lò xo đàn hồi mượt, lưu 3 kênh và âm thanh khấc.',
   'react-component', ARRAY['dial', 'audio', 'knob', 'spring'], '1.0.0', true, 'pro', '2026-01-01T00:00:00Z'),
  ('9e6b1d42-4c7a-4a95-b318-8c25f4e13daa', 'hold-to-confirm', 'Hold-to-Confirm Detent',
   'Nút giữ xác nhận với vòng tiến trình SVG, quét màu clip-path và âm thanh nạp chốt.',
   'react-component', ARRAY['button', 'safety', 'audio', 'confirm'], '1.0.0', true, 'free', '2026-01-01T00:00:00Z'),
  ('4a7e2b91-6c3d-4f18-8b25-9d14e6a32f11', 'live-order-book', 'Live Order Book',
   'Bảng độ sâu thị trường chuẩn sàn giao dịch cho các cặp LUVA/USD, BTC/USD, ETH/USD: thanh thanh khoản Bid/Ask tự giãn mượt, đo tỷ lệ mua bán, đổi bước giá 1x/5x/10x và tự ngủ khi ẩn tab.',
   'react-component', ARRAY['stocks', 'orderbook', 'finance', 'trading'], '1.0.0', true, 'pro', '2026-01-01T00:00:00Z'),
  ('6c8d3f14-9a2e-4b75-a163-2e78b4c91d22', 'spring-file-stack', 'Spring File Stack',
   'Xếp lớp 4 bộ hồ sơ chất liệu khác nhau với tai đánh dấu thực tế. Rê chuột để bung quạt theo cung lò xo, bấm bất kỳ thẻ nào để nhảy lên đầu hoặc kéo ngang lật vòng mượt mà trên cả desktop và mobile.',
   'animation', ARRAY['stack', 'cards', 'spring', 'folder'], '1.0.0', true, 'free', '2026-01-01T00:00:00Z'),
  ('4f8d2c19-7a3e-4b61-9c24-8e15a0f73b11', 'sand-earth-globe', '3D Sand Earth Globe',
   'Dựng bản đồ các châu lục thật trên mặt cầu 3D từ hơn 1.800 hạt cát sáng trên nền không gian sâu. Kéo xoay 360 độ theo quán tính, đổi bảng màu hoặc thổi cát bung ra rồi tụ lại đúng đường bờ biển.',
   'animation', ARRAY['earth', 'globe', 'sand', '3d'], '1.0.0', true, 'pro', '2026-01-01T00:00:00Z'),
  ('91c6e4a2-5b8d-4f10-8e37-2d49c6a81f22', 'glyph-morph-cube', 'Glyph Morph 3D Cube',
   'Khối lập phương isometric dựng từ lưới chấm chính xác trên cả 3 mặt sáng tối. Rê trỏ chuột để tạo vùng biến hình mượt từ hạt dot sang ký tự đặc biệt (#@%*), chữ số (0-9) hoặc nhị phân (01).',
   'animation', ARRAY['cube', 'matrix', 'glyph', 'hover'], '1.0.0', true, 'pro', '2026-01-01T00:00:00Z'),
  ('62a4b9d1-3e7f-4c82-a516-7b30e1d94c33', 'still-pond-ripple', 'Still Pond Water Ripple',
   'Mô phỏng vật lý chiều cao mặt nước thời gian thực trên nền đáy sỏi tối giản. Chạm hoặc vuốt tay tạo giọt nước và sóng giao thoa khúc xạ ánh sáng chân thực, tự ngủ về 0% CPU khi mặt hồ phẳng lặng.',
   'animation', ARRAY['water', 'ripple', 'physics', 'refraction'], '1.0.0', true, 'pro', '2026-01-01T00:00:00Z'),
  ('7d25f1e8-4c9a-41b3-b682-3f94a2e65d44', 'fluid-ink-ribbon', 'Fluid Ink Ribbon',
   'Hiệu ứng nền mực lỏng chuyển động kiểu lụa xanh Cobalt trong nước tối bằng GLSL domain-warped shader (kèm fallback Canvas2D). Rê chuột hoặc bơm áp suất để khuấy các dải mực uốn lượn tự nhiên.',
   'animation', ARRAY['shader', 'fluid', 'ink', 'webgl'], '1.0.0', true, 'pro', '2026-01-01T00:00:00Z'),
  ('3b7e8a45-2d6c-49f1-84a3-9c12b5e76e55', 'mono-color-curtain', 'Mono Color Curtain',
   'Thanh gạt chuyển sắc độ theo thời gian thực giữa ảnh trắng đen tương phản cao và ảnh màu rực rỡ. Hỗ trợ kéo chuột, chạm mobile, mốc snap 15/50/85% và phím mũi tên.',
   'animation', ARRAY['compare', 'curtain', 'editorial', 'photo'], '1.0.0', true, 'free', '2026-01-01T00:00:00Z'),
  ('8a1c3f67-9e4b-4d28-b735-5a81c3f47f66', 'kinetic-otp-vault', 'Kinetic OTP Vault',
   'Trải nghiệm nhập OTP cao cấp: nhảy ô mượt, dán 6 số tức thì, bật sóng nâng từng ô kèm hợp âm mở chốt khi nhập đúng 123456, hoặc quét tia đỏ xóa mã theo lò xo khi nhập sai.',
   'react-component', ARRAY['otp', 'auth', 'passcode', 'input'], '1.0.0', true, 'free', '2026-01-01T00:00:00Z'),
  ('5e9b2d34-6f1a-48c7-91e4-6b23d8a58a77', 'tactile-controls', 'Tactile Switch Studio',
   'Bộ sưu tập 4 công tắc ON/OFF tương tác vật lý dành riêng cho giao diện thực chiến: công tắc trượt nhôm Braun kèm LED, công tắc bập bênh 3D I/O, nút gạt Sáng/Tối và cầu dao khóa an toàn kèm âm click cơ học.',
   'react-component', ARRAY['switch', 'toggle', 'rocker', 'micro-ui'], '1.0.0', true, 'free', '2026-01-01T00:00:00Z'),
  ('2c4f9a81-8b3d-4e52-a719-4d60e2f19b88', 'sculpted-buttons', 'Sculpted Button Studio',
   'Khay mẫu 6 kiểu button thực chiến cho mọi giao diện: phím CNC có độ lún vật lý 3D, nút hút từ tính theo chuột, nút viền ánh sáng trượt cạnh, nút mực loang từ điểm chạm, nút chuyển trạng thái tải và nút cuộn chữ 2 tầng.',
   'react-component', ARRAY['button', 'magnetic', 'micro-ui', 'cnc'], '1.0.0', true, 'free', '2026-01-01T00:00:00Z')
ON CONFLICT DO NOTHING;
--> statement-breakpoint

INSERT INTO component_releases (component_id, version)
SELECT components.id, expected.version
FROM (VALUES
  ('rotary-knob', '1.0.0'),
  ('hold-to-confirm', '1.0.0'),
  ('live-order-book', '1.0.0'),
  ('spring-file-stack', '1.0.0'),
  ('sand-earth-globe', '1.0.0'),
  ('glyph-morph-cube', '1.0.0'),
  ('still-pond-ripple', '1.0.0'),
  ('fluid-ink-ribbon', '1.0.0'),
  ('mono-color-curtain', '1.0.0'),
  ('kinetic-otp-vault', '1.0.0'),
  ('tactile-controls', '1.0.0'),
  ('sculpted-buttons', '1.0.0')
) AS expected(slug, version)
JOIN components ON components.slug = expected.slug
ON CONFLICT (component_id, version) DO NOTHING;
--> statement-breakpoint

INSERT INTO component_release_files (release_id, path, checksum_sha256)
SELECT release.id, expected.path, expected.checksum_sha256
FROM (VALUES
  ('rotary-knob', '1.0.0', 'rotary-knob-dial.tsx', '81215309ac16211a69816920f995dac775228609a82d70fda581625a2b7ef660'),
  ('rotary-knob', '1.0.0', 'rotary-knob-labels.ts', '51ebb77ec7a026a2253fb39c8776a44c9e1033d98064494afd16e8c33b55cede'),
  ('rotary-knob', '1.0.0', 'rotary-knob-math.ts', 'cbe154facca0e8a72df2927804331515e39e4d59f33102c687bf4c0f8a97877d'),
  ('rotary-knob', '1.0.0', 'rotary-knob-panel.tsx', 'e7f4a92af787ef1e7417e1a4bd85b98999b3a6d587a029f8e0e1a046d1e1f4e8'),
  ('rotary-knob', '1.0.0', 'rotary-knob.tsx', '4a4ef59cb27b7ab33173d07dee488b4f124b14f53a5e9139bd70dbd8385f23d3'),
  ('hold-to-confirm', '1.0.0', 'hold-confirm-audio.ts', 'fd8a4ec41fcc709302fbda6e5538f325a385fb2bda9a49b1a24b84c538b3d972'),
  ('hold-to-confirm', '1.0.0', 'hold-confirm-button.tsx', 'd344082147c30b08bd66cab61900163a3ad75683aa5ef57106fa4102705143ef'),
  ('hold-to-confirm', '1.0.0', 'hold-to-confirm.tsx', 'c6e09dab5baf77f0b8abea9fd7c6ae92b8dc8071f7a87f5b532744bb53113e77'),
  ('live-order-book', '1.0.0', 'live-order-book.tsx', 'd0a75c4ce7cc3951ff790bdbed5d2b3afe57f2d3e8c139cc130be8c50478ac69'),
  ('live-order-book', '1.0.0', 'order-book-engine.ts', '41b6771f5f79ba2cfc104586ab4e88ac0ef78873b4ebc39c2b9c3ecfafc07128'),
  ('live-order-book', '1.0.0', 'order-book-labels.ts', '82723b62ec0f3101d11c87a434048b30c4e556e767942fb7210f838b56d5f257'),
  ('live-order-book', '1.0.0', 'order-book-rows.tsx', '63fd4150729655ad8e4edb33fabdffa658a0b33eeec6b416aa8bab1f177f9596'),
  ('spring-file-stack', '1.0.0', 'file-stack-card.tsx', '236af1b7fc2a65ea6d988c85d27a878c6815e015af4a9a99d9dd38fd4f1992a0'),
  ('spring-file-stack', '1.0.0', 'file-stack-math.ts', 'f1d5bfc261fa33ed3b1800f29da1f4133961b78b9d0ff45f1bf08d00b1b3bcf5'),
  ('spring-file-stack', '1.0.0', 'spring-file-stack.tsx', '40389042ccea371d45305087c61940f4f42f6e3ee7d66f705fca655a59d08419'),
  ('spring-file-stack', '1.0.0', 'spring-stack-labels.ts', '4361a993a6e35f4a54fff54133017c9146fecc0a89948d45c1e46b3db0a4b20d'),
  ('sand-earth-globe', '1.0.0', 'earth-landmass.ts', '2c338fa70f7131b53b016c782975c7b9dcd85ff11cd74b827b86c2cc40131ba7'),
  ('sand-earth-globe', '1.0.0', 'sand-earth-draw.ts', 'e1545835fb62ef9b91ea6a405f38eb805121d54683235f4ff0de9f6fbfc70aec'),
  ('sand-earth-globe', '1.0.0', 'sand-earth-globe.tsx', 'f96e59cce6f4e1dcaa37ea92234ac71c3370a4c0ff5e5b266b42c7fc8deec7d1'),
  ('sand-earth-globe', '1.0.0', 'sand-earth-labels.ts', '9def348421f120add4eaa70c26d1859f6d3e9b7d19e7446bb1ca58568ed9e5db'),
  ('glyph-morph-cube', '1.0.0', 'glyph-cube-draw.ts', '16398e7225130d033911ecfa3bf8a54ec0e94cc73e0dcbbb78f497cd9b59757f'),
  ('glyph-morph-cube', '1.0.0', 'glyph-cube-geometry.ts', '55cb1aafbce325f023139e50428e4584d349ce029add1ee12c85bc5ee683648a'),
  ('glyph-morph-cube', '1.0.0', 'glyph-cube-labels.ts', '389690cc3e39a16a73ec7ee9b784b65334c7da59220a4bd4201bac347a712e4e'),
  ('glyph-morph-cube', '1.0.0', 'glyph-morph-cube.tsx', 'b7bdb25ffcdc402f04c193f3c0652a0b9953398cdfc57bfe95b8c12fb841e18b'),
  ('still-pond-ripple', '1.0.0', 'pond-ripple-labels.ts', '13e6ec32950161af922d76f0f679f27601b3f8f47a92ba7c61fd39d91bd8029b'),
  ('still-pond-ripple', '1.0.0', 'pond-wave-engine.ts', 'e4442721e93f256b6a390b1cf9af3198f9910ec4efebfeb9d47546c10e3c68f0'),
  ('still-pond-ripple', '1.0.0', 'still-pond-ripple.tsx', '7e2428e381352bd7b6c2e94ac596db89aea6ae9894d2948bb05281f7c57d4f71'),
  ('fluid-ink-ribbon', '1.0.0', 'fluid-ink-glsl.ts', 'e619c6c0ff1d2dd19110d4ba7c7cb65a107126fd01d58901e260ee2dfcbbfb90'),
  ('fluid-ink-ribbon', '1.0.0', 'fluid-ink-labels.ts', 'deaad839be2324f851f58c225d489e8563c562c21f145d7956ea1469c9458ac0'),
  ('fluid-ink-ribbon', '1.0.0', 'fluid-ink-ribbon.tsx', '59552f92c9d9de159d80254e10186a0f53b58641b78064eca9ec96102696a7fb'),
  ('fluid-ink-ribbon', '1.0.0', 'fluid-ink-shader.ts', '17bf4f3ade841f57a0304443db9af1d4284d805cbe4377ef7e1d7dfc3edabedf'),
  ('mono-color-curtain', '1.0.0', 'mono-color-curtain.tsx', '30f248e90d8c528d07719e4e8d87505d68c62308851f7209d0b20cd0a1aea3b1'),
  ('mono-color-curtain', '1.0.0', 'mono-curtain-art.tsx', '95c0fd593756094ca1a1a932f275106580a8f6f84a66c97b21dbc8f06f6619d9'),
  ('kinetic-otp-vault', '1.0.0', 'kinetic-otp-vault.tsx', 'f8a933ed5210d7b83f56716339887bf9a549bc137a92c2e3f5bb86301d829432'),
  ('kinetic-otp-vault', '1.0.0', 'otp-vault-audio.ts', '63fc12e34b4eb9e69bbb4024330ab9f267d66889b804e2ae56fb97465adf384c'),
  ('kinetic-otp-vault', '1.0.0', 'otp-vault-parts.tsx', 'e223a43ac31b756dd5048a5d22acda2fff264a3ac04663527e69af5fac30cde2'),
  ('tactile-controls', '1.0.0', 'tactile-controls.tsx', '1e8040d9f45c673a2b975221689389b0cb5d50ba7f7ec7ef591d6409621c5492'),
  ('tactile-controls', '1.0.0', 'tactile-switch.tsx', 'b678e60756bebf08fbf84c89611a4fe4b3120d130d599039f5ddf9550175f798'),
  ('sculpted-buttons', '1.0.0', 'sculpted-button-items.tsx', 'c966b191348baa69b604c6d94a5e4a9c583f92a0bfce543bf70921140d570dd6'),
  ('sculpted-buttons', '1.0.0', 'sculpted-button-motion.tsx', '7cdc1512db4ca39aaa67eadca09e234a119a59a37cfa72554af985fa63f15474'),
  ('sculpted-buttons', '1.0.0', 'sculpted-buttons.tsx', '0c632ad2622a91456795cb06e4b1a513f3d4109665352114e4cc3cd7d222aa7a')
) AS expected(slug, version, path, checksum_sha256)
JOIN components ON components.slug = expected.slug
JOIN component_releases AS release
  ON release.component_id = components.id AND release.version = expected.version
ON CONFLICT (release_id, path) DO NOTHING;
