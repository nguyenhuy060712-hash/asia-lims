CREATE TABLE "config_version" (
	"id" text PRIMARY KEY NOT NULL,
	"kind" text NOT NULL,
	"code" text NOT NULL,
	"version" integer NOT NULL,
	"name" text NOT NULL,
	"status" text DEFAULT 'nhap' NOT NULL,
	"content" jsonb NOT NULL,
	"hash" text NOT NULL,
	"change_note" text,
	"case_report" jsonb,
	"created_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"submitted_by" text,
	"submitted_at" timestamp,
	"approved_by" text,
	"approved_at" timestamp,
	"review_note" text
);
--> statement-breakpoint
CREATE TABLE "verification_item" (
	"code" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"source" text DEFAULT '' NOT NULL,
	"level" text DEFAULT 'r' NOT NULL,
	"action" text DEFAULT '' NOT NULL,
	"due_on" date,
	"verified_by" text,
	"verified_on" date,
	"evidence" text,
	"note" text,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "config_version" ADD CONSTRAINT "config_version_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "config_version" ADD CONSTRAINT "config_version_submitted_by_user_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "config_version" ADD CONSTRAINT "config_version_approved_by_user_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "verification_item" ADD CONSTRAINT "verification_item_verified_by_user_id_fk" FOREIGN KEY ("verified_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "cfg_kind_code_ver_uq" ON "config_version" USING btree ("kind","code","version");--> statement-breakpoint
CREATE INDEX "cfg_status_idx" ON "config_version" USING btree ("status");