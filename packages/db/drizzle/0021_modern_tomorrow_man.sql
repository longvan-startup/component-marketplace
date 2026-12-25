ALTER TABLE "components" ADD COLUMN "is_deprecated" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "components" ADD COLUMN "deprecation_message" text;--> statement-breakpoint
ALTER TABLE "components" ADD CONSTRAINT "components_deprecation_message_length_check" CHECK ("components"."deprecation_message" IS NULL OR char_length("components"."deprecation_message") BETWEEN 1 AND 500);--> statement-breakpoint
ALTER TABLE "components" ADD CONSTRAINT "components_deprecation_consistency_check" CHECK ("components"."is_deprecated" OR "components"."deprecation_message" IS NULL);