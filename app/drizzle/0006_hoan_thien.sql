CREATE TABLE "sample_transfer" (
	"id" text PRIMARY KEY NOT NULL,
	"sample_id" text NOT NULL,
	"from_who" text NOT NULL,
	"to_who" text NOT NULL,
	"location" text,
	"note" text,
	"at" timestamp DEFAULT now() NOT NULL,
	"recorded_by" text
);
--> statement-breakpoint
CREATE TABLE "subcontract" (
	"id" text PRIMARY KEY NOT NULL,
	"assignment_id" text NOT NULL,
	"subcontractor_id" text NOT NULL,
	"sent_on" date NOT NULL,
	"sent_by" text,
	"received_on" date,
	"report_no" text,
	"result_text" text,
	"file_path" text,
	"file_sha256" text,
	"received_by" text
);
--> statement-breakpoint
ALTER TABLE "request" ADD COLUMN "capability_note" text;--> statement-breakpoint
ALTER TABLE "sample_transfer" ADD CONSTRAINT "sample_transfer_sample_id_sample_id_fk" FOREIGN KEY ("sample_id") REFERENCES "public"."sample"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sample_transfer" ADD CONSTRAINT "sample_transfer_recorded_by_user_id_fk" FOREIGN KEY ("recorded_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subcontract" ADD CONSTRAINT "subcontract_assignment_id_assignment_id_fk" FOREIGN KEY ("assignment_id") REFERENCES "public"."assignment"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subcontract" ADD CONSTRAINT "subcontract_sent_by_user_id_fk" FOREIGN KEY ("sent_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subcontract" ADD CONSTRAINT "subcontract_received_by_user_id_fk" FOREIGN KEY ("received_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "transfer_sample_idx" ON "sample_transfer" USING btree ("sample_id");--> statement-breakpoint
CREATE INDEX "subcontract_asg_idx" ON "subcontract" USING btree ("assignment_id");