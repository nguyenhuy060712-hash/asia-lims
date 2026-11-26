CREATE TABLE "report" (
	"id" text PRIMARY KEY NOT NULL,
	"no" text NOT NULL,
	"sample_id" text NOT NULL,
	"revision" integer DEFAULT 0 NOT NULL,
	"replaces_id" text,
	"replace_reason" text,
	"status" text DEFAULT 'hieu_luc' NOT NULL,
	"replaced_by_id" text,
	"approved_by" text NOT NULL,
	"approver_title" text NOT NULL,
	"issued_at" timestamp DEFAULT now() NOT NULL,
	"snapshot" jsonb NOT NULL,
	"pdf_path" text NOT NULL,
	"sha256" text NOT NULL,
	"verify_token" text NOT NULL,
	"sent_at" timestamp,
	"sent_via" text,
	"sent_by" text
);
--> statement-breakpoint
ALTER TABLE "assignment" ADD COLUMN "reviewed_by" text;--> statement-breakpoint
ALTER TABLE "assignment" ADD COLUMN "reviewed_at" timestamp;--> statement-breakpoint
ALTER TABLE "assignment" ADD COLUMN "review_note" text;--> statement-breakpoint
ALTER TABLE "sample" ADD COLUMN "retain_location" text;--> statement-breakpoint
ALTER TABLE "sample" ADD COLUMN "reopen_reason" text;--> statement-breakpoint
ALTER TABLE "sample" ADD COLUMN "disposed_at" timestamp;--> statement-breakpoint
ALTER TABLE "sample" ADD COLUMN "disposed_by" text;--> statement-breakpoint
ALTER TABLE "report" ADD CONSTRAINT "report_sample_id_sample_id_fk" FOREIGN KEY ("sample_id") REFERENCES "public"."sample"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "report" ADD CONSTRAINT "report_approved_by_user_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "report" ADD CONSTRAINT "report_sent_by_user_id_fk" FOREIGN KEY ("sent_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "report_no_uq" ON "report" USING btree ("no");--> statement-breakpoint
CREATE UNIQUE INDEX "report_token_uq" ON "report" USING btree ("verify_token");--> statement-breakpoint
CREATE INDEX "report_sample_idx" ON "report" USING btree ("sample_id");--> statement-breakpoint
ALTER TABLE "assignment" ADD CONSTRAINT "assignment_reviewed_by_user_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sample" ADD CONSTRAINT "sample_disposed_by_user_id_fk" FOREIGN KEY ("disposed_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;