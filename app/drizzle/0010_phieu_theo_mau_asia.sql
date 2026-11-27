ALTER TABLE "request" ADD COLUMN "contract_no" text;--> statement-breakpoint
ALTER TABLE "request" ADD COLUMN "sampled_by" text;--> statement-breakpoint
ALTER TABLE "request" ADD COLUMN "retain_sample" boolean DEFAULT true NOT NULL;