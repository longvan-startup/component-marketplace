CREATE TYPE "public"."device_authorization_status" AS ENUM('pending', 'approved', 'denied', 'consumed');--> statement-breakpoint
CREATE TABLE "device_authorization_codes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"device_code_hash" varchar(64) NOT NULL,
	"user_code" varchar(8) NOT NULL,
	"status" "device_authorization_status" DEFAULT 'pending' NOT NULL,
	"user_id" uuid,
	"client_name" varchar(80) DEFAULT 'luva-cli' NOT NULL,
	"interval_seconds" integer DEFAULT 5 NOT NULL,
	"last_polled_at" timestamp with time zone,
	"expires_at" timestamp with time zone NOT NULL,
	"approved_at" timestamp with time zone,
	"consumed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "device_authorization_codes_hash_check" CHECK ("device_authorization_codes"."device_code_hash" ~ '^[0-9a-f]{64}$'),
	CONSTRAINT "device_authorization_codes_user_code_check" CHECK ("device_authorization_codes"."user_code" ~ '^[BCDFGHJKLMNPQRSTVWXYZ23456789]{8}$'),
	CONSTRAINT "device_authorization_codes_interval_check" CHECK ("device_authorization_codes"."interval_seconds" >= 1 AND "device_authorization_codes"."interval_seconds" <= 60)
);
--> statement-breakpoint
ALTER TABLE "device_authorization_codes" ADD CONSTRAINT "device_authorization_codes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "device_authorization_codes_device_code_hash_unique" ON "device_authorization_codes" USING btree ("device_code_hash");--> statement-breakpoint
CREATE UNIQUE INDEX "device_authorization_codes_user_code_unique" ON "device_authorization_codes" USING btree ("user_code");--> statement-breakpoint
CREATE INDEX "device_authorization_codes_expires_at_idx" ON "device_authorization_codes" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "device_authorization_codes_user_id_idx" ON "device_authorization_codes" USING btree ("user_id");