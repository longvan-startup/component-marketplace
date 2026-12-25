CREATE INDEX "components_admin_list_idx" ON "components" USING btree ("is_published","category","access_tier","created_at" DESC NULLS LAST,"slug");--> statement-breakpoint
CREATE EXTENSION IF NOT EXISTS pg_trgm;--> statement-breakpoint
CREATE INDEX "components_name_trgm_idx" ON "components" USING gin ("name" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "components_slug_trgm_idx" ON "components" USING gin ("slug" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "components_description_trgm_idx" ON "components" USING gin ("description" gin_trgm_ops);
