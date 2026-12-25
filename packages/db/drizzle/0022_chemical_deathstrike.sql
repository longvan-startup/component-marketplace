CREATE TABLE "user_favorite_components" (
	"user_id" uuid NOT NULL,
	"component_slug" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_favorite_components_user_id_component_slug_pk" PRIMARY KEY("user_id","component_slug")
);
--> statement-breakpoint
CREATE TABLE "user_joined_components" (
	"user_id" uuid NOT NULL,
	"component_slug" text NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_joined_components_user_id_component_slug_pk" PRIMARY KEY("user_id","component_slug")
);
--> statement-breakpoint
ALTER TABLE "user_favorite_components" ADD CONSTRAINT "user_favorite_components_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_favorite_components" ADD CONSTRAINT "user_favorite_components_component_slug_components_slug_fk" FOREIGN KEY ("component_slug") REFERENCES "public"."components"("slug") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_joined_components" ADD CONSTRAINT "user_joined_components_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_joined_components" ADD CONSTRAINT "user_joined_components_component_slug_components_slug_fk" FOREIGN KEY ("component_slug") REFERENCES "public"."components"("slug") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "user_favorite_components_slug_idx" ON "user_favorite_components" USING btree ("component_slug");--> statement-breakpoint
CREATE INDEX "user_joined_components_slug_idx" ON "user_joined_components" USING btree ("component_slug");