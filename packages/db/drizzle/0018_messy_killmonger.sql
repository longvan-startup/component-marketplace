ALTER TABLE "forum_threads" ALTER COLUMN "title" SET DATA TYPE varchar(160);--> statement-breakpoint
ALTER TABLE "chat_messages" ADD COLUMN "client_message_id" varchar(64);--> statement-breakpoint
CREATE UNIQUE INDEX "chat_messages_channel_author_client_msg_unique" ON "chat_messages" USING btree ("channel_id","author_id","client_message_id");