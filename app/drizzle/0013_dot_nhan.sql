CREATE TABLE "intake_batch" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"customer_id" text NOT NULL,
	"project" text,
	"note" text,
	"created_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "request" ADD COLUMN "batch_id" text;--> statement-breakpoint
ALTER TABLE "intake_batch" ADD CONSTRAINT "intake_batch_customer_id_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "intake_batch" ADD CONSTRAINT "intake_batch_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "intake_batch_code_uq" ON "intake_batch" USING btree ("code");--> statement-breakpoint
CREATE INDEX "request_batch_idx" ON "request" USING btree ("batch_id");