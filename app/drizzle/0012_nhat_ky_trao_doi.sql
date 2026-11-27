CREATE TABLE "activity_note" (
	"id" text PRIMARY KEY NOT NULL,
	"entity" text NOT NULL,
	"entity_id" text NOT NULL,
	"kind" text DEFAULT 'ghi_chu' NOT NULL,
	"body" text NOT NULL,
	"mentions" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"attachment_id" text,
	"user_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "note_mention" (
	"id" text PRIMARY KEY NOT NULL,
	"note_id" text NOT NULL,
	"user_id" text NOT NULL,
	"read_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "report" ADD COLUMN "sent_to" text;--> statement-breakpoint
ALTER TABLE "activity_note" ADD CONSTRAINT "activity_note_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "note_mention" ADD CONSTRAINT "note_mention_note_id_activity_note_id_fk" FOREIGN KEY ("note_id") REFERENCES "public"."activity_note"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "note_mention" ADD CONSTRAINT "note_mention_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "note_entity_idx" ON "activity_note" USING btree ("entity","entity_id");--> statement-breakpoint
CREATE INDEX "mention_user_idx" ON "note_mention" USING btree ("user_id");