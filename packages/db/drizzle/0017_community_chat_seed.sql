-- Idempotent seed for Community Forum categories and Live Chat channels (#430, RFC-01).
INSERT INTO "public"."forum_categories" ("slug", "name", "description", "default_thread_type", "mod_only", "sort_order")
VALUES
  ('help', 'Help & Q&A', 'Ask questions and get troubleshooting help from the community.', 'question', false, 1),
  ('showcase', 'Showcase', 'Share projects, remixes, and demos built with Luva UI.', 'showcase', false, 2),
  ('ideas', 'Ideas', 'Propose and upvote new components, features, or improvements.', 'idea', false, 3),
  ('feedback', 'Feedback', 'Share product feedback, UX notes, and docs suggestions.', 'feedback', false, 4),
  ('announcements', 'Announcements', 'Official release notes and platform updates from maintainers.', 'announcement', true, 5)
ON CONFLICT ("slug") DO NOTHING;--> statement-breakpoint
INSERT INTO "public"."chat_channels" ("slug", "display_name", "description", "sort_order", "is_active")
VALUES
  ('general', '#general', 'General Luva UI chat for builders and maintainers.', 1, true),
  ('frontend-help', '#frontend-help', 'Quick CSS, React, motion, and accessibility help.', 2, true),
  ('showcase', '#showcase', 'Drop links to what you are shipping this week.', 3, true),
  ('feedback', '#feedback', 'Share fast feedback on components and docs.', 4, true)
ON CONFLICT ("slug") DO NOTHING;
