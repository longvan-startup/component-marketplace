DO $$
DECLARE
  conflict_count bigint;
BEGIN
  WITH expected_components (
    id, slug, name, description, category, tags, latest_version, is_published,
    price_amount_minor, price_currency, requires_payment_for_update, access_tier, author_id
  ) AS (
    VALUES
      ('a8b32562-8a8a-4c39-9c3a-f540dcb8cdb7'::uuid, 'image-accordion', 'Image Accordion',
       'Đặt nhiều ảnh vào một vùng xem gọn. Ảnh đang chọn mở rộng để khách xem chi tiết, các ảnh còn lại thu lại; truyền URL và alt riêng cho từng mục để dùng nội dung của dự án.',
       'animation'::catalog_category, ARRAY['gallery', 'image', 'interaction', 'responsive']::varchar(40)[],
       '1.0.0', true, NULL::integer, NULL::varchar, false, 'free'::component_access_tier, NULL::uuid),
      ('7d3b65dc-bb80-41aa-a1f9-6dfebfa62c11'::uuid, 'stone-skip', 'Stone Skip',
       'Biến thao tác kéo-thả thành một mô phỏng ném đá trên mặt nước. Người dùng chọn hướng và lực bằng cách kéo, còn component tính quỹ đạo, số lần nảy và gợn sóng.',
       'animation'::catalog_category, ARRAY['gesture', 'physics', 'water', 'interaction']::varchar(40)[],
       '1.0.0', true, NULL::integer, NULL::varchar, false, 'free'::component_access_tier, NULL::uuid),
      ('c02ce3b5-33d1-40af-b08c-bdb60c86e6fd'::uuid, 'stacked-bars', 'Stacked Bars',
       'So sánh tỷ lệ các nhóm dữ liệu qua từng mốc trong một biểu đồ cột. Người xem dùng chuột hoặc bàn phím để đọc từng nhóm; dự án truyền dữ liệu thực và chỉnh số cột cùng khoảng cách.',
       'react-component'::catalog_category, ARRAY['chart', 'data', 'interaction']::varchar(40)[],
       '1.0.0', true, NULL::integer, NULL::varchar, false, 'free'::component_access_tier, NULL::uuid),
      ('ea4bb287-8756-48a9-9b46-39782a497e16'::uuid, 'glass-bubble', 'Glass Bubble',
       'Một quả cầu kính làm biến dạng vùng ảnh bên dưới khi được kéo. Đổi kích thước, độ khúc xạ và độ bo góc để phù hợp với ảnh sản phẩm hoặc portfolio.',
       'animation'::catalog_category, ARRAY['glass', 'refraction', 'interaction']::varchar(40)[],
       '1.0.0', true, 0, 'VND', false, 'pro'::component_access_tier, NULL::uuid)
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
    RAISE EXCEPTION 'catalog seed preflight failed (% conflicting component rows)', conflict_count;
  END IF;

  WITH expected_files (slug, version, path, checksum_sha256) AS (
    VALUES
      ('image-accordion', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
      ('image-accordion', '1.0.0', 'README.md', 'f43023c43507a5baf4152d8a7b9ddf29d7bf297ae5662749534238df3622b3ac'),
      ('image-accordion', '1.0.0', 'image-accordion.css', '9c56d9ad4565659fc602122b63068492119e5766516d06cf18eac595d696facc'),
      ('image-accordion', '1.0.0', 'image-accordion.tsx', 'ebad38e0f0f066dea13cf39cb4fee06bb9b3b32f11d2d9606317e03baffeb2c8'),
      ('stone-skip', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
      ('stone-skip', '1.0.0', 'README.md', '5c0e29e6d79294c13c2c6f58812089eff82e8a186a3a59e90f9bf5d5b42209eb'),
      ('stone-skip', '1.0.0', 'THIRD_PARTY.md', '92367275557bae727d38a4caef300b1d02582133c0fbe062f8cb7eba8abeac99'),
      ('stone-skip', '1.0.0', 'stone-skip.css', 'b79a2d8233b5913ea9ee9ef8f81f71f153dfe9ffb65e08fc7860380fe3966e0f'),
      ('stone-skip', '1.0.0', 'stone-skip-physics.ts', 'db32f6fadc94c48c408e561897c65b2d6d57fbed986b1afa448f0fa2d691104c'),
      ('stone-skip', '1.0.0', 'stone-skip-scene.tsx', '9d6152faf84bad9209d89f039c0dff9cc34b36911dd0583e242f43115b763117'),
      ('stone-skip', '1.0.0', 'stone-skip.tsx', 'a7ed11382a3c1e1d1bfa673a4e018a367db12c255012036b94cd017c174ea8cd'),
      ('stacked-bars', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
      ('stacked-bars', '1.0.0', 'README.md', '9228d350944ea3c3e455d6dfdee8fa55e58c7b86ae865d396313c8552a6a4143'),
      ('stacked-bars', '1.0.0', 'stacked-bars.css', '4d87235dd5d0fd493c109d78abd4ac391425395220e07dc2844f48c98978cf60'),
      ('stacked-bars', '1.0.0', 'stacked-bars-data.ts', '65adcaaf30fbaee3c6b3afddf047dbcebcbd8f01b24c8ba8925411faeef0ddb8'),
      ('stacked-bars', '1.0.0', 'stacked-bars.tsx', '8852ed7c91ccbbfce7954800d7a363e170fd725a57af35096465c5783508c8ce'),
      ('glass-bubble', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
      ('glass-bubble', '1.0.0', 'README.md', 'c65ac7fe9fe747a7013c6cff5216ca3f0e33b4c7b55b8d1a3d3996c98acaf199'),
      ('glass-bubble', '1.0.0', 'THIRD_PARTY.md', '92b13bb55041aae6790aaecb7a2bb25ac21338249cdfd1ec99e6e31ee2d5a6fc'),
      ('glass-bubble', '1.0.0', 'glass-bubble.css', '518e6e17e6e8f1e1471f51198ffa5fb660aae49175f5d0f58b4e6f9ebf0bb695'),
      ('glass-bubble', '1.0.0', 'glass-bubble.tsx', 'bc89214888057885af9d2e37e82ab7f1e557b95abd836af7e6aeeafa0f5df8c8'),
      ('glass-bubble', '1.0.0', 'use-glass-bubble-position.ts', '4d616b3d23eee89121494855d4f142eaf2d79eb5a3c3749c80461b0c01e33828')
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
    RAISE EXCEPTION 'catalog release preflight failed (% conflicting release files)', conflict_count;
  END IF;
END
$$;
--> statement-breakpoint

INSERT INTO components (
  id, slug, name, description, category, tags, latest_version, is_published,
  price_amount_minor, price_currency, requires_payment_for_update, access_tier, author_id
)
VALUES
  ('a8b32562-8a8a-4c39-9c3a-f540dcb8cdb7', 'image-accordion', 'Image Accordion',
   'Đặt nhiều ảnh vào một vùng xem gọn. Ảnh đang chọn mở rộng để khách xem chi tiết, các ảnh còn lại thu lại; truyền URL và alt riêng cho từng mục để dùng nội dung của dự án.',
   'animation', ARRAY['gallery', 'image', 'interaction', 'responsive'], '1.0.0', true,
   NULL, NULL, false, 'free', NULL),
  ('7d3b65dc-bb80-41aa-a1f9-6dfebfa62c11', 'stone-skip', 'Stone Skip',
   'Biến thao tác kéo-thả thành một mô phỏng ném đá trên mặt nước. Người dùng chọn hướng và lực bằng cách kéo, còn component tính quỹ đạo, số lần nảy và gợn sóng.',
   'animation', ARRAY['gesture', 'physics', 'water', 'interaction'], '1.0.0', true,
   NULL, NULL, false, 'free', NULL),
  ('c02ce3b5-33d1-40af-b08c-bdb60c86e6fd', 'stacked-bars', 'Stacked Bars',
   'So sánh tỷ lệ các nhóm dữ liệu qua từng mốc trong một biểu đồ cột. Người xem dùng chuột hoặc bàn phím để đọc từng nhóm; dự án truyền dữ liệu thực và chỉnh số cột cùng khoảng cách.',
   'react-component', ARRAY['chart', 'data', 'interaction'], '1.0.0', true,
   NULL, NULL, false, 'free', NULL),
  ('ea4bb287-8756-48a9-9b46-39782a497e16', 'glass-bubble', 'Glass Bubble',
   'Một quả cầu kính làm biến dạng vùng ảnh bên dưới khi được kéo. Đổi kích thước, độ khúc xạ và độ bo góc để phù hợp với ảnh sản phẩm hoặc portfolio.',
   'animation', ARRAY['glass', 'refraction', 'interaction'], '1.0.0', true,
   0, 'VND', false, 'pro', NULL)
ON CONFLICT (slug) DO NOTHING;
--> statement-breakpoint

INSERT INTO component_releases (component_id, version)
SELECT components.id, expected.version
FROM (VALUES
  ('image-accordion', '1.0.0'),
  ('stone-skip', '1.0.0'),
  ('stacked-bars', '1.0.0'),
  ('glass-bubble', '1.0.0')
) AS expected(slug, version)
JOIN components ON components.slug = expected.slug
ON CONFLICT (component_id, version) DO NOTHING;
--> statement-breakpoint

INSERT INTO component_release_files (release_id, path, checksum_sha256)
SELECT release.id, expected.path, expected.checksum_sha256
FROM (VALUES
  ('image-accordion', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
  ('image-accordion', '1.0.0', 'README.md', 'f43023c43507a5baf4152d8a7b9ddf29d7bf297ae5662749534238df3622b3ac'),
  ('image-accordion', '1.0.0', 'image-accordion.css', '9c56d9ad4565659fc602122b63068492119e5766516d06cf18eac595d696facc'),
  ('image-accordion', '1.0.0', 'image-accordion.tsx', 'ebad38e0f0f066dea13cf39cb4fee06bb9b3b32f11d2d9606317e03baffeb2c8'),
  ('stone-skip', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
  ('stone-skip', '1.0.0', 'README.md', '5c0e29e6d79294c13c2c6f58812089eff82e8a186a3a59e90f9bf5d5b42209eb'),
  ('stone-skip', '1.0.0', 'THIRD_PARTY.md', '92367275557bae727d38a4caef300b1d02582133c0fbe062f8cb7eba8abeac99'),
  ('stone-skip', '1.0.0', 'stone-skip.css', 'b79a2d8233b5913ea9ee9ef8f81f71f153dfe9ffb65e08fc7860380fe3966e0f'),
  ('stone-skip', '1.0.0', 'stone-skip-physics.ts', 'db32f6fadc94c48c408e561897c65b2d6d57fbed986b1afa448f0fa2d691104c'),
  ('stone-skip', '1.0.0', 'stone-skip-scene.tsx', '9d6152faf84bad9209d89f039c0dff9cc34b36911dd0583e242f43115b763117'),
  ('stone-skip', '1.0.0', 'stone-skip.tsx', 'a7ed11382a3c1e1d1bfa673a4e018a367db12c255012036b94cd017c174ea8cd'),
  ('stacked-bars', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
  ('stacked-bars', '1.0.0', 'README.md', '9228d350944ea3c3e455d6dfdee8fa55e58c7b86ae865d396313c8552a6a4143'),
  ('stacked-bars', '1.0.0', 'stacked-bars.css', '4d87235dd5d0fd493c109d78abd4ac391425395220e07dc2844f48c98978cf60'),
  ('stacked-bars', '1.0.0', 'stacked-bars-data.ts', '65adcaaf30fbaee3c6b3afddf047dbcebcbd8f01b24c8ba8925411faeef0ddb8'),
  ('stacked-bars', '1.0.0', 'stacked-bars.tsx', '8852ed7c91ccbbfce7954800d7a363e170fd725a57af35096465c5783508c8ce'),
  ('glass-bubble', '1.0.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
  ('glass-bubble', '1.0.0', 'README.md', 'c65ac7fe9fe747a7013c6cff5216ca3f0e33b4c7b55b8d1a3d3996c98acaf199'),
  ('glass-bubble', '1.0.0', 'THIRD_PARTY.md', '92b13bb55041aae6790aaecb7a2bb25ac21338249cdfd1ec99e6e31ee2d5a6fc'),
  ('glass-bubble', '1.0.0', 'glass-bubble.css', '518e6e17e6e8f1e1471f51198ffa5fb660aae49175f5d0f58b4e6f9ebf0bb695'),
  ('glass-bubble', '1.0.0', 'glass-bubble.tsx', 'bc89214888057885af9d2e37e82ab7f1e557b95abd836af7e6aeeafa0f5df8c8'),
  ('glass-bubble', '1.0.0', 'use-glass-bubble-position.ts', '4d616b3d23eee89121494855d4f142eaf2d79eb5a3c3749c80461b0c01e33828')
) AS expected(slug, version, path, checksum_sha256)
JOIN components ON components.slug = expected.slug
JOIN component_releases AS release
  ON release.component_id = components.id AND release.version = expected.version
ON CONFLICT (release_id, path) DO NOTHING;
