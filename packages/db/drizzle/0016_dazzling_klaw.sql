CREATE TYPE "public"."forum_idea_status" AS ENUM('planned', 'in_progress', 'released', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."forum_thread_type" AS ENUM('question', 'showcase', 'idea', 'feedback', 'announcement');--> statement-breakpoint
CREATE TABLE "chat_channels" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(40) NOT NULL,
	"display_name" varchar(80) NOT NULL,
	"description" varchar(240) DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"last_seq" bigint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chat_channels_last_seq_check" CHECK ("chat_channels"."last_seq" >= 0)
);
--> statement-breakpoint
CREATE TABLE "chat_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"channel_id" uuid NOT NULL,
	"seq" bigint NOT NULL,
	"author_id" uuid,
	"body" text NOT NULL,
	"linked_thread_id" uuid,
	"linked_component_slug" varchar(80),
	"is_deleted" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chat_messages_seq_check" CHECK ("chat_messages"."seq" >= 1),
	CONSTRAINT "chat_messages_tombstone_body_check" CHECK (NOT "chat_messages"."is_deleted" OR "chat_messages"."body" = '')
);
--> statement-breakpoint
CREATE TABLE "chat_read_states" (
	"channel_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"last_read_seq" bigint DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chat_read_states_channel_id_user_id_pk" PRIMARY KEY("channel_id","user_id"),
	CONSTRAINT "chat_read_states_last_read_seq_check" CHECK ("chat_read_states"."last_read_seq" >= 0)
);
--> statement-breakpoint
CREATE TABLE "forum_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(40) NOT NULL,
	"name" varchar(80) NOT NULL,
	"description" varchar(240) DEFAULT '' NOT NULL,
	"default_thread_type" "forum_thread_type" NOT NULL,
	"mod_only" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "forum_reactions" (
	"thread_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "forum_reactions_thread_id_user_id_pk" PRIMARY KEY("thread_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "forum_replies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"thread_id" uuid NOT NULL,
	"parent_reply_id" uuid,
	"author_id" uuid,
	"body" text NOT NULL,
	"depth" integer DEFAULT 0 NOT NULL,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "forum_replies_thread_id_id_unique" UNIQUE("thread_id","id"),
	CONSTRAINT "forum_replies_depth_check" CHECK ("forum_replies"."depth" >= 0 AND "forum_replies"."depth" <= 4),
	CONSTRAINT "forum_replies_tombstone_body_check" CHECK (NOT "forum_replies"."is_deleted" OR "forum_replies"."body" = '')
);
--> statement-breakpoint
CREATE TABLE "forum_threads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(120) NOT NULL,
	"title" varchar(140) NOT NULL,
	"body" text NOT NULL,
	"excerpt" varchar(240) NOT NULL,
	"category_id" uuid NOT NULL,
	"thread_type" "forum_thread_type" NOT NULL,
	"author_id" uuid,
	"component_id" uuid,
	"tags" varchar(32)[] DEFAULT '{}'::varchar[] NOT NULL,
	"idea_status" "forum_idea_status",
	"released_component_slug" varchar(80),
	"accepted_reply_id" uuid,
	"is_locked" boolean DEFAULT false NOT NULL,
	"is_pinned" boolean DEFAULT false NOT NULL,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"reply_count" integer DEFAULT 0 NOT NULL,
	"upvote_count" integer DEFAULT 0 NOT NULL,
	"last_activity_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "forum_threads_idea_status_type_check" CHECK ("forum_threads"."idea_status" IS NULL OR "forum_threads"."thread_type" = 'idea'),
	CONSTRAINT "forum_threads_accepted_reply_type_check" CHECK ("forum_threads"."accepted_reply_id" IS NULL OR "forum_threads"."thread_type" = 'question'),
	CONSTRAINT "forum_threads_counts_check" CHECK ("forum_threads"."reply_count" >= 0 AND "forum_threads"."upvote_count" >= 0),
	CONSTRAINT "forum_threads_tags_count_check" CHECK (array_length("forum_threads"."tags", 1) IS NULL OR array_length("forum_threads"."tags", 1) <= 8)
);
--> statement-breakpoint
ALTER TABLE "chat_messages" ADD CONSTRAINT "chat_messages_channel_id_chat_channels_id_fk" FOREIGN KEY ("channel_id") REFERENCES "public"."chat_channels"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_messages" ADD CONSTRAINT "chat_messages_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_messages" ADD CONSTRAINT "chat_messages_linked_thread_id_forum_threads_id_fk" FOREIGN KEY ("linked_thread_id") REFERENCES "public"."forum_threads"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_read_states" ADD CONSTRAINT "chat_read_states_channel_id_chat_channels_id_fk" FOREIGN KEY ("channel_id") REFERENCES "public"."chat_channels"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_read_states" ADD CONSTRAINT "chat_read_states_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "forum_reactions" ADD CONSTRAINT "forum_reactions_thread_id_forum_threads_id_fk" FOREIGN KEY ("thread_id") REFERENCES "public"."forum_threads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "forum_reactions" ADD CONSTRAINT "forum_reactions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "forum_replies" ADD CONSTRAINT "forum_replies_thread_id_forum_threads_id_fk" FOREIGN KEY ("thread_id") REFERENCES "public"."forum_threads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "forum_replies" ADD CONSTRAINT "forum_replies_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "forum_replies" ADD CONSTRAINT "forum_replies_parent_same_thread_fk" FOREIGN KEY ("thread_id","parent_reply_id") REFERENCES "public"."forum_replies"("thread_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "forum_threads" ADD CONSTRAINT "forum_threads_category_id_forum_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."forum_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "forum_threads" ADD CONSTRAINT "forum_threads_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "forum_threads" ADD CONSTRAINT "forum_threads_component_id_components_id_fk" FOREIGN KEY ("component_id") REFERENCES "public"."components"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "chat_channels_slug_unique" ON "chat_channels" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "chat_messages_channel_seq_unique" ON "chat_messages" USING btree ("channel_id","seq");--> statement-breakpoint
CREATE UNIQUE INDEX "forum_categories_slug_unique" ON "forum_categories" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "forum_replies_thread_created_idx" ON "forum_replies" USING btree ("thread_id","created_at","id");--> statement-breakpoint
CREATE UNIQUE INDEX "forum_threads_slug_unique" ON "forum_threads" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "forum_threads_category_active_idx" ON "forum_threads" USING btree ("category_id","is_pinned" DESC NULLS LAST,"last_activity_at" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "forum_threads_category_newest_idx" ON "forum_threads" USING btree ("category_id","is_pinned" DESC NULLS LAST,"created_at" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "forum_threads_category_top_idx" ON "forum_threads" USING btree ("category_id","is_pinned" DESC NULLS LAST,"upvote_count" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "forum_threads_component_active_idx" ON "forum_threads" USING btree ("component_id","last_activity_at" DESC NULLS LAST,"id" DESC NULLS LAST);