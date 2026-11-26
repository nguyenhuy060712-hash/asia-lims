CREATE TABLE "assignment" (
	"id" text PRIMARY KEY NOT NULL,
	"sample_id" text NOT NULL,
	"parameter_id" text NOT NULL,
	"form_config_id" text,
	"requirement_config_id" text,
	"form_code" text,
	"attempt" integer DEFAULT 1 NOT NULL,
	"allocation" text,
	"technician_id" text,
	"outsourced" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'cho_chuan_bi' NOT NULL,
	"stages" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"deviations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"inputs" jsonb,
	"result" jsonb,
	"session_id" text,
	"entered_by" text,
	"entered_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "attachment" (
	"id" text PRIMARY KEY NOT NULL,
	"entity" text NOT NULL,
	"entity_id" text NOT NULL,
	"name" text NOT NULL,
	"mime" text NOT NULL,
	"size" integer NOT NULL,
	"path" text NOT NULL,
	"sha256" text NOT NULL,
	"uploaded_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "counter" (
	"key" text PRIMARY KEY NOT NULL,
	"value" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "env_log" (
	"id" text PRIMARY KEY NOT NULL,
	"room_id" text NOT NULL,
	"equipment_id" text,
	"at" timestamp DEFAULT now() NOT NULL,
	"temperature" real NOT NULL,
	"humidity" real,
	"user_id" text
);
--> statement-breakpoint
CREATE TABLE "request" (
	"id" text PRIMARY KEY NOT NULL,
	"no" text,
	"customer_id" text NOT NULL,
	"contact_id" text,
	"channel" text DEFAULT 'email' NOT NULL,
	"customer_ref" text,
	"delivery_record" text,
	"purpose" text,
	"cert_no" text,
	"print_conclusion" boolean DEFAULT false NOT NULL,
	"decision_rule" text DEFAULT 'gia_tri_cong_bo' NOT NULL,
	"print_note" text,
	"group_no" integer NOT NULL,
	"received_on" date NOT NULL,
	"due_on" date,
	"status" text DEFAULT 'nhap' NOT NULL,
	"note" text,
	"cancel_reason" text,
	"created_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"confirmed_by" text,
	"confirmed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "request_line" (
	"id" text PRIMARY KEY NOT NULL,
	"request_id" text NOT NULL,
	"parameter_id" text NOT NULL,
	"qty" integer DEFAULT 1 NOT NULL,
	"catalog_price" integer,
	"applied_price" integer,
	"price_reason" text,
	"outsourced" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sample" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text,
	"request_id" text NOT NULL,
	"seq" integer NOT NULL,
	"name_raw" text NOT NULL,
	"attrs" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"origin" text,
	"sampling_place" text,
	"seal_no" text,
	"received_qty" real,
	"required_qty" real,
	"condition" text,
	"status" text DEFAULT 'nhap' NOT NULL,
	"retain_until" date,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "test_session" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"form_code" text,
	"parameter_id" text,
	"technician_id" text NOT NULL,
	"mode" text DEFAULT 'truc_tiep' NOT NULL,
	"equipment" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"room_id" text,
	"temperature" real,
	"humidity" real,
	"paper_photo" text,
	"status" text DEFAULT 'mo' NOT NULL,
	"started_at" timestamp DEFAULT now() NOT NULL,
	"finished_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "assignment" ADD CONSTRAINT "assignment_sample_id_sample_id_fk" FOREIGN KEY ("sample_id") REFERENCES "public"."sample"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assignment" ADD CONSTRAINT "assignment_parameter_id_test_parameter_id_fk" FOREIGN KEY ("parameter_id") REFERENCES "public"."test_parameter"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assignment" ADD CONSTRAINT "assignment_form_config_id_config_version_id_fk" FOREIGN KEY ("form_config_id") REFERENCES "public"."config_version"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assignment" ADD CONSTRAINT "assignment_requirement_config_id_config_version_id_fk" FOREIGN KEY ("requirement_config_id") REFERENCES "public"."config_version"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assignment" ADD CONSTRAINT "assignment_technician_id_user_id_fk" FOREIGN KEY ("technician_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assignment" ADD CONSTRAINT "assignment_entered_by_user_id_fk" FOREIGN KEY ("entered_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attachment" ADD CONSTRAINT "attachment_uploaded_by_user_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "env_log" ADD CONSTRAINT "env_log_room_id_room_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."room"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "env_log" ADD CONSTRAINT "env_log_equipment_id_equipment_id_fk" FOREIGN KEY ("equipment_id") REFERENCES "public"."equipment"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "env_log" ADD CONSTRAINT "env_log_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request" ADD CONSTRAINT "request_customer_id_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request" ADD CONSTRAINT "request_contact_id_contact_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contact"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request" ADD CONSTRAINT "request_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request" ADD CONSTRAINT "request_confirmed_by_user_id_fk" FOREIGN KEY ("confirmed_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_line" ADD CONSTRAINT "request_line_request_id_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."request"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_line" ADD CONSTRAINT "request_line_parameter_id_test_parameter_id_fk" FOREIGN KEY ("parameter_id") REFERENCES "public"."test_parameter"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sample" ADD CONSTRAINT "sample_request_id_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."request"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "test_session" ADD CONSTRAINT "test_session_parameter_id_test_parameter_id_fk" FOREIGN KEY ("parameter_id") REFERENCES "public"."test_parameter"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "test_session" ADD CONSTRAINT "test_session_technician_id_user_id_fk" FOREIGN KEY ("technician_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "test_session" ADD CONSTRAINT "test_session_room_id_room_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."room"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "asg_sample_idx" ON "assignment" USING btree ("sample_id");--> statement-breakpoint
CREATE INDEX "asg_status_idx" ON "assignment" USING btree ("status");--> statement-breakpoint
CREATE INDEX "asg_form_idx" ON "assignment" USING btree ("form_code");--> statement-breakpoint
CREATE INDEX "env_room_at_idx" ON "env_log" USING btree ("room_id","at");--> statement-breakpoint
CREATE UNIQUE INDEX "request_no_uq" ON "request" USING btree ("no");--> statement-breakpoint
CREATE INDEX "request_customer_idx" ON "request" USING btree ("customer_id");--> statement-breakpoint
CREATE INDEX "request_status_idx" ON "request" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "rline_req_param_uq" ON "request_line" USING btree ("request_id","parameter_id");--> statement-breakpoint
CREATE UNIQUE INDEX "sample_code_uq" ON "sample" USING btree ("code");--> statement-breakpoint
CREATE INDEX "sample_request_idx" ON "sample" USING btree ("request_id");--> statement-breakpoint
CREATE INDEX "sample_status_idx" ON "sample" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "session_code_uq" ON "test_session" USING btree ("code");