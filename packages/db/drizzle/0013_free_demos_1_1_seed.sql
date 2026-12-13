-- Stone Skip and Stacked Bars 1.1.0: the redesigned Free releases.
-- Data only. Adds the 1.1.0 release ledgers, then moves latest_version from 1.0.0.
DO $$
DECLARE
  missing_count bigint;
  conflict_count bigint;
BEGIN
  SELECT count(*) INTO missing_count
  FROM (VALUES ('stone-skip'), ('stacked-bars')) AS expected(slug)
  LEFT JOIN components ON components.slug = expected.slug
  WHERE components.id IS NULL
     OR components.latest_version NOT IN ('1.0.0', '1.1.0')
     OR components.access_tier IS DISTINCT FROM 'free'::component_access_tier;

  IF missing_count > 0 THEN
    RAISE EXCEPTION 'free demos 1.1.0 preflight failed (% components missing or unexpected)', missing_count;
  END IF;

  WITH expected_files (slug, version, path, checksum_sha256) AS (
    VALUES
      ('stone-skip', '1.1.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
      ('stone-skip', '1.1.0', 'README.md', '5f869f22891a2138c702abce5322c7bbfe884c945400bc0f1032b41d22142fa0'),
      ('stone-skip', '1.1.0', 'THIRD_PARTY.md', '92367275557bae727d38a4caef300b1d02582133c0fbe062f8cb7eba8abeac99'),
      ('stone-skip', '1.1.0', 'stone-skip-backdrop.tsx', '5494a398c8f76f99bbe9c9c87ff6d7889098359bde452c002d53a98a4056ab2e'),
      ('stone-skip', '1.1.0', 'stone-skip-config.ts', '2200bb3b06d3ffd67da5359ac41829414bca84c5e5d67b798d3e6f2593a8d797'),
      ('stone-skip', '1.1.0', 'stone-skip-effects.tsx', 'cfa78489f67c10645c3e8b295dc8e06f4efc4d9dfce9e2d3f7529a92fbe24894'),
      ('stone-skip', '1.1.0', 'stone-skip-hud.tsx', '1e6f5d7202e4af85e119b47ec1dc7dacacd33249240ead5143b4a2b30f31f276'),
      ('stone-skip', '1.1.0', 'stone-skip-physics.ts', '9132ecc188c35b9e0e87bf2b424d81a533fafa10d0bc773da381a1d33c4a6345'),
      ('stone-skip', '1.1.0', 'stone-skip-scene.tsx', '1e1a8146fc55d2eac9cb18697e22171793d1f32cfeed821b1a46770914eb1797'),
      ('stone-skip', '1.1.0', 'stone-skip.css', '435d9861ab7a12b3f9a090abb9d8c0e44d48c6e924c3ee80feefc373dbe85d72'),
      ('stone-skip', '1.1.0', 'stone-skip.tsx', '353e81948ed294a64c04aa3c20d0d5a0fcb7bcb63526c4d13ec53a8c70b40dbe'),
      ('stacked-bars', '1.1.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
      ('stacked-bars', '1.1.0', 'README.md', '2fd27db098fe539ff4f339eb1ef770dd9adba64470b4f4d05758aa51de140b91'),
      ('stacked-bars', '1.1.0', 'stacked-bars-data.ts', '1a2b953cbcafd7c07122de82ba6eb1e4f1a4e1200bdc60592655a27056e54125'),
      ('stacked-bars', '1.1.0', 'stacked-bars-plot.css', '856bff324ec845ababaaedb02ffebb588bafa1f214b8202899440cf09a2aac4c'),
      ('stacked-bars', '1.1.0', 'stacked-bars-plot.tsx', 'd5bb91661b37fd23f811dd3e2b64be225c578e860d2fbabd0fa17991b1797110'),
      ('stacked-bars', '1.1.0', 'stacked-bars.css', 'c57783e4167e4faa34d3a33609589c2e220ed17632607d98f17f57508f254a8e'),
      ('stacked-bars', '1.1.0', 'stacked-bars.tsx', '2324d240aa4bf94a2f82e96286cf045442792b55df9ab24530ce5aff1f6d7487')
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
    RAISE EXCEPTION 'free demos 1.1.0 preflight failed (% conflicting release files)', conflict_count;
  END IF;
END
$$;
--> statement-breakpoint

INSERT INTO component_releases (component_id, version)
SELECT components.id, expected.version
FROM (VALUES
  ('stone-skip', '1.1.0'),
  ('stacked-bars', '1.1.0')
) AS expected(slug, version)
JOIN components ON components.slug = expected.slug
ON CONFLICT (component_id, version) DO NOTHING;
--> statement-breakpoint

INSERT INTO component_release_files (release_id, path, checksum_sha256)
SELECT release.id, expected.path, expected.checksum_sha256
FROM (VALUES
  ('stone-skip', '1.1.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
  ('stone-skip', '1.1.0', 'README.md', '5f869f22891a2138c702abce5322c7bbfe884c945400bc0f1032b41d22142fa0'),
  ('stone-skip', '1.1.0', 'THIRD_PARTY.md', '92367275557bae727d38a4caef300b1d02582133c0fbe062f8cb7eba8abeac99'),
  ('stone-skip', '1.1.0', 'stone-skip-backdrop.tsx', '5494a398c8f76f99bbe9c9c87ff6d7889098359bde452c002d53a98a4056ab2e'),
  ('stone-skip', '1.1.0', 'stone-skip-config.ts', '2200bb3b06d3ffd67da5359ac41829414bca84c5e5d67b798d3e6f2593a8d797'),
  ('stone-skip', '1.1.0', 'stone-skip-effects.tsx', 'cfa78489f67c10645c3e8b295dc8e06f4efc4d9dfce9e2d3f7529a92fbe24894'),
  ('stone-skip', '1.1.0', 'stone-skip-hud.tsx', '1e6f5d7202e4af85e119b47ec1dc7dacacd33249240ead5143b4a2b30f31f276'),
  ('stone-skip', '1.1.0', 'stone-skip-physics.ts', '9132ecc188c35b9e0e87bf2b424d81a533fafa10d0bc773da381a1d33c4a6345'),
  ('stone-skip', '1.1.0', 'stone-skip-scene.tsx', '1e1a8146fc55d2eac9cb18697e22171793d1f32cfeed821b1a46770914eb1797'),
  ('stone-skip', '1.1.0', 'stone-skip.css', '435d9861ab7a12b3f9a090abb9d8c0e44d48c6e924c3ee80feefc373dbe85d72'),
  ('stone-skip', '1.1.0', 'stone-skip.tsx', '353e81948ed294a64c04aa3c20d0d5a0fcb7bcb63526c4d13ec53a8c70b40dbe'),
  ('stacked-bars', '1.1.0', 'LICENSE.txt', '6f09b61f56922e4cec7ada3ca9344c447c4626563e0d2863186796f38d7b8ed7'),
  ('stacked-bars', '1.1.0', 'README.md', '2fd27db098fe539ff4f339eb1ef770dd9adba64470b4f4d05758aa51de140b91'),
  ('stacked-bars', '1.1.0', 'stacked-bars-data.ts', '1a2b953cbcafd7c07122de82ba6eb1e4f1a4e1200bdc60592655a27056e54125'),
  ('stacked-bars', '1.1.0', 'stacked-bars-plot.css', '856bff324ec845ababaaedb02ffebb588bafa1f214b8202899440cf09a2aac4c'),
  ('stacked-bars', '1.1.0', 'stacked-bars-plot.tsx', 'd5bb91661b37fd23f811dd3e2b64be225c578e860d2fbabd0fa17991b1797110'),
  ('stacked-bars', '1.1.0', 'stacked-bars.css', 'c57783e4167e4faa34d3a33609589c2e220ed17632607d98f17f57508f254a8e'),
  ('stacked-bars', '1.1.0', 'stacked-bars.tsx', '2324d240aa4bf94a2f82e96286cf045442792b55df9ab24530ce5aff1f6d7487')
) AS expected(slug, version, path, checksum_sha256)
JOIN components ON components.slug = expected.slug
JOIN component_releases AS release
  ON release.component_id = components.id AND release.version = expected.version
ON CONFLICT (release_id, path) DO NOTHING;
--> statement-breakpoint

UPDATE components
SET latest_version = '1.1.0', updated_at = now()
WHERE slug IN ('stone-skip', 'stacked-bars') AND latest_version = '1.0.0';
