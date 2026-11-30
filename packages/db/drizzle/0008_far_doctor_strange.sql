ALTER TABLE "components" DROP CONSTRAINT "components_price_amount_check";--> statement-breakpoint
ALTER TABLE "components" DROP CONSTRAINT "components_paid_update_price_check";--> statement-breakpoint
ALTER TABLE "components" ADD CONSTRAINT "components_price_amount_check" CHECK ("components"."price_amount_minor" IS NULL OR "components"."price_amount_minor" >= 0);--> statement-breakpoint
ALTER TABLE "components" ADD CONSTRAINT "components_paid_update_price_check" CHECK (NOT "components"."requires_payment_for_update" OR "components"."price_amount_minor" > 0);