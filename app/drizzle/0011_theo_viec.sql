CREATE TABLE "full_process_grant" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"group_nos" jsonb,
	"from_on" date NOT NULL,
	"to_on" date,
	"reason" text NOT NULL,
	"granted_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"revoked_at" timestamp,
	"revoked_by" text,
	"revoke_reason" text
);
--> statement-breakpoint
ALTER TABLE "assignment" ADD COLUMN "pause" jsonb;--> statement-breakpoint
ALTER TABLE "assignment" ADD COLUMN "paused_days" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "assignment" ADD COLUMN "expected_on" date;--> statement-breakpoint
ALTER TABLE "assignment" ADD COLUMN "due_on" date;--> statement-breakpoint
ALTER TABLE "assignment" ADD COLUMN "due_reason" text;--> statement-breakpoint
ALTER TABLE "assignment" ADD COLUMN "priority" text DEFAULT 'thuong' NOT NULL;--> statement-breakpoint
ALTER TABLE "assignment" ADD COLUMN "locked_by" text;--> statement-breakpoint
ALTER TABLE "assignment" ADD COLUMN "locked_at" timestamp;--> statement-breakpoint
ALTER TABLE "assignment" ADD COLUMN "unused_reason" text;--> statement-breakpoint
ALTER TABLE "assignment" ADD COLUMN "review_kind" text;--> statement-breakpoint
ALTER TABLE "assignment" ADD COLUMN "self_check" jsonb;--> statement-breakpoint
ALTER TABLE "assignment" ADD COLUMN "report_id" text;--> statement-breakpoint
ALTER TABLE "report" ADD COLUMN "kind" text DEFAULT 'du' NOT NULL;--> statement-breakpoint
ALTER TABLE "report" ADD COLUMN "root_id" text;--> statement-breakpoint
ALTER TABLE "report" ADD COLUMN "supplement_no" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "report" ADD COLUMN "assignment_ids" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "report" ADD COLUMN "partial_reason" text;--> statement-breakpoint
ALTER TABLE "report" ADD COLUMN "self_issued" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "report" ADD COLUMN "self_check" jsonb;--> statement-breakpoint
ALTER TABLE "report" ADD COLUMN "post_review" text;--> statement-breakpoint
ALTER TABLE "report" ADD COLUMN "post_review_mandatory" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "report" ADD COLUMN "post_review_reasons" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "report" ADD COLUMN "post_review_due" date;--> statement-breakpoint
ALTER TABLE "report" ADD COLUMN "post_review_by" text;--> statement-breakpoint
ALTER TABLE "report" ADD COLUMN "post_review_at" timestamp;--> statement-breakpoint
ALTER TABLE "report" ADD COLUMN "post_review_note" text;--> statement-breakpoint
ALTER TABLE "request" ADD COLUMN "priority" text DEFAULT 'thuong' NOT NULL;--> statement-breakpoint
ALTER TABLE "sample" ADD COLUMN "reopen_report_id" text;--> statement-breakpoint
ALTER TABLE "full_process_grant" ADD CONSTRAINT "full_process_grant_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "full_process_grant" ADD CONSTRAINT "full_process_grant_granted_by_user_id_fk" FOREIGN KEY ("granted_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "full_process_grant" ADD CONSTRAINT "full_process_grant_revoked_by_user_id_fk" FOREIGN KEY ("revoked_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "fpg_user_idx" ON "full_process_grant" USING btree ("user_id");--> statement-breakpoint
ALTER TABLE "assignment" ADD CONSTRAINT "assignment_locked_by_user_id_fk" FOREIGN KEY ("locked_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "report" ADD CONSTRAINT "report_post_review_by_user_id_fk" FOREIGN KEY ("post_review_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;