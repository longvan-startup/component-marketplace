CREATE TYPE "public"."component_install_source" AS ENUM('registry', 'shadcn');--> statement-breakpoint
CREATE TABLE "component_install_hourly" (
	"component_id" uuid NOT NULL,
	"bucket_hour" timestamp with time zone NOT NULL,
	"source" "component_install_source" DEFAULT 'shadcn' NOT NULL,
	"count" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "component_install_hourly_component_id_bucket_hour_source_pk" PRIMARY KEY("component_id","bucket_hour","source"),
	CONSTRAINT "component_install_hourly_count_check" CHECK ("component_install_hourly"."count" >= 1)
);
--> statement-breakpoint
ALTER TABLE "component_install_hourly" ADD CONSTRAINT "component_install_hourly_component_id_components_id_fk" FOREIGN KEY ("component_id") REFERENCES "public"."components"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "component_install_hourly_bucket_idx" ON "component_install_hourly" USING btree ("bucket_hour");