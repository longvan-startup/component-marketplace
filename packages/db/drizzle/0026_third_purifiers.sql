CREATE TYPE "public"."forum_reaction_kind" AS ENUM('like', 'love', 'care', 'haha', 'wow', 'sad', 'angry');--> statement-breakpoint
CREATE TABLE "community_attachments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid,
	"storage_key" varchar(120) NOT NULL,
	"mime_type" varchar(40) NOT NULL,
	"width" integer NOT NULL,
	"height" integer NOT NULL,
	"size_bytes" integer NOT NULL,
	"thread_id" uuid,
	"reply_id" uuid,
	"message_id" uuid,
	"position" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "community_attachments_one_parent_check" CHECK (num_nonnulls("community_attachments"."thread_id", "community_attachments"."reply_id", "community_attachments"."message_id") <= 1),
	CONSTRAINT "community_attachments_size_check" CHECK ("community_attachments"."width" > 0 AND "community_attachments"."height" > 0 AND "community_attachments"."size_bytes" > 0)
);
--> statement-breakpoint
ALTER TABLE "forum_reactions" ADD COLUMN "kind" "forum_reaction_kind" DEFAULT 'like' NOT NULL;--> statement-breakpoint
ALTER TABLE "community_attachments" ADD CONSTRAINT "community_attachments_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "community_attachments" ADD CONSTRAINT "community_attachments_thread_id_forum_threads_id_fk" FOREIGN KEY ("thread_id") REFERENCES "public"."forum_threads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "community_attachments" ADD CONSTRAINT "community_attachments_reply_id_forum_replies_id_fk" FOREIGN KEY ("reply_id") REFERENCES "public"."forum_replies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "community_attachments" ADD CONSTRAINT "community_attachments_message_id_chat_messages_id_fk" FOREIGN KEY ("message_id") REFERENCES "public"."chat_messages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "community_attachments_storage_key_unique" ON "community_attachments" USING btree ("storage_key");--> statement-breakpoint
CREATE INDEX "community_attachments_thread_idx" ON "community_attachments" USING btree ("thread_id","position");--> statement-breakpoint
CREATE INDEX "community_attachments_reply_idx" ON "community_attachments" USING btree ("reply_id","position");--> statement-breakpoint
CREATE INDEX "community_attachments_message_idx" ON "community_attachments" USING btree ("message_id","position");--> statement-breakpoint
CREATE INDEX "community_attachments_owner_created_idx" ON "community_attachments" USING btree ("owner_id","created_at");