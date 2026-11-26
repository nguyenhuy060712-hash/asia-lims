CREATE TABLE "app_meta" (
	"key" text PRIMARY KEY NOT NULL,
	"value" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "calibration" (
	"id" text PRIMARY KEY NOT NULL,
	"equipment_id" text NOT NULL,
	"kind" text NOT NULL,
	"performed_on" date NOT NULL,
	"due_on" date,
	"provider" text,
	"certificate_no" text,
	"result" text DEFAULT 'dat' NOT NULL,
	"note" text,
	"created_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contact" (
	"id" text PRIMARY KEY NOT NULL,
	"customer_id" text NOT NULL,
	"name" text NOT NULL,
	"position" text,
	"phone" text,
	"email" text,
	"is_default" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customer" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"tax_code" text,
	"address" text DEFAULT '' NOT NULL,
	"phone" text,
	"result_email" text,
	"note" text,
	"active" boolean DEFAULT true NOT NULL,
	"print_conclusion" boolean DEFAULT false NOT NULL,
	"decision_rule" text DEFAULT 'gia_tri_cong_bo' NOT NULL,
	"default_purpose" text,
	"default_print_note" text,
	"sample_retention_days" integer DEFAULT 30 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "customer_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "equipment" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"serial" text,
	"maker" text,
	"measuring_range" text,
	"room_id" text,
	"status" text DEFAULT 'dang_dung' NOT NULL,
	"needs_env_log" boolean DEFAULT false NOT NULL,
	"calibration_months" integer DEFAULT 12 NOT NULL,
	"note" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "equipment_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "market_price" (
	"parameter_id" text NOT NULL,
	"competitor" text NOT NULL,
	"price" integer NOT NULL,
	"source" text,
	CONSTRAINT "market_price_parameter_id_competitor_pk" PRIMARY KEY("parameter_id","competitor")
);
--> statement-breakpoint
CREATE TABLE "material_group" (
	"id" text PRIMARY KEY NOT NULL,
	"no" integer NOT NULL,
	"name" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "material_group_no_unique" UNIQUE("no")
);
--> statement-breakpoint
CREATE TABLE "room" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"temp_min" real,
	"temp_max" real,
	"hum_min" real,
	"hum_max" real,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "room_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "staff_certificate" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"field" text NOT NULL,
	"certificate_no" text,
	"issuer" text,
	"issued_on" date,
	"expires_on" date,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "standard_doc" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"title" text NOT NULL,
	"kind" text DEFAULT 'tcvn' NOT NULL,
	"status" text DEFAULT 'hieu_luc' NOT NULL,
	"replaced_by" text,
	"note" text,
	"last_checked_on" date,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "subcontractor" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"capability" text,
	"contact_name" text,
	"phone" text,
	"email" text,
	"note" text,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "test_parameter" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"group_id" text NOT NULL,
	"seq" integer NOT NULL,
	"norm_code" text,
	"name" text NOT NULL,
	"unit" text DEFAULT 'Mẫu' NOT NULL,
	"standards" text,
	"note" text,
	"turnaround_days" integer,
	"report_precision" real,
	"outsourced" boolean DEFAULT false NOT NULL,
	"subcontractor_id" text,
	"self_declared" boolean DEFAULT true NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "test_parameter_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "test_price" (
	"id" text PRIMARY KEY NOT NULL,
	"parameter_id" text NOT NULL,
	"price" integer NOT NULL,
	"effective_from" date NOT NULL,
	"reason" text,
	"created_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "calibration" ADD CONSTRAINT "calibration_equipment_id_equipment_id_fk" FOREIGN KEY ("equipment_id") REFERENCES "public"."equipment"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "calibration" ADD CONSTRAINT "calibration_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contact" ADD CONSTRAINT "contact_customer_id_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "equipment" ADD CONSTRAINT "equipment_room_id_room_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."room"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "market_price" ADD CONSTRAINT "market_price_parameter_id_test_parameter_id_fk" FOREIGN KEY ("parameter_id") REFERENCES "public"."test_parameter"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "staff_certificate" ADD CONSTRAINT "staff_certificate_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "test_parameter" ADD CONSTRAINT "test_parameter_group_id_material_group_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."material_group"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "test_parameter" ADD CONSTRAINT "test_parameter_subcontractor_id_subcontractor_id_fk" FOREIGN KEY ("subcontractor_id") REFERENCES "public"."subcontractor"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "test_price" ADD CONSTRAINT "test_price_parameter_id_test_parameter_id_fk" FOREIGN KEY ("parameter_id") REFERENCES "public"."test_parameter"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "test_price" ADD CONSTRAINT "test_price_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "calib_eq_idx" ON "calibration" USING btree ("equipment_id","performed_on");--> statement-breakpoint
CREATE UNIQUE INDEX "std_code_uq" ON "standard_doc" USING btree ("code");--> statement-breakpoint
CREATE INDEX "param_group_idx" ON "test_parameter" USING btree ("group_id","seq");--> statement-breakpoint
CREATE INDEX "price_param_idx" ON "test_price" USING btree ("parameter_id","effective_from");