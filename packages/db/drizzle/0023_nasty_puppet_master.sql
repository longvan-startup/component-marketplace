ALTER TABLE "component_releases" ADD COLUMN "changelog" text;--> statement-breakpoint
ALTER TABLE "component_releases" ADD COLUMN "is_breaking" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "component_releases" ADD CONSTRAINT "component_releases_changelog_length_check" CHECK ("component_releases"."changelog" IS NULL OR char_length("component_releases"."changelog") <= 5000);