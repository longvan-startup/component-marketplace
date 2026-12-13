DO $$
DECLARE
  conflict_count bigint;
BEGIN
  WITH expected_components (
    id, slug, name, description, category, tags, latest_version, is_published,
    price_amount_minor, price_currency, requires_payment_for_update, access_tier, author_id
  ) AS (
    VALUES
      ('5bfbe3a3-c6df-47bb-8eb5-31d0884b9ec9'::uuid, 'vernier-ruler', 'Tactile Vernier Ruler',
       'Thước đo quang học mô phỏng vòng xoay ống kính máy ảnh bằng nhôm phay. Kéo ngang hoặc cuộn chuột để trượt theo đà quán tính kèm vạch phóng đại dưới kim đỏ và âm click cơ học 2ms.',
       'animation'::catalog_category, ARRAY['ruler', 'physics', 'odometer', 'dial']::varchar(40)[],
       '1.0.0', true, NULL::integer, NULL::varchar, false, 'pro'::component_access_tier, NULL::uuid),
      ('88b3a2f1-2a77-4d28-a4b0-24b5f6a7ba44'::uuid, 'paper-fold', 'Paper Fold Sheet',
       'Phiếu chi tiết bằng giấy ngà gấp ba nếp thật trên không gian 3D. Kéo trực tiếp mép dưới lên hoặc xuống để cảm nhận độ tối mặt giấy thay đổi theo góc gập (Lambertian shading).',
       'react-component'::catalog_category, ARRAY['paper', '3d', 'origami', 'receipt']::varchar(40)[],
       '1.0.0', true, NULL::integer, NULL::varchar, false, 'pro'::component_access_tier, NULL::uuid),
      ('d8fdb50e-3871-4e02-a61a-18b6ec42ab9a'::uuid, 'vinyl-sleeve', 'Vinyl Sleeve Player',
       'Lấy cảm hứng từ máy nghe đĩa Braun của Dieter Rams: rê vào từng bìa giấy để kéo đĩa than trượt lên, bấm để đặt lên mâm quay nhôm phay kèm cần kim xoay mượt.',
       'animation'::catalog_category, ARRAY['vinyl', 'audio', 'braun', 'interaction']::varchar(40)[],
       '1.0.0', true, NULL::integer, NULL::varchar, false, 'pro'::component_access_tier, NULL::uuid),
      ('c58516cb-06b7-4797-9b85-36d9adf9d64c'::uuid, 'command-vault', 'Kinetic Command Vault',
       'Thanh cài lệnh cho lập trình viên với nền than chì tối giản: trượt gạch chân chuyển bun/pnpm/npm/yarn, giải mã riêng phần tiền tố lệnh và giữ nút để tạm thời gỡ mờ token.',
       'tool'::catalog_category, ARRAY['cli', 'clipboard', 'token', 'terminal']::varchar(40)[],
       '1.0.0', true, NULL::integer, NULL::varchar, false, 'free'::component_access_tier, NULL::uuid),
      ('2a9c0b1d-ee33-45c8-87b2-9d1a1b0a72f0'::uuid, 'split-flap', 'Split-Flap Board',
       'Bảng hiển thị trạng thái bằng các lá thép đen nhám xẻ đôi bản lề giữa. Chuyển preset hoặc nhập dòng chữ bất kỳ để từng nửa lá trên lật 3D theo dây chuyền mượt mà.',
       'tool'::catalog_category, ARRAY['split-flap', 'typography', 'mechanical', 'board']::varchar(40)[],
       '1.0.0', true, NULL::integer, NULL::varchar, false, 'pro'::component_access_tier, NULL::uuid),
      ('9f4d7e12-51bc-4a8e-9b22-6e83a10c54d1'::uuid, 'market-candle-chart', 'Market Candle Chart',
       'Biểu đồ tài chính chuẩn bàn giao dịch trên nền đen nhám: vẽ nến Nhật cùng cột khối lượng bằng Canvas Retina 2x, rê chuột soi từng mốc OHLCV, đổi khung 1D/1W/1M/1Y và tự ngủ khi ẩn tab.',
       'react-component'::catalog_category, ARRAY['stocks', 'candlestick', 'finance', 'chart']::varchar(40)[],
       '1.0.0', true, NULL::integer, NULL::varchar, false, 'pro'::component_access_tier, NULL::uuid),
      ('3c18e6b4-9d2a-4f7c-80e5-1b94f72a83e9'::uuid, 'metallic-card', 'Metallic Identity Card',
       'Thẻ vật lý 3D chuyển đổi giữa Titanium đen nhám, thẻ ID Studio và Private Gold. Rê chuột nghiêng theo lò xo quán tính kèm ánh kim loại bắt sáng, bấm lật 180 độ và giữ nút để soi CVV.',
       'animation'::catalog_category, ARRAY['card', 'bank', 'id', '3d']::varchar(40)[],
       '1.0.0', true, NULL::integer, NULL::varchar, false, 'pro'::component_access_tier, NULL::uuid)
  ),
  conflicts AS (
    SELECT expected.slug
    FROM expected_components AS expected
    LEFT JOIN components AS existing_slug ON existing_slug.slug = expected.slug
    LEFT JOIN components AS existing_id ON existing_id.id = expected.id
    WHERE (
      existing_slug.id IS NOT NULL AND (
        existing_slug.name IS DISTINCT FROM expected.name OR
        existing_slug.description IS DISTINCT FROM expected.description OR
        existing_slug.category IS DISTINCT FROM expected.category OR
        existing_slug.tags IS DISTINCT FROM expected.tags OR
        existing_slug.latest_version IS DISTINCT FROM expected.latest_version OR
        existing_slug.is_published IS DISTINCT FROM expected.is_published OR
        existing_slug.price_amount_minor IS DISTINCT FROM expected.price_amount_minor OR
        existing_slug.price_currency IS DISTINCT FROM expected.price_currency OR
        existing_slug.requires_payment_for_update IS DISTINCT FROM expected.requires_payment_for_update OR
        existing_slug.access_tier IS DISTINCT FROM expected.access_tier OR
        existing_slug.author_id IS DISTINCT FROM expected.author_id
      )
    ) OR (
      existing_id.id IS NOT NULL AND existing_id.slug IS DISTINCT FROM expected.slug
    )
  )
  SELECT count(*) INTO conflict_count FROM conflicts;

  IF conflict_count > 0 THEN
    RAISE EXCEPTION 'craft catalog seed preflight failed (% conflicting component rows)', conflict_count;
  END IF;

  WITH expected_files (slug, version, path, checksum_sha256) AS (
    VALUES
      ('vernier-ruler', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
      ('vernier-ruler', '1.0.0', 'README.md', 'dec33841db3b717a5673a94fdb0c2c1bd30f8935a0865a7d948b755d72d271bc'),
      ('vernier-ruler', '1.0.0', 'frame-loop.ts', '838652b544fce361dcb7acb85ce242b43e9a49e4dcce617b3672f19244f26825'),
      ('vernier-ruler', '1.0.0', 'vernier-draw.ts', 'da0f5c5c13230ffff017a1848a0847dd67c8d81b00bf85cea88879744e107281'),
      ('vernier-ruler', '1.0.0', 'vernier-odometer.tsx', '5a3557824435224fbae4f68bdb05b29cb171a618c1c05cd969394fca33c50ab6'),
      ('vernier-ruler', '1.0.0', 'vernier-physics.ts', 'e3e7bbe3f8eeeb4fcd0eabfc46e41d258f1d8b083ca0321011523dc53757c936'),
      ('vernier-ruler', '1.0.0', 'vernier-ruler.tsx', '207a3bab54972cfe7514b5986c2a3d856d5c6a47cd67ffee79180e7f65d1d801'),
      ('paper-fold', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
      ('paper-fold', '1.0.0', 'README.md', '35499f748e4b2ef622711506af1aef7606c2ef0e4c145e54ea41ba4066ee586e'),
      ('paper-fold', '1.0.0', 'frame-loop.ts', '838652b544fce361dcb7acb85ce242b43e9a49e4dcce617b3672f19244f26825'),
      ('paper-fold', '1.0.0', 'paper-fold.tsx', 'a9b39ffc83ed1b586d8a636d645f8a8ff2eb8d1cbc55ffadbc80caaa741cea9c'),
      ('vinyl-sleeve', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
      ('vinyl-sleeve', '1.0.0', 'README.md', 'd56fde7ecb011c48bb5bbc5ecbda432c04edb9b8c0d7533af316c1425bfcd8ad'),
      ('vinyl-sleeve', '1.0.0', 'frame-loop.ts', '838652b544fce361dcb7acb85ce242b43e9a49e4dcce617b3672f19244f26825'),
      ('vinyl-sleeve', '1.0.0', 'vinyl-audio-sfx.ts', '4b1b2550584cd2cf8c49064ad05e982a725724463dfb8d0c62e5d52d30baf255'),
      ('vinyl-sleeve', '1.0.0', 'vinyl-audio-tracks.ts', '0793e912730163a8f6fc9f666b8a6b796f98ea6714c4a8467c8016e5cf6e6d55'),
      ('vinyl-sleeve', '1.0.0', 'vinyl-audio.ts', '520bb8bdd87cb275b0b901819041e0446afe3e9a07baced47bb9f720f4804451'),
      ('vinyl-sleeve', '1.0.0', 'vinyl-parts.tsx', '9d4fdd4c2320a8b4056e2df52fa9de1d0fbafe3b1a8098aa2f6cff72c94cee7f'),
      ('vinyl-sleeve', '1.0.0', 'vinyl-sleeve-art.tsx', '4087639dd8fae89bf4565d44603d6132fdd106a990a6ad2179b1b79227e2b8b0'),
      ('vinyl-sleeve', '1.0.0', 'vinyl-sleeve-data.ts', '832007a845708758b969a14756bf63ef646898dae47daa1d766cb99088e3b9a4'),
      ('vinyl-sleeve', '1.0.0', 'vinyl-sleeve.tsx', '39574d119716bdbf263c04e8fe94a69caf6ab580ba9e1ced25f9915950ad0beb'),
      ('command-vault', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
      ('command-vault', '1.0.0', 'README.md', '1dd1ca39cd40e058b7739766fc1990a38e0b41b513437846a0dac5246ca2a9c5'),
      ('command-vault', '1.0.0', 'command-vault-data.ts', '0fc281b68fb3c500535590a040c2fd01a2047f211285ba6b814f59d193669212'),
      ('command-vault', '1.0.0', 'command-vault.tsx', '6a97799b2b0fd8e9523e5bfa49d2b2b1d0c7eea7b6a760faca346c0283088bfb'),
      ('command-vault', '1.0.0', 'frame-loop.ts', '838652b544fce361dcb7acb85ce242b43e9a49e4dcce617b3672f19244f26825'),
      ('split-flap', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
      ('split-flap', '1.0.0', 'README.md', '6a3e0fa6dd956cb9f94b0e2ab959f01b80d2674656ffac425a698b87d684e4b6'),
      ('split-flap', '1.0.0', 'frame-loop.ts', '838652b544fce361dcb7acb85ce242b43e9a49e4dcce617b3672f19244f26825'),
      ('split-flap', '1.0.0', 'split-flap-engine.ts', '9895f3ca04abf0564975fc6be97efb073f242f09cebe2cc2e1c2a80923e5861a'),
      ('split-flap', '1.0.0', 'split-flap.tsx', 'ff9e0a5ecb8c0a7428740a062d0c3b482135799da351369dccd51bcff58bf203'),
      ('market-candle-chart', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
      ('market-candle-chart', '1.0.0', 'README.md', 'd41a8c9048e8c76f4ab1cd32e19ba60cf67c8c3dbd5b2308a1dfb05a30888373'),
      ('market-candle-chart', '1.0.0', 'frame-loop.ts', '838652b544fce361dcb7acb85ce242b43e9a49e4dcce617b3672f19244f26825'),
      ('market-candle-chart', '1.0.0', 'market-candle-data.ts', '5bac13479341edb5114b5a4e6e4341ce2c0f93d66f815fc37582955b2d29af3b'),
      ('market-candle-chart', '1.0.0', 'market-candle-draw.ts', 'a855cfc9c499ed91a0f1f46d868784d810d918150b13be6b67777f05949d3144'),
      ('market-candle-chart', '1.0.0', 'market-candle-header.tsx', 'f937269421016567b4f9221d8a796d044bfd4f3da09ecf721e374e74ee6f5247'),
      ('market-candle-chart', '1.0.0', 'market-candle.tsx', 'eeba30b4b45df5ccb4006f510288630d01bef6ed8566d6011cea33e795b79fe7'),
      ('metallic-card', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
      ('metallic-card', '1.0.0', 'README.md', 'bca61ef0bbe8eaa2a50ce45aec40d20e6b72338f64747013d2c6bc4d042c92c1'),
      ('metallic-card', '1.0.0', 'frame-loop.ts', '838652b544fce361dcb7acb85ce242b43e9a49e4dcce617b3672f19244f26825'),
      ('metallic-card', '1.0.0', 'metallic-card-back.tsx', '8054b4f409815bbbf10a72372a2bc9e849ac0ac3b4b95054158efbc810a6e31a'),
      ('metallic-card', '1.0.0', 'metallic-card-data.ts', 'd38e184ec24178b92df78552a4b41f4b07abe3f23075f2823e39acf34ec982d1'),
      ('metallic-card', '1.0.0', 'metallic-card-front.tsx', 'fa070109324505b68149c1c10a426f5f7e1b465c5615d38d1568a49ccb071de2'),
      ('metallic-card', '1.0.0', 'metallic-card.tsx', '3e2e6a6b2189eb7caaf028aec9d9e1e5e7bb03c61dbfe8ebad6e9ef1cab8abec'),
      ('glass-bubble', '1.1.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
      ('glass-bubble', '1.1.0', 'README.md', 'e9e7bffd19b11f64cd3fa1b1b05209b3dac0a4f33721af8f34b4f1d90074728b'),
      ('glass-bubble', '1.1.0', 'THIRD_PARTY.md', '92b13bb55041aae6790aaecb7a2bb25ac21338249cdfd1ec99e6e31ee2d5a6fc'),
      ('glass-bubble', '1.1.0', 'glass-bubble.css', '0542fc4dd869aec44c71c6dc7af5a848bca44f06e9c5dcd615fee25e02bab8ba'),
      ('glass-bubble', '1.1.0', 'glass-bubble.tsx', '318dca6544a93302f98ba11a12adfe7ae99e0ef2bc3819a7ffb7fa4626f99843'),
      ('glass-bubble', '1.1.0', 'glass-lens-map.ts', 'b6edc87e61a5ac8673141b66534dc2413c3e6af750ee8c1bab542e1f87eff395'),
      ('glass-bubble', '1.1.0', 'use-glass-bubble-position.ts', '4d616b3d23eee89121494855d4f142eaf2d79eb5a3c3749c80461b0c01e33828')
  ),
  existing_releases AS (
    SELECT DISTINCT component.slug, release.version
    FROM expected_files AS expected
    JOIN components AS component ON component.slug = expected.slug
    JOIN component_releases AS release
      ON release.component_id = component.id AND release.version = expected.version
  ),
  actual_files AS (
    SELECT existing.slug, existing.version, files.path::text, files.checksum_sha256::text
    FROM existing_releases AS existing
    JOIN components AS component ON component.slug = existing.slug
    JOIN component_releases AS release
      ON release.component_id = component.id AND release.version = existing.version
    JOIN component_release_files AS files ON files.release_id = release.id
  ),
  conflicting_files AS (
    (
      SELECT expected.slug, expected.version, expected.path, expected.checksum_sha256
      FROM expected_files AS expected
      JOIN existing_releases AS existing USING (slug, version)
      EXCEPT
      SELECT * FROM actual_files
    )
    UNION ALL
    (
      SELECT * FROM actual_files
      EXCEPT
      SELECT slug, version, path, checksum_sha256 FROM expected_files
    )
  )
  SELECT count(*) INTO conflict_count FROM conflicting_files;

  IF conflict_count > 0 THEN
    RAISE EXCEPTION 'craft release preflight failed (% conflicting release files)', conflict_count;
  END IF;
END
$$;
--> statement-breakpoint

INSERT INTO components (
  id, slug, name, description, category, tags, latest_version, is_published,
  price_amount_minor, price_currency, requires_payment_for_update, access_tier, author_id
)
VALUES
  ('5bfbe3a3-c6df-47bb-8eb5-31d0884b9ec9', 'vernier-ruler', 'Tactile Vernier Ruler',
   'Thước đo quang học mô phỏng vòng xoay ống kính máy ảnh bằng nhôm phay. Kéo ngang hoặc cuộn chuột để trượt theo đà quán tính kèm vạch phóng đại dưới kim đỏ và âm click cơ học 2ms.',
   'animation', ARRAY['ruler', 'physics', 'odometer', 'dial'], '1.0.0', true,
   NULL, NULL, false, 'pro', NULL),
  ('88b3a2f1-2a77-4d28-a4b0-24b5f6a7ba44', 'paper-fold', 'Paper Fold Sheet',
   'Phiếu chi tiết bằng giấy ngà gấp ba nếp thật trên không gian 3D. Kéo trực tiếp mép dưới lên hoặc xuống để cảm nhận độ tối mặt giấy thay đổi theo góc gập (Lambertian shading).',
   'react-component', ARRAY['paper', '3d', 'origami', 'receipt'], '1.0.0', true,
   NULL, NULL, false, 'pro', NULL),
  ('d8fdb50e-3871-4e02-a61a-18b6ec42ab9a', 'vinyl-sleeve', 'Vinyl Sleeve Player',
   'Lấy cảm hứng từ máy nghe đĩa Braun của Dieter Rams: rê vào từng bìa giấy để kéo đĩa than trượt lên, bấm để đặt lên mâm quay nhôm phay kèm cần kim xoay mượt.',
   'animation', ARRAY['vinyl', 'audio', 'braun', 'interaction'], '1.0.0', true,
   NULL, NULL, false, 'pro', NULL),
  ('c58516cb-06b7-4797-9b85-36d9adf9d64c', 'command-vault', 'Kinetic Command Vault',
   'Thanh cài lệnh cho lập trình viên với nền than chì tối giản: trượt gạch chân chuyển bun/pnpm/npm/yarn, giải mã riêng phần tiền tố lệnh và giữ nút để tạm thời gỡ mờ token.',
   'tool', ARRAY['cli', 'clipboard', 'token', 'terminal'], '1.0.0', true,
   NULL, NULL, false, 'free', NULL),
  ('2a9c0b1d-ee33-45c8-87b2-9d1a1b0a72f0', 'split-flap', 'Split-Flap Board',
   'Bảng hiển thị trạng thái bằng các lá thép đen nhám xẻ đôi bản lề giữa. Chuyển preset hoặc nhập dòng chữ bất kỳ để từng nửa lá trên lật 3D theo dây chuyền mượt mà.',
   'tool', ARRAY['split-flap', 'typography', 'mechanical', 'board'], '1.0.0', true,
   NULL, NULL, false, 'pro', NULL),
  ('9f4d7e12-51bc-4a8e-9b22-6e83a10c54d1', 'market-candle-chart', 'Market Candle Chart',
   'Biểu đồ tài chính chuẩn bàn giao dịch trên nền đen nhám: vẽ nến Nhật cùng cột khối lượng bằng Canvas Retina 2x, rê chuột soi từng mốc OHLCV, đổi khung 1D/1W/1M/1Y và tự ngủ khi ẩn tab.',
   'react-component', ARRAY['stocks', 'candlestick', 'finance', 'chart'], '1.0.0', true,
   NULL, NULL, false, 'pro', NULL),
  ('3c18e6b4-9d2a-4f7c-80e5-1b94f72a83e9', 'metallic-card', 'Metallic Identity Card',
   'Thẻ vật lý 3D chuyển đổi giữa Titanium đen nhám, thẻ ID Studio và Private Gold. Rê chuột nghiêng theo lò xo quán tính kèm ánh kim loại bắt sáng, bấm lật 180 độ và giữ nút để soi CVV.',
   'animation', ARRAY['card', 'bank', 'id', '3d'], '1.0.0', true,
   NULL, NULL, false, 'pro', NULL)
ON CONFLICT (slug) DO NOTHING;
--> statement-breakpoint

INSERT INTO component_releases (component_id, version)
SELECT components.id, expected.version
FROM (VALUES
  ('vernier-ruler', '1.0.0'),
  ('paper-fold', '1.0.0'),
  ('vinyl-sleeve', '1.0.0'),
  ('command-vault', '1.0.0'),
  ('split-flap', '1.0.0'),
  ('market-candle-chart', '1.0.0'),
  ('metallic-card', '1.0.0'),
  ('glass-bubble', '1.1.0')
) AS expected(slug, version)
JOIN components ON components.slug = expected.slug
ON CONFLICT (component_id, version) DO NOTHING;
--> statement-breakpoint

INSERT INTO component_release_files (release_id, path, checksum_sha256)
SELECT release.id, expected.path, expected.checksum_sha256
FROM (VALUES
  ('vernier-ruler', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
  ('vernier-ruler', '1.0.0', 'README.md', 'dec33841db3b717a5673a94fdb0c2c1bd30f8935a0865a7d948b755d72d271bc'),
  ('vernier-ruler', '1.0.0', 'frame-loop.ts', '838652b544fce361dcb7acb85ce242b43e9a49e4dcce617b3672f19244f26825'),
  ('vernier-ruler', '1.0.0', 'vernier-draw.ts', 'da0f5c5c13230ffff017a1848a0847dd67c8d81b00bf85cea88879744e107281'),
  ('vernier-ruler', '1.0.0', 'vernier-odometer.tsx', '5a3557824435224fbae4f68bdb05b29cb171a618c1c05cd969394fca33c50ab6'),
  ('vernier-ruler', '1.0.0', 'vernier-physics.ts', 'e3e7bbe3f8eeeb4fcd0eabfc46e41d258f1d8b083ca0321011523dc53757c936'),
  ('vernier-ruler', '1.0.0', 'vernier-ruler.tsx', '207a3bab54972cfe7514b5986c2a3d856d5c6a47cd67ffee79180e7f65d1d801'),
  ('paper-fold', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
  ('paper-fold', '1.0.0', 'README.md', '35499f748e4b2ef622711506af1aef7606c2ef0e4c145e54ea41ba4066ee586e'),
  ('paper-fold', '1.0.0', 'frame-loop.ts', '838652b544fce361dcb7acb85ce242b43e9a49e4dcce617b3672f19244f26825'),
  ('paper-fold', '1.0.0', 'paper-fold.tsx', 'a9b39ffc83ed1b586d8a636d645f8a8ff2eb8d1cbc55ffadbc80caaa741cea9c'),
  ('vinyl-sleeve', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
  ('vinyl-sleeve', '1.0.0', 'README.md', 'd56fde7ecb011c48bb5bbc5ecbda432c04edb9b8c0d7533af316c1425bfcd8ad'),
  ('vinyl-sleeve', '1.0.0', 'frame-loop.ts', '838652b544fce361dcb7acb85ce242b43e9a49e4dcce617b3672f19244f26825'),
  ('vinyl-sleeve', '1.0.0', 'vinyl-audio-sfx.ts', '4b1b2550584cd2cf8c49064ad05e982a725724463dfb8d0c62e5d52d30baf255'),
  ('vinyl-sleeve', '1.0.0', 'vinyl-audio-tracks.ts', '0793e912730163a8f6fc9f666b8a6b796f98ea6714c4a8467c8016e5cf6e6d55'),
  ('vinyl-sleeve', '1.0.0', 'vinyl-audio.ts', '520bb8bdd87cb275b0b901819041e0446afe3e9a07baced47bb9f720f4804451'),
  ('vinyl-sleeve', '1.0.0', 'vinyl-parts.tsx', '9d4fdd4c2320a8b4056e2df52fa9de1d0fbafe3b1a8098aa2f6cff72c94cee7f'),
  ('vinyl-sleeve', '1.0.0', 'vinyl-sleeve-art.tsx', '4087639dd8fae89bf4565d44603d6132fdd106a990a6ad2179b1b79227e2b8b0'),
  ('vinyl-sleeve', '1.0.0', 'vinyl-sleeve-data.ts', '832007a845708758b969a14756bf63ef646898dae47daa1d766cb99088e3b9a4'),
  ('vinyl-sleeve', '1.0.0', 'vinyl-sleeve.tsx', '39574d119716bdbf263c04e8fe94a69caf6ab580ba9e1ced25f9915950ad0beb'),
  ('command-vault', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
  ('command-vault', '1.0.0', 'README.md', '1dd1ca39cd40e058b7739766fc1990a38e0b41b513437846a0dac5246ca2a9c5'),
  ('command-vault', '1.0.0', 'command-vault-data.ts', '0fc281b68fb3c500535590a040c2fd01a2047f211285ba6b814f59d193669212'),
  ('command-vault', '1.0.0', 'command-vault.tsx', '6a97799b2b0fd8e9523e5bfa49d2b2b1d0c7eea7b6a760faca346c0283088bfb'),
  ('command-vault', '1.0.0', 'frame-loop.ts', '838652b544fce361dcb7acb85ce242b43e9a49e4dcce617b3672f19244f26825'),
  ('split-flap', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
  ('split-flap', '1.0.0', 'README.md', '6a3e0fa6dd956cb9f94b0e2ab959f01b80d2674656ffac425a698b87d684e4b6'),
  ('split-flap', '1.0.0', 'frame-loop.ts', '838652b544fce361dcb7acb85ce242b43e9a49e4dcce617b3672f19244f26825'),
  ('split-flap', '1.0.0', 'split-flap-engine.ts', '9895f3ca04abf0564975fc6be97efb073f242f09cebe2cc2e1c2a80923e5861a'),
  ('split-flap', '1.0.0', 'split-flap.tsx', 'ff9e0a5ecb8c0a7428740a062d0c3b482135799da351369dccd51bcff58bf203'),
  ('market-candle-chart', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
  ('market-candle-chart', '1.0.0', 'README.md', 'd41a8c9048e8c76f4ab1cd32e19ba60cf67c8c3dbd5b2308a1dfb05a30888373'),
  ('market-candle-chart', '1.0.0', 'frame-loop.ts', '838652b544fce361dcb7acb85ce242b43e9a49e4dcce617b3672f19244f26825'),
  ('market-candle-chart', '1.0.0', 'market-candle-data.ts', '5bac13479341edb5114b5a4e6e4341ce2c0f93d66f815fc37582955b2d29af3b'),
  ('market-candle-chart', '1.0.0', 'market-candle-draw.ts', 'a855cfc9c499ed91a0f1f46d868784d810d918150b13be6b67777f05949d3144'),
  ('market-candle-chart', '1.0.0', 'market-candle-header.tsx', 'f937269421016567b4f9221d8a796d044bfd4f3da09ecf721e374e74ee6f5247'),
  ('market-candle-chart', '1.0.0', 'market-candle.tsx', 'eeba30b4b45df5ccb4006f510288630d01bef6ed8566d6011cea33e795b79fe7'),
  ('metallic-card', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
  ('metallic-card', '1.0.0', 'README.md', 'bca61ef0bbe8eaa2a50ce45aec40d20e6b72338f64747013d2c6bc4d042c92c1'),
  ('metallic-card', '1.0.0', 'frame-loop.ts', '838652b544fce361dcb7acb85ce242b43e9a49e4dcce617b3672f19244f26825'),
  ('metallic-card', '1.0.0', 'metallic-card-back.tsx', '8054b4f409815bbbf10a72372a2bc9e849ac0ac3b4b95054158efbc810a6e31a'),
  ('metallic-card', '1.0.0', 'metallic-card-data.ts', 'd38e184ec24178b92df78552a4b41f4b07abe3f23075f2823e39acf34ec982d1'),
  ('metallic-card', '1.0.0', 'metallic-card-front.tsx', 'fa070109324505b68149c1c10a426f5f7e1b465c5615d38d1568a49ccb071de2'),
  ('metallic-card', '1.0.0', 'metallic-card.tsx', '3e2e6a6b2189eb7caaf028aec9d9e1e5e7bb03c61dbfe8ebad6e9ef1cab8abec'),
  ('glass-bubble', '1.1.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
  ('glass-bubble', '1.1.0', 'README.md', 'e9e7bffd19b11f64cd3fa1b1b05209b3dac0a4f33721af8f34b4f1d90074728b'),
  ('glass-bubble', '1.1.0', 'THIRD_PARTY.md', '92b13bb55041aae6790aaecb7a2bb25ac21338249cdfd1ec99e6e31ee2d5a6fc'),
  ('glass-bubble', '1.1.0', 'glass-bubble.css', '0542fc4dd869aec44c71c6dc7af5a848bca44f06e9c5dcd615fee25e02bab8ba'),
  ('glass-bubble', '1.1.0', 'glass-bubble.tsx', '318dca6544a93302f98ba11a12adfe7ae99e0ef2bc3819a7ffb7fa4626f99843'),
  ('glass-bubble', '1.1.0', 'glass-lens-map.ts', 'b6edc87e61a5ac8673141b66534dc2413c3e6af750ee8c1bab542e1f87eff395'),
  ('glass-bubble', '1.1.0', 'use-glass-bubble-position.ts', '4d616b3d23eee89121494855d4f142eaf2d79eb5a3c3749c80461b0c01e33828')
) AS expected(slug, version, path, checksum_sha256)
JOIN components ON components.slug = expected.slug
JOIN component_releases AS release
  ON release.component_id = components.id AND release.version = expected.version
ON CONFLICT (release_id, path) DO NOTHING;
--> statement-breakpoint

UPDATE components
SET latest_version = '1.1.0', updated_at = now()
WHERE slug = 'glass-bubble' AND latest_version = '1.0.0';
