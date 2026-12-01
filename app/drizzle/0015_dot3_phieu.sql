CREATE TABLE "test_package" (
	"id" text PRIMARY KEY NOT NULL,
	"group_no" integer NOT NULL,
	"name" text NOT NULL,
	"parameter_codes" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "request_line" ADD COLUMN "price_pending" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "request_line" ADD COLUMN "price_approved_by" text;--> statement-breakpoint
ALTER TABLE "test_package" ADD CONSTRAINT "test_package_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "package_group_idx" ON "test_package" USING btree ("group_no");--> statement-breakpoint
ALTER TABLE "request_line" ADD CONSTRAINT "request_line_price_approved_by_user_id_fk" FOREIGN KEY ("price_approved_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;