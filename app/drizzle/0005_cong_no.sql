CREATE TABLE "nonconformity" (
	"id" text PRIMARY KEY NOT NULL,
	"no" integer NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"source" text DEFAULT 'bao_cao' NOT NULL,
	"related" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"status" text DEFAULT 'mo' NOT NULL,
	"decision" text,
	"action" text,
	"reported_by" text,
	"reported_at" timestamp DEFAULT now() NOT NULL,
	"decided_by" text,
	"decided_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "payment" (
	"id" text PRIMARY KEY NOT NULL,
	"request_id" text NOT NULL,
	"amount" integer NOT NULL,
	"paid_on" date NOT NULL,
	"method" text DEFAULT 'chuyen_khoan' NOT NULL,
	"note" text,
	"created_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "nonconformity" ADD CONSTRAINT "nonconformity_reported_by_user_id_fk" FOREIGN KEY ("reported_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "nonconformity" ADD CONSTRAINT "nonconformity_decided_by_user_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment" ADD CONSTRAINT "payment_request_id_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."request"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment" ADD CONSTRAINT "payment_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "payment_request_idx" ON "payment" USING btree ("request_id");