--
-- PostgreSQL database dump
--


-- Dumped from database version 19.0
-- Dumped by pg_dump version 19.0

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: drizzle; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA drizzle;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: __drizzle_migrations; Type: TABLE; Schema: drizzle; Owner: -
--

CREATE TABLE drizzle.__drizzle_migrations (
    id integer NOT NULL,
    hash text NOT NULL,
    created_at bigint
);


--
-- Name: __drizzle_migrations_id_seq; Type: SEQUENCE; Schema: drizzle; Owner: -
--

CREATE SEQUENCE drizzle.__drizzle_migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: __drizzle_migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: drizzle; Owner: -
--

ALTER SEQUENCE drizzle.__drizzle_migrations_id_seq OWNED BY drizzle.__drizzle_migrations.id;


--
-- Name: account; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.account (
    id text NOT NULL,
    account_id text NOT NULL,
    provider_id text NOT NULL,
    user_id text NOT NULL,
    access_token text,
    refresh_token text,
    id_token text,
    access_token_expires_at timestamp without time zone,
    refresh_token_expires_at timestamp without time zone,
    scope text,
    password text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone NOT NULL
);


--
-- Name: activity_note; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.activity_note (
    id text NOT NULL,
    entity text NOT NULL,
    entity_id text NOT NULL,
    kind text DEFAULT 'ghi_chu'::text NOT NULL,
    body text NOT NULL,
    mentions jsonb DEFAULT '[]'::jsonb NOT NULL,
    attachment_id text,
    user_id text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: app_meta; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.app_meta (
    key text NOT NULL,
    value text NOT NULL
);


--
-- Name: assignment; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.assignment (
    id text NOT NULL,
    sample_id text NOT NULL,
    parameter_id text NOT NULL,
    form_config_id text,
    requirement_config_id text,
    form_code text,
    attempt integer DEFAULT 1 NOT NULL,
    allocation text,
    technician_id text,
    outsourced boolean DEFAULT false NOT NULL,
    status text DEFAULT 'cho_chuan_bi'::text NOT NULL,
    stages jsonb DEFAULT '[]'::jsonb NOT NULL,
    deviations jsonb DEFAULT '[]'::jsonb NOT NULL,
    inputs jsonb,
    result jsonb,
    session_id text,
    entered_by text,
    entered_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    reviewed_by text,
    reviewed_at timestamp without time zone,
    review_note text,
    cancel_reason text,
    added_note text,
    pause jsonb,
    paused_days integer DEFAULT 0 NOT NULL,
    expected_on date,
    due_on date,
    due_reason text,
    priority text DEFAULT 'thuong'::text NOT NULL,
    locked_by text,
    locked_at timestamp without time zone,
    unused_reason text,
    review_kind text,
    self_check jsonb,
    report_id text
);


--
-- Name: attachment; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.attachment (
    id text NOT NULL,
    entity text NOT NULL,
    entity_id text NOT NULL,
    name text NOT NULL,
    mime text NOT NULL,
    size integer NOT NULL,
    path text NOT NULL,
    sha256 text NOT NULL,
    uploaded_by text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: audit_log; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.audit_log (
    id text NOT NULL,
    at timestamp without time zone DEFAULT now() NOT NULL,
    actor_id text,
    actor_name text,
    action text NOT NULL,
    entity text NOT NULL,
    entity_id text,
    before jsonb,
    after jsonb,
    reason text,
    ip text
);


--
-- Name: calibration; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.calibration (
    id text NOT NULL,
    equipment_id text NOT NULL,
    kind text NOT NULL,
    performed_on date NOT NULL,
    due_on date,
    provider text,
    certificate_no text,
    result text DEFAULT 'dat'::text NOT NULL,
    note text,
    created_by text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: config_version; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.config_version (
    id text NOT NULL,
    kind text NOT NULL,
    code text NOT NULL,
    version integer NOT NULL,
    name text NOT NULL,
    status text DEFAULT 'nhap'::text NOT NULL,
    content jsonb NOT NULL,
    hash text NOT NULL,
    change_note text,
    case_report jsonb,
    created_by text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    submitted_by text,
    submitted_at timestamp without time zone,
    approved_by text,
    approved_at timestamp without time zone,
    review_note text,
    effective_from date
);


--
-- Name: contact; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contact (
    id text NOT NULL,
    customer_id text NOT NULL,
    name text NOT NULL,
    "position" text,
    phone text,
    email text,
    is_default boolean DEFAULT false NOT NULL
);


--
-- Name: counter; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.counter (
    key text NOT NULL,
    value integer DEFAULT 0 NOT NULL
);


--
-- Name: customer; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.customer (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    tax_code text,
    address text DEFAULT ''::text NOT NULL,
    phone text,
    result_email text,
    note text,
    active boolean DEFAULT true NOT NULL,
    print_conclusion boolean DEFAULT false NOT NULL,
    decision_rule text DEFAULT 'gia_tri_cong_bo'::text NOT NULL,
    default_purpose text,
    default_print_note text,
    sample_retention_days integer DEFAULT 30 NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: data_revision; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.data_revision (
    id text NOT NULL,
    assignment_id text NOT NULL,
    kind text NOT NULL,
    inputs jsonb,
    results jsonb,
    reason text,
    user_id text,
    at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: delegation; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.delegation (
    id text NOT NULL,
    from_user_id text NOT NULL,
    to_user_id text NOT NULL,
    role_id text NOT NULL,
    starts_at timestamp without time zone NOT NULL,
    ends_at timestamp without time zone NOT NULL,
    reason text NOT NULL,
    created_by text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    revoked_at timestamp without time zone
);


--
-- Name: env_log; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.env_log (
    id text NOT NULL,
    room_id text NOT NULL,
    equipment_id text,
    at timestamp without time zone DEFAULT now() NOT NULL,
    temperature real NOT NULL,
    humidity real,
    user_id text
);


--
-- Name: equipment; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.equipment (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    serial text,
    maker text,
    measuring_range text,
    room_id text,
    status text DEFAULT 'dang_dung'::text NOT NULL,
    needs_env_log boolean DEFAULT false NOT NULL,
    calibration_months integer DEFAULT 12 NOT NULL,
    note text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: full_process_grant; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.full_process_grant (
    id text NOT NULL,
    user_id text NOT NULL,
    group_nos jsonb,
    from_on date NOT NULL,
    to_on date,
    reason text NOT NULL,
    granted_by text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    revoked_at timestamp without time zone,
    revoked_by text,
    revoke_reason text
);


--
-- Name: intake_batch; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.intake_batch (
    id text NOT NULL,
    code text NOT NULL,
    customer_id text NOT NULL,
    project text,
    note text,
    created_by text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: market_price; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.market_price (
    parameter_id text NOT NULL,
    competitor text NOT NULL,
    price integer NOT NULL,
    source text
);


--
-- Name: material_group; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.material_group (
    id text NOT NULL,
    no integer NOT NULL,
    name text NOT NULL,
    active boolean DEFAULT true NOT NULL
);


--
-- Name: nonconformity; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.nonconformity (
    id text NOT NULL,
    no integer NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    source text DEFAULT 'bao_cao'::text NOT NULL,
    related jsonb DEFAULT '{}'::jsonb NOT NULL,
    status text DEFAULT 'mo'::text NOT NULL,
    decision text,
    action text,
    reported_by text,
    reported_at timestamp without time zone DEFAULT now() NOT NULL,
    decided_by text,
    decided_at timestamp without time zone
);


--
-- Name: note_mention; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.note_mention (
    id text NOT NULL,
    note_id text NOT NULL,
    user_id text NOT NULL,
    read_at timestamp without time zone
);


--
-- Name: payment; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment (
    id text NOT NULL,
    request_id text NOT NULL,
    amount integer NOT NULL,
    paid_on date NOT NULL,
    method text DEFAULT 'chuyen_khoan'::text NOT NULL,
    note text,
    created_by text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: report; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.report (
    id text NOT NULL,
    no text NOT NULL,
    sample_id text NOT NULL,
    revision integer DEFAULT 0 NOT NULL,
    replaces_id text,
    replace_reason text,
    status text DEFAULT 'hieu_luc'::text NOT NULL,
    replaced_by_id text,
    approved_by text NOT NULL,
    approver_title text NOT NULL,
    issued_at timestamp without time zone DEFAULT now() NOT NULL,
    snapshot jsonb NOT NULL,
    pdf_path text NOT NULL,
    sha256 text NOT NULL,
    verify_token text NOT NULL,
    sent_at timestamp without time zone,
    sent_via text,
    sent_by text,
    kind text DEFAULT 'du'::text NOT NULL,
    root_id text,
    supplement_no integer DEFAULT 0 NOT NULL,
    assignment_ids jsonb DEFAULT '[]'::jsonb NOT NULL,
    partial_reason text,
    self_issued boolean DEFAULT false NOT NULL,
    self_check jsonb,
    post_review text,
    post_review_mandatory boolean DEFAULT false NOT NULL,
    post_review_reasons jsonb DEFAULT '[]'::jsonb NOT NULL,
    post_review_due date,
    post_review_by text,
    post_review_at timestamp without time zone,
    post_review_note text,
    sent_to text
);


--
-- Name: request; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.request (
    id text NOT NULL,
    no text,
    customer_id text NOT NULL,
    contact_id text,
    channel text DEFAULT 'email'::text NOT NULL,
    customer_ref text,
    delivery_record text,
    purpose text,
    cert_no text,
    print_conclusion boolean DEFAULT false NOT NULL,
    decision_rule text DEFAULT 'gia_tri_cong_bo'::text NOT NULL,
    print_note text,
    group_no integer NOT NULL,
    received_on date NOT NULL,
    due_on date,
    status text DEFAULT 'nhap'::text NOT NULL,
    note text,
    cancel_reason text,
    created_by text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    confirmed_by text,
    confirmed_at timestamp without time zone,
    capability_note text,
    contract_no text,
    sampled_by text,
    retain_sample boolean DEFAULT true NOT NULL,
    priority text DEFAULT 'thuong'::text NOT NULL,
    batch_id text
);


--
-- Name: request_line; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.request_line (
    id text NOT NULL,
    request_id text NOT NULL,
    parameter_id text NOT NULL,
    qty integer DEFAULT 1 NOT NULL,
    catalog_price integer,
    applied_price integer,
    price_reason text,
    outsourced boolean DEFAULT false NOT NULL,
    price_pending boolean DEFAULT false NOT NULL,
    price_approved_by text
);


--
-- Name: role; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.role (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    description text DEFAULT ''::text NOT NULL,
    requires_2fa boolean DEFAULT false NOT NULL,
    system boolean DEFAULT false NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: role_permission; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.role_permission (
    role_id text NOT NULL,
    permission text NOT NULL
);


--
-- Name: room; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.room (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    temp_min real,
    temp_max real,
    hum_min real,
    hum_max real,
    active boolean DEFAULT true NOT NULL
);


--
-- Name: sample; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sample (
    id text NOT NULL,
    code text,
    request_id text NOT NULL,
    seq integer NOT NULL,
    name_raw text NOT NULL,
    attrs jsonb DEFAULT '{}'::jsonb NOT NULL,
    origin text,
    sampling_place text,
    seal_no text,
    received_qty real,
    required_qty real,
    condition text,
    status text DEFAULT 'nhap'::text NOT NULL,
    retain_until date,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    retain_location text,
    reopen_reason text,
    disposed_at timestamp without time zone,
    disposed_by text,
    cancel_reason text,
    reopen_report_id text
);


--
-- Name: sample_transfer; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sample_transfer (
    id text NOT NULL,
    sample_id text NOT NULL,
    from_who text NOT NULL,
    to_who text NOT NULL,
    location text,
    note text,
    at timestamp without time zone DEFAULT now() NOT NULL,
    recorded_by text
);


--
-- Name: saved_filter; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.saved_filter (
    id text NOT NULL,
    user_id text NOT NULL,
    list text NOT NULL,
    name text NOT NULL,
    query text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: session; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.session (
    id text NOT NULL,
    expires_at timestamp without time zone NOT NULL,
    token text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone NOT NULL,
    ip_address text,
    user_agent text,
    user_id text NOT NULL
);


--
-- Name: staff_certificate; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.staff_certificate (
    id text NOT NULL,
    user_id text NOT NULL,
    field text NOT NULL,
    certificate_no text,
    issuer text,
    issued_on date,
    expires_on date,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: standard_doc; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.standard_doc (
    id text NOT NULL,
    code text NOT NULL,
    title text NOT NULL,
    kind text DEFAULT 'tcvn'::text NOT NULL,
    status text DEFAULT 'hieu_luc'::text NOT NULL,
    replaced_by text,
    note text,
    last_checked_on date,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: subcontract; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.subcontract (
    id text NOT NULL,
    assignment_id text NOT NULL,
    subcontractor_id text NOT NULL,
    sent_on date NOT NULL,
    sent_by text,
    received_on date,
    report_no text,
    result_text text,
    file_path text,
    file_sha256 text,
    received_by text
);


--
-- Name: subcontractor; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.subcontractor (
    id text NOT NULL,
    name text NOT NULL,
    capability text,
    contact_name text,
    phone text,
    email text,
    note text,
    active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: test_package; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.test_package (
    id text NOT NULL,
    group_no integer NOT NULL,
    name text NOT NULL,
    parameter_codes jsonb DEFAULT '[]'::jsonb NOT NULL,
    active boolean DEFAULT true NOT NULL,
    created_by text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: test_parameter; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.test_parameter (
    id text NOT NULL,
    code text NOT NULL,
    group_id text NOT NULL,
    seq integer NOT NULL,
    norm_code text,
    name text NOT NULL,
    unit text DEFAULT 'Mẫu'::text NOT NULL,
    standards text,
    note text,
    turnaround_days integer,
    report_precision real,
    outsourced boolean DEFAULT false NOT NULL,
    subcontractor_id text,
    self_declared boolean DEFAULT true NOT NULL,
    active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: test_price; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.test_price (
    id text NOT NULL,
    parameter_id text NOT NULL,
    price integer NOT NULL,
    effective_from date NOT NULL,
    reason text,
    created_by text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: test_session; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.test_session (
    id text NOT NULL,
    code text NOT NULL,
    form_code text,
    parameter_id text,
    technician_id text NOT NULL,
    mode text DEFAULT 'truc_tiep'::text NOT NULL,
    equipment jsonb DEFAULT '[]'::jsonb NOT NULL,
    room_id text,
    temperature real,
    humidity real,
    paper_photo text,
    status text DEFAULT 'mo'::text NOT NULL,
    started_at timestamp without time zone DEFAULT now() NOT NULL,
    finished_at timestamp without time zone
);


--
-- Name: two_factor; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.two_factor (
    id text NOT NULL,
    secret text NOT NULL,
    backup_codes text NOT NULL,
    user_id text NOT NULL,
    verified boolean DEFAULT true,
    failed_verification_count integer DEFAULT 0,
    locked_until timestamp without time zone
);


--
-- Name: user; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."user" (
    id text NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    email_verified boolean DEFAULT false NOT NULL,
    image text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    two_factor_enabled boolean DEFAULT false,
    title text DEFAULT ''::text,
    active boolean DEFAULT true
);


--
-- Name: user_role; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_role (
    user_id text NOT NULL,
    role_id text NOT NULL
);


--
-- Name: verification; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.verification (
    id text NOT NULL,
    identifier text NOT NULL,
    value text NOT NULL,
    expires_at timestamp without time zone NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: verification_item; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.verification_item (
    code text NOT NULL,
    title text NOT NULL,
    source text DEFAULT ''::text NOT NULL,
    level text DEFAULT 'r'::text NOT NULL,
    action text DEFAULT ''::text NOT NULL,
    due_on date,
    verified_by text,
    verified_on date,
    evidence text,
    note text,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: __drizzle_migrations id; Type: DEFAULT; Schema: drizzle; Owner: -
--

ALTER TABLE ONLY drizzle.__drizzle_migrations ALTER COLUMN id SET DEFAULT nextval('drizzle.__drizzle_migrations_id_seq'::regclass);


--
-- Data for Name: __drizzle_migrations; Type: TABLE DATA; Schema: drizzle; Owner: -
--

INSERT INTO drizzle.__drizzle_migrations VALUES (1, '0a00f1712e980dedf3514710a4aba3bfc2c44820617c3be4b47b9dcbbd27f133', 1795669304769);
INSERT INTO drizzle.__drizzle_migrations VALUES (2, 'e38d5342186051a8839d38c3f34f10a20ad13105f7115f2f70dbea528967f285', 1795696071735);
INSERT INTO drizzle.__drizzle_migrations VALUES (34, 'd9366c2ea8f6408185af43583c63fc6d4a58b076d4d48c0511c15d44c205e7e5', 1795697726163);
INSERT INTO drizzle.__drizzle_migrations VALUES (67, '5a97a9c9128d02ad214ad3564a2330535f52aff8983af717b1c8e11101451756', 1795700721087);
INSERT INTO drizzle.__drizzle_migrations VALUES (100, 'e45e03c96a6de871f8f4b4563baa1dc5768a3d1eef049bae7c9c6879026664e7', 1795703435711);
INSERT INTO drizzle.__drizzle_migrations VALUES (133, 'cfc24588067e680944cf9029db60ad1ccc8e413837bc7fc37d511c39506e022b', 1795704006296);
INSERT INTO drizzle.__drizzle_migrations VALUES (166, '76ae38956704804855243f93bcc2e536da12907bd1e74fc8446425e297f3c5d8', 1795705762257);
INSERT INTO drizzle.__drizzle_migrations VALUES (199, 'bbea44b1777e6d68b791e638bf97a4778de01366ca75463caf6ba8d1c2a8be92', 1795751674083);
INSERT INTO drizzle.__drizzle_migrations VALUES (232, '8a3dcb69ef961a4518a001f7c62f2b620b3bd9bfeb497c9ea2190fdfca8da622', 1795752437466);
INSERT INTO drizzle.__drizzle_migrations VALUES (265, 'f6fb6ec0e8a19dc1cd26e41bc21e6a73170ab234297041ab3ac6c9465c63f5d9', 1795752827428);
INSERT INTO drizzle.__drizzle_migrations VALUES (298, 'c7d59e71c7f234aeec9659d844bdf2fa321fd9dea558c7d9175d80ba551d3ef0', 1795753840695);
INSERT INTO drizzle.__drizzle_migrations VALUES (331, '6e958a11ba27e57b46c312ef5475d089bcc75a44929065e953f0dfaf0bdbef19', 1795769091862);
INSERT INTO drizzle.__drizzle_migrations VALUES (364, '9cd627fb864cdadd6855d9102e594b35422250a43349c0ae452b34d426ee829b', 1795772072576);
INSERT INTO drizzle.__drizzle_migrations VALUES (397, '74a49dfceb06a6f977c9c3d9401c4545fccda7e7c5ff3c215922670ca281cccf', 1795833938810);
INSERT INTO drizzle.__drizzle_migrations VALUES (430, '4afac8938fa8091474710d6957a223bc7015967e4e6fce581a8e10d680b0efc4', 1796100268795);
INSERT INTO drizzle.__drizzle_migrations VALUES (463, '9be32499d7e7ebf55072ecb88dca89815aef2c8b5bde61aa0b9b0a2aadc012f2', 1796104800460);


--
-- Data for Name: account; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.account VALUES ('rwC2wXN6glbAXdmWS3xR5qlp8ssmX9OH', 'oUKFJQeL4bL1fybkQK39QJhZHqFoiUAQ', 'credential', 'oUKFJQeL4bL1fybkQK39QJhZHqFoiUAQ', NULL, NULL, NULL, NULL, NULL, NULL, '1d948e553151633459a70f3d57c94123:69016585f5195998c14a3fe99e96a46ccc777028a8f541011cfd5527349b80a162e4f52d47cdfe54b50cafcd6c1769a5faa7a798b07dcec8f7a50351461e12e8', '2026-11-26 12:35:10.085', '2026-11-26 12:35:10.085');
INSERT INTO public.account VALUES ('UwG1KPbvaDbfyO6cOQlieAbNNTCXEVPL', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'credential', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', NULL, NULL, NULL, NULL, NULL, NULL, '3bd6e942111b84b500b3205cc1e67999:ce583c82afa136f80587f52aa043ed22ac76161dd3a54aa79b2f71b4cf1b54891cbd99dcef238be1dc6aca993321597a734c05f6b0162e6c8cd6b43c4cbd45f7', '2026-11-26 12:35:10.187', '2026-11-26 12:35:10.187');
INSERT INTO public.account VALUES ('oQxz81gqBF5hbi4S5y3RqHgaNtHqmfBe', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'credential', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', NULL, NULL, NULL, NULL, NULL, NULL, '2ad9ae29ef564923a81e33198036f376:8aa4d62d92fbbfbe2a607c6a48ba1fc861adeff8280675575041908c36be8bf284ce381776a9d5b6354630a7a4671c589ab9921c0fc93f6e8ef87dba9053a77e', '2026-11-26 12:35:10.286', '2026-11-26 12:35:10.286');
INSERT INTO public.account VALUES ('MrpZ5FjP9k2LVVfYWdhuJHCDF2zd7o81', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'credential', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', NULL, NULL, NULL, NULL, NULL, NULL, '2849d3e8a517dbdba350820feafa43ac:ade00d2ff29d5780df1d377c1249bdb386cfdbba70b6c864c410d00df451ef6f33508c4fde7158a408e1569ccfd29e43c2600da811a415e0d5c04222654da7e9', '2026-11-26 12:35:10.385', '2026-11-26 12:35:10.385');
INSERT INTO public.account VALUES ('gambVHq4tgKomqYEuOeUaEkI3WnVEwC9', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'credential', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', NULL, NULL, NULL, NULL, NULL, NULL, 'fd52c35a2875f0ecd8926d57a4b4695b:ac8756c20379b57386fd1ee1c7c5baa5f25097b326f8e40375e9404f4909a1c4c9b3041448a7e5a7096382ce8d848e40cd3197f8493c8a5193dfd7e12f1ff28f', '2026-11-26 12:35:10.483', '2026-11-26 12:35:10.483');
INSERT INTO public.account VALUES ('j5yXfcNgfjcdNeZBHCxWcOR1KlqUo0Uq', 'gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', 'credential', 'gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', NULL, NULL, NULL, NULL, NULL, NULL, '3bb3ae4c2640bc6e13329fd3a9647786:6f25bed158a9c49d112c28c1b65789f525adc210c3c1fcb3f3b59cadbc1a00597d7b6f71bf9957a34c2587310e59892da93fe896e0dccec58d2e9f83c0047d85', '2026-11-26 12:35:10.581', '2026-11-26 12:35:10.581');
INSERT INTO public.account VALUES ('QZUyhxz04ddfhoi3WwOR8N5WQjfqIUUy', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', 'credential', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', NULL, NULL, NULL, NULL, NULL, NULL, 'af4af6578bd9df5f4fa65a520434965a:3ce6fd0d36e3036f372120ad8e53c90edb5def172d6dd917421e2012c1c58e7bc09797bf8ef647bed3436e23c1c85c13aa06058591ceac16abd38c92fdd96ccd', '2026-11-26 12:35:10.682', '2026-11-26 12:35:10.682');
INSERT INTO public.account VALUES ('g8zG1yIS0uFymrRGvUm09hm16EalxLyq', 'Oo9VKHqoTa7VDuRl2c1Qlmm11LRk09A6', 'credential', 'Oo9VKHqoTa7VDuRl2c1Qlmm11LRk09A6', NULL, NULL, NULL, NULL, NULL, NULL, '677b2348cd55c823c08b263525c47afc:76d7f85b6400cfd7ef5368dae5ac9aef3b36ea6d5ee0e75be7db14c9b6814cffef25f0beac95e6585af2dc7cd33a764d97e09e1bafcbc42aa09b7e2d779fc6c1', '2026-11-26 12:35:10.78', '2026-11-26 12:35:10.78');
INSERT INTO public.account VALUES ('Mz0gexcXKJSVemUX9sF6cJKp83PiGqnV', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'credential', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL, NULL, NULL, '574d8afd62058e8bcd1ff4b199276f99:00a2ec0c7b1f5830b4f6c9145bb40e1e8b87c0f1e573ea2bdfb722526f7eb5f6c23fde262a0c8f1828e826d4e00d956f39347218a1c70c092a161082134eb249', '2026-11-27 05:35:10.378', '2026-11-27 05:35:10.378');
INSERT INTO public.account VALUES ('ivkZ1shRxh4R43yRSdspUI8VO6PJIbqK', 'lBCLFdBbdsRpsQi2BM1Wg9QgHPf31jPp', 'credential', 'lBCLFdBbdsRpsQi2BM1Wg9QgHPf31jPp', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-11-26 12:35:07.118', '2026-11-26 12:35:07.118');


--
-- Data for Name: activity_note; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.activity_note VALUES ('d44c9664-1b80-4a8d-a90e-22a8c019647c', 'request', '0295f32b-f2b6-4d7b-badc-c284a7165742', 'ghi_chu', '⚠ Cảnh báo lúc nhận mẫu: Xác định cường độ bền nén: căn cứ kỹ thuật chưa xác minh 🔴 – chưa phát hành phiếu được; hẹn khách sau khi QLKT xác minh · Xác định cường độ bền uốn: biểu mẫu tính chưa được Giám đốc duyệt – chưa phát hành phiếu được; hẹn khách sau khi QLKT xác minh · Xác định độ hút nước: biểu mẫu tính chưa được Giám đốc duyệt – chưa phát hành phiếu được; hẹn khách sau khi QLKT xác minh · Không có thử nghiệm viên nào có chứng chỉ còn hạn cho lĩnh vực “Gạch xây”', '[]', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-28 10:16:57.261');
INSERT INTO public.activity_note VALUES ('bd136793-0446-4729-afbe-6c54310cd3cc', 'request', '270b7482-ebcc-4f83-82c3-0d302c4646f5', 'ghi_chu', '⚠ Cảnh báo lúc nhận mẫu: Xác định cường độ bền nén: căn cứ kỹ thuật chưa xác minh 🔴 – chưa phát hành phiếu được; hẹn khách sau khi QLKT xác minh · Xác định cường độ bền uốn: biểu mẫu tính chưa được Giám đốc duyệt – chưa phát hành phiếu được; hẹn khách sau khi QLKT xác minh · Xác định độ hút nước: biểu mẫu tính chưa được Giám đốc duyệt – chưa phát hành phiếu được; hẹn khách sau khi QLKT xác minh · Không có thử nghiệm viên nào có chứng chỉ còn hạn cho lĩnh vực “Gạch xây”', '[]', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-12-02 03:48:38.698');
INSERT INTO public.activity_note VALUES ('e2b0b91a-97db-4d40-813e-076f49dc0a5a', 'request', 'a74733aa-aa80-40a8-aeeb-f281204b0d91', 'ghi_chu', 'Ghi chú thử khi nghiệm thu 02/12', '[]', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-12-02 06:18:51.198');
INSERT INTO public.activity_note VALUES ('206283ea-922c-4483-b6ab-957fbf1df131', 'request', 'a74733aa-aa80-40a8-aeeb-f281204b0d91', 'ghi_chu', 'Ghi chú thử khi nghiệm thu 02/12', '[]', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-12-03 03:13:08.93');


--
-- Data for Name: app_meta; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.app_meta VALUES ('chuyen_doi_3_tang_chi_tieu', '{"at":"2026-12-01T05:30:10.198Z","moved":17,"before":{"da_phat_hanh":4,"cho_chuan_bi":12,"dang_chuan_bi":5,"da_nhap":8,"thu_lai":1,"den_han":1,"da_soat_xet":1},"after":{"da_phat_hanh":4,"den_han":18,"da_nhap":8,"thu_lai":1,"da_soat_xet":1}}');
INSERT INTO public.app_meta VALUES ('known_permissions', '["he_thong.nguoi_dung","he_thong.vai_tro","he_thong.uy_quyen","he_thong.nhat_ky","danh_muc.khach_hang.xem","danh_muc.khach_hang","danh_muc.thiet_bi.xem","danh_muc.thiet_bi","danh_muc.chi_tieu.xem","danh_muc.chi_tieu","tiep_nhan.tao","tiep_nhan.sua_gia","thu_nghiem.phan_cong","thu_nghiem.nhap","thu_nghiem.moi_truong","thu_nghiem.thue_ngoai","thu_nghiem.tam_dung","ket_qua.soat_xet","ket_qua.duyet","ket_qua.ban_thay_the","ket_qua.phat_hanh_tung_phan","ket_qua.cap_lam_tron","ket_qua.cach_kiem","cau_hinh.xem","cau_hinh.sua_bang","cau_hinh.duyet","tai_chinh.cong_no","tai_chinh.gia_thi_truong","chat_luong.bao_khong_phu_hop","chat_luong.hau_kiem"]');
INSERT INTO public.app_meta VALUES ('chuyen_doi_theo_viec', '{"at":"2026-11-27T09:11:12.746Z","before":{"cho_chuan_bi":3,"dang_chuan_bi":3,"da_nhap":2,"den_han":4,"thu_lai":1},"after":{"cho_chuan_bi":3,"dang_chuan_bi":3,"thu_lai":1,"den_han":4,"da_nhap":2},"reports":0,"issued":0}');
INSERT INTO public.app_meta VALUES ('du_lieu_trinh_dien', '{"at":"2026-12-02T05:51:44.528Z","cases":{"Phiếu nháp – in được báo giá":"phiếu nháp","Giá chờ Giám đốc duyệt (chặn Nhận mẫu)":"phiếu nháp","Phiếu hủy có lý do":"00007.26/VLXD.ASIA-VDBQ","Cát – có kết quả, chờ kiểm":"00008.26/VLXD.ASIA-VDBT","Đá dăm – còn 1 chỉ tiêu chờ thử":"00009.26/VLXD.ASIA-VDBT","Gạch bê tông – có kết quả, chờ kiểm":"00010.26/VLXD.ASIA-VDBT","Keo dán gạch – đã kiểm, bị chặn phát hành vì căn cứ chưa xác minh":"00011.26/VLXD.ASIA-VDXD","Ống nhựa HDPE – đã kiểm, bị chặn phát hành vì căn cứ chưa xác minh":"00012.26/VLXD.ASIA-VDBT","Thử lại do số đo lệch quá giới hạn (máy tự tạo lần 2)":"00013.26/VLXD.ASIA-VDXD","Quá hạn – bê tông chờ thử":"00014.26/VLXD.ASIA-VDBQ","Hạn hôm nay":"00015.26/VLXD.ASIA-VDBT","Phiếu gấp – mới nhận":"00016.26/VLXD.ASIA-VDXD","Tạm dừng vì thiếu vật tư":"00017.26/VLXD.ASIA-VDXD","Bị người kiểm trả lại":"00018.26/VLXD.ASIA-VDBT","Không thử được – tạo lần thử mới":"00019.26/VLXD.ASIA-VDBQ","Thuê ngoài – chờ gửi · đã gửi · đã nhận kết quả":"00020.26/VLXD.ASIA-VDBQ","Hủy một mẫu trong phiếu":"00021.26/VLXD.ASIA-VDGM","Chờ Giám đốc duyệt – duyệt được ngay":"00022.26/VLXD.ASIA-VDBT","Hút nước gạch – 1 đạt, 1 không đạt – đã trả, thu đủ (Hoàn tất)":"00023.26/VLXD.ASIA-VDGM","Đã phát hành – chờ trả khách":"00024.26/VLXD.ASIA-VDXD","Phát hành từng phần rồi bổ sung -B1 – đã trả, còn nợ một nửa":"00025.26/VLXD.ASIA-VDBT","Phát hành từng phần – còn chỉ tiêu đang thử":"00026.26/VLXD.ASIA-VDBT","Bản thay thế -R1 – đã trả, chưa thu tiền":"00027.26/VLXD.ASIA-VDBQ"}}');


--
-- Data for Name: assignment; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.assignment VALUES ('e2029f56-e4dc-4bca-8c77-2c40d19f4b54', '19be4fb6-fd24-403f-9225-55a8b96cf40b', '2bc789e3-74ca-4c2a-bc8e-5af1f93bdebb', NULL, NULL, NULL, 1, NULL, NULL, false, 'da_phat_hanh', '[]', '[]', '{}', '{"pass": null, "rows": {}, "flags": [{"code": "KHONG_BM", "level": "canh_bao", "message": "Chỉ tiêu chưa có biểu mẫu tính – kết quả nhập trực tiếp, soát xét kỹ"}], "checks": [], "direct": true, "errors": [], "retest": false, "results": [{"key": "kq", "full": "1,65", "step": 0, "unit": "g/cm3", "label": "Kết quả", "published": "1,65"}], "complete": true, "rejected": [], "rowLabels": []}', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-11-27 09:13:27.471', '2026-11-27 09:12:06.735', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-27 09:13:43.064', NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, 'ac87a38f-cb12-4bbf-a2c5-df74e05b4a34');
INSERT INTO public.assignment VALUES ('5df46fac-0dbb-4bb3-a3c4-b4123ce5d143', '975e919f-3dff-4516-a7f6-f9ef0712cd4c', '9131e9f0-65ef-4cb0-b209-fccbdd0397b9', '5b46ebed-5161-46d4-968a-f713d31fe665', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-UON', 1, 'viên 6–10', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', false, 'den_han', '[{"days": 3, "name": "Ngâm/dưỡng mẫu, trát gối", "doneAt": null, "startedAt": "2026-11-27T04:29:21.462Z"}, {"name": "Uốn mẫu", "hours": 1, "doneAt": null, "startedAt": null}]', '[]', NULL, NULL, '032a3a00-d30c-4ff0-bdfa-8a595701467a', NULL, NULL, '2026-11-26 14:23:39.105', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-04', NULL, NULL, 'thuong', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-12-01 05:31:51.231', NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('4cbb661f-0a0b-473f-80c3-9f50c6ad8feb', '9903cb61-de00-47d5-9d02-ae8d84070793', 'bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', NULL, NULL, NULL, 1, 'viên 1–5', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_nhap', '[]', '[]', '{}', '{"pass": null, "rows": {}, "flags": [{"code": "KHONG_BM", "level": "canh_bao", "message": "Chỉ tiêu chưa có biểu mẫu tính – kết quả nhập trực tiếp, kiểm kỹ"}], "checks": [], "direct": true, "errors": [], "retest": false, "results": [{"key": "kq", "full": "Đạt", "step": 0, "unit": "Tổ mẫu", "label": "Kết quả", "published": "Đạt"}], "complete": true, "rejected": [], "rowLabels": []}', '1535fb5e-7739-46ce-a974-8fc26684a216', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-11-28 10:21:35.426', '2026-11-26 14:23:39.115', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-04', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('e4f8b64b-c92b-4ca7-ae1a-de8916bf197f', 'da1a266e-4e18-4ebb-a189-82c38efddde6', '9131e9f0-65ef-4cb0-b209-fccbdd0397b9', '5b46ebed-5161-46d4-968a-f713d31fe665', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-UON', 1, 'viên 6–10', NULL, false, 'den_han', '[{"days": 3, "name": "Ngâm/dưỡng mẫu, trát gối", "doneAt": null, "startedAt": null}, {"name": "Uốn mẫu", "hours": 1, "doneAt": null, "startedAt": null}]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-11-28 00:15:20.684', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-07', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('07bd57da-1659-40f9-a024-b17d8f834c8d', '975e919f-3dff-4516-a7f6-f9ef0712cd4c', '4c64ba65-54ab-46f9-acb8-89a749e057db', '69ab87f7-5968-4332-8e64-3ae0b6ec50f4', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-NEN', 1, 'viên 1–5', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', false, 'thu_lai', '[{"days": 3, "name": "Ngâm/dưỡng mẫu, trát mặt", "doneAt": "2026-11-26T14:24:46.875Z", "startedAt": "2026-11-26T14:24:34.659Z"}, {"name": "Nén mẫu", "hours": 1, "doneAt": null, "startedAt": null}]', '[{"at": "2026-11-26T14:24:46.875Z", "by": "Demo Trưởng phòng", "text": "Ngâm/dưỡng mẫu, trát mặt: 0,0 giờ thay vì 72 giờ – Thử nghiệm phần mềm – mô phỏng", "print": true}]', '{"P": [80, 82, 30, 81, 200], "a1": [100, 100, 100, 100, 100], "a2": [100, 100, 100, 100, 100], "b1": [100, 100, 100, 100, 100], "b2": [100, 100, 100, 100, 100]}', '{"pass": null, "rows": {"P": ["80", "82", "30", "81", "200"], "R": ["8", "8.2", "3", "8.1", "20"], "S": ["10000", "10000", "10000", "10000", "10000"], "a1": ["100", "100", "100", "100", "100"], "a2": ["100", "100", "100", "100", "100"], "b1": ["100", "100", "100", "100", "100"], "b2": ["100", "100", "100", "100", "100"]}, "flags": [{"code": "THU_LAI", "level": "chan", "message": "2 viên lệch > 35 % so với trung bình → phải thử lại bằng mẫu khác (TCVN 6355-2:2009 – cần đối chiếu bản gốc (V02))"}], "checks": [], "errors": [], "retest": true, "results": [], "complete": true, "rejected": [2, 4], "rowLabels": ["1", "2", "3", "4", "5"], "configVersion": 1}', 'dccc9e38-234a-4dc6-a9ee-8672fa260ffa', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-11-26 14:25:27.812', '2026-11-26 14:23:39.102', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-04', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('5324992c-b136-48e7-af36-741b173d4c7f', '975e919f-3dff-4516-a7f6-f9ef0712cd4c', '4c64ba65-54ab-46f9-acb8-89a749e057db', '69ab87f7-5968-4332-8e64-3ae0b6ec50f4', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-NEN', 2, 'viên dự phòng', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_nhap', '[{"name": "Nén mẫu", "hours": 1, "doneAt": null, "startedAt": null}]', '[]', '{"P": [78.96, 83.21, 74.02, 89.88, 75.5], "a1": [105, 106, 103, 103, 105], "a2": [105, 106, 103, 103, 105], "b1": [95, 94, 94, 95, 93], "b2": [95, 94, 94, 95, 93]}', '{"pass": true, "rows": {"P": ["78.96", "83.21", "74.02", "89.88", "75.5"], "R": ["7.91578947368", "8.35106382979", "7.64511464573", "9.18548799182", "7.73169482847"], "S": ["9975", "9964", "9682", "9785", "9765"], "a1": ["105", "106", "103", "103", "105"], "a2": ["105", "106", "103", "103", "105"], "b1": ["95", "94", "94", "95", "93"], "b2": ["95", "94", "94", "95", "93"]}, "flags": [], "checks": [{"key": "nen_tb", "pass": true, "label": "Cường độ nén trung bình", "print": "≥ 5 MPa", "result": "R_tb"}, {"key": "nen_min", "pass": true, "label": "Cường độ nén nhỏ nhất một viên", "print": "≥ 3,5 MPa", "result": "R_min"}], "errors": [], "retest": false, "results": [{"key": "R_tb", "full": "8.1658301539", "step": 0.1, "unit": "MPa", "label": "Cường độ nén trung bình", "published": "8,2"}, {"key": "R_min", "full": "7.64511464573", "step": 0.1, "unit": "MPa", "label": "Cường độ nén nhỏ nhất của một viên", "published": "7,6"}], "complete": true, "rejected": [], "rowLabels": ["1", "2", "3", "4", "5"], "configVersion": 1}', '53912e81-9e36-459e-895d-892fbf27984e', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-11-27 04:01:18.897', '2026-11-26 14:25:27.812', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-04', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('596d0db2-e018-4aaa-bfc4-2fcda4f19b85', 'da1a266e-4e18-4ebb-a189-82c38efddde6', 'bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', NULL, NULL, NULL, 1, 'viên 1–5', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', false, 'da_nhap', '[]', '[]', '{}', '{"pass": null, "rows": {}, "flags": [{"code": "KHONG_BM", "level": "canh_bao", "message": "Chỉ tiêu chưa có biểu mẫu tính – kết quả nhập trực tiếp, kiểm kỹ"}], "checks": [], "direct": true, "errors": [], "retest": false, "results": [{"key": "kq", "full": "Đạt", "step": 0, "unit": "Tổ mẫu", "label": "Kết quả", "published": "Đạt"}], "complete": true, "rejected": [], "rowLabels": []}', 'cdb60a13-cf2f-48b6-99d2-a85b82ce1ef8', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-28 10:18:11.659', '2026-11-28 00:15:20.672', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('9c788907-60ee-4905-8d84-be4527607199', '9903cb61-de00-47d5-9d02-ae8d84070793', '4c64ba65-54ab-46f9-acb8-89a749e057db', '69ab87f7-5968-4332-8e64-3ae0b6ec50f4', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-NEN', 1, 'viên 1–5', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'den_han', '[{"days": 3, "name": "Ngâm/dưỡng mẫu, trát mặt", "doneAt": "2026-11-26T14:24:46.877Z", "startedAt": "2026-11-26T14:24:34.661Z"}, {"name": "Nén mẫu", "hours": 1, "doneAt": null, "startedAt": null}]', '[{"at": "2026-11-26T14:24:46.877Z", "by": "Demo Trưởng phòng", "text": "Ngâm/dưỡng mẫu, trát mặt: 0,0 giờ thay vì 72 giờ – Thử nghiệm phần mềm – mô phỏng", "print": true}]', NULL, NULL, 'c6f82382-f84f-475b-9c06-e257b1fd905e', NULL, NULL, '2026-11-26 14:23:39.119', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-04', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('6ef07f9f-37bc-4d11-8974-818e76cdb6a7', 'fcf9d8fd-a901-43cd-9052-7890a50b1aaf', '517d7092-c3e8-4aeb-aa4a-b6f466559228', 'e305ab47-f8dd-4baf-b11a-4ca69d3842c2', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-HUT-NUOC', 1, 'viên 11–15', NULL, false, 'den_han', '[{"name": "Sấy 105–110 °C đến khối lượng không đổi (2 lần cân cách ≥ 3 h, chênh ≤ 0,2 %)", "hours": 24, "doneAt": null, "startedAt": "2026-11-28T03:09:08.650Z"}, {"name": "Để nguội", "hours": 2, "doneAt": null, "startedAt": null}, {"name": "Ngâm nước 27 ± 2 °C, mực nước cao hơn mẫu ≥ 20 mm", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Lau mặt, cân trong ≤ 3 phút sau khi vớt", "doneAt": null, "startedAt": null}]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-11-26 14:23:39.096', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-04', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('df4a7bef-43c1-449e-addc-9cc540834c5c', 'e00e0a25-381a-4774-bf20-e845543cf3d8', '9131e9f0-65ef-4cb0-b209-fccbdd0397b9', '5b46ebed-5161-46d4-968a-f713d31fe665', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-UON', 1, 'viên 6–10', NULL, false, 'den_han', '[{"days": 3, "name": "Ngâm/dưỡng mẫu, trát gối", "doneAt": null, "startedAt": null}, {"name": "Uốn mẫu", "hours": 1, "doneAt": null, "startedAt": null}]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-11-28 10:16:57.209', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-07', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('6cb985a8-efdb-4583-8063-c4e13681bc2a', 'fcf9d8fd-a901-43cd-9052-7890a50b1aaf', '4c64ba65-54ab-46f9-acb8-89a749e057db', '69ab87f7-5968-4332-8e64-3ae0b6ec50f4', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-NEN', 1, 'viên 1–5', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', false, 'da_nhap', '[{"days": 3, "name": "Ngâm/dưỡng mẫu, trát mặt", "doneAt": "2026-11-26T14:24:46.872Z", "startedAt": "2026-11-26T14:24:34.654Z"}, {"name": "Nén mẫu", "hours": 1, "doneAt": null, "startedAt": null}]', '[{"at": "2026-11-26T14:24:46.872Z", "by": "Demo Trưởng phòng", "text": "Ngâm/dưỡng mẫu, trát mặt: 0,0 giờ thay vì 72 giờ – Thử nghiệm phần mềm – mô phỏng", "print": true}]', '{"P": [78.96, 83.21, 74.02, 89.88, 74.81], "a1": [105, 106, 103, 103, 105], "a2": [105, 106, 103, 103, 105], "b1": [95, 94, 94, 95, 93], "b2": [95, 94, 94, 95, 93]}', '{"pass": true, "rows": {"P": ["78.96", "83.21", "74.02", "89.88", "74.81"], "R": ["7.91578947368", "8.35106382979", "7.64511464573", "9.18548799182", "7.6610343062"], "S": ["9975", "9964", "9682", "9785", "9765"], "a1": ["105", "106", "103", "103", "105"], "a2": ["105", "106", "103", "103", "105"], "b1": ["95", "94", "94", "95", "93"], "b2": ["95", "94", "94", "95", "93"]}, "flags": [], "checks": [{"key": "nen_tb", "pass": true, "label": "Cường độ nén trung bình", "print": "≥ 7,5 MPa", "result": "R_tb"}, {"key": "nen_min", "pass": true, "label": "Cường độ nén nhỏ nhất một viên", "print": "≥ 5 MPa", "result": "R_min"}], "errors": [], "retest": false, "results": [{"key": "R_tb", "full": "8.15169804945", "step": 0.1, "unit": "MPa", "label": "Cường độ nén trung bình", "published": "8,2"}, {"key": "R_min", "full": "7.64511464573", "step": 0.1, "unit": "MPa", "label": "Cường độ nén nhỏ nhất của một viên", "published": "7,6"}], "complete": true, "rejected": [], "rowLabels": ["1", "2", "3", "4", "5"], "configVersion": 1}', 'dccc9e38-234a-4dc6-a9ee-8672fa260ffa', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-11-26 14:25:17.807', '2026-11-26 14:23:39.087', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-04', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('bb163931-3f4a-44e4-a219-f8a5ee4151bc', '94a68c0f-66bd-44e2-b007-cb924390308b', 'bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', NULL, NULL, NULL, 1, 'viên 1–5', NULL, false, 'da_phat_hanh', '[]', '[]', '{}', '{"pass": null, "rows": {}, "flags": [{"code": "KHONG_BM", "level": "canh_bao", "message": "Chỉ tiêu chưa có biểu mẫu tính – kết quả nhập trực tiếp, soát xét kỹ"}], "checks": [], "direct": true, "errors": [], "retest": false, "results": [{"key": "kq", "full": "Đạt", "step": 0, "unit": "-", "label": "Kết quả", "published": "Đạt"}], "complete": true, "rejected": [], "rowLabels": []}', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-27 08:57:06.874', '2026-11-27 09:12:06.83', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-27 09:15:00.229', NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, 'tu_kiem', '{"at": "2026-11-27T09:15:00.215Z", "ticks": ["doi_chieu", "canh_bao", "thong_tin"]}', '0e430d13-d879-4348-9c1c-64f5b55a4f5d');
INSERT INTO public.assignment VALUES ('6536f57f-1df2-4728-9332-c1ffd781e1f5', '19be4fb6-fd24-403f-9225-55a8b96cf40b', 'bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', NULL, NULL, NULL, 1, 'viên 1–5', NULL, false, 'da_phat_hanh', '[]', '[]', '{}', '{"pass": null, "rows": {}, "flags": [{"code": "KHONG_BM", "level": "canh_bao", "message": "Chỉ tiêu chưa có biểu mẫu tính – kết quả nhập trực tiếp, soát xét kỹ"}], "checks": [], "direct": true, "errors": [], "retest": false, "results": [{"key": "kq", "full": "Không nứt vỡ, đạt", "step": 0, "unit": "-", "label": "Kết quả", "published": "Không nứt vỡ, đạt"}], "complete": true, "rejected": [], "rowLabels": []}', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-11-27 09:12:06.773', '2026-11-27 09:12:06.73', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-27 09:12:26.46', NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, '3f1e6445-8c71-48f7-a7bb-aa77131cb858');
INSERT INTO public.assignment VALUES ('4c8cb06b-38e4-4587-8a9d-c858ecc0c883', 'fcf9d8fd-a901-43cd-9052-7890a50b1aaf', 'bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', NULL, NULL, NULL, 1, 'viên 1–5', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_nhap', '[]', '[]', '{}', '{"pass": null, "rows": {}, "flags": [{"code": "KHONG_BM", "level": "canh_bao", "message": "Chỉ tiêu chưa có biểu mẫu tính – kết quả nhập trực tiếp, kiểm kỹ"}], "checks": [], "direct": true, "errors": [], "retest": false, "results": [{"key": "kq", "full": "Đạt", "step": 0, "unit": "Tổ mẫu", "label": "Kết quả", "published": "Đạt"}], "complete": true, "rejected": [], "rowLabels": []}', '1535fb5e-7739-46ce-a974-8fc26684a216', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-11-28 10:21:35.219', '2026-11-26 14:23:39.082', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-04', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('3938f086-962a-4d73-80f1-6cc98c3fe825', 'e00e0a25-381a-4774-bf20-e845543cf3d8', '517d7092-c3e8-4aeb-aa4a-b6f466559228', 'e305ab47-f8dd-4baf-b11a-4ca69d3842c2', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-HUT-NUOC', 1, 'viên 11–15', NULL, false, 'den_han', '[{"name": "Sấy 105–110 °C đến khối lượng không đổi (2 lần cân cách ≥ 3 h, chênh ≤ 0,2 %)", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Để nguội", "hours": 2, "doneAt": null, "startedAt": null}, {"name": "Ngâm nước 27 ± 2 °C, mực nước cao hơn mẫu ≥ 20 mm", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Lau mặt, cân trong ≤ 3 phút sau khi vớt", "doneAt": null, "startedAt": null}]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-11-28 10:16:57.219', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-04', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('90fb8758-0dc5-4721-885c-d5237a1ec3ab', '26d4343c-5492-446e-b476-e3f3b64be0ce', 'bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', NULL, NULL, NULL, 1, 'viên 1–5', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', false, 'da_nhap', '[]', '[]', '{}', '{"pass": null, "rows": {}, "flags": [{"code": "KHONG_BM", "level": "canh_bao", "message": "Chỉ tiêu chưa có biểu mẫu tính – kết quả nhập trực tiếp, kiểm kỹ"}], "checks": [], "direct": true, "errors": [], "retest": false, "results": [{"key": "kq", "full": "Đạt", "step": 0, "unit": "Tổ mẫu", "label": "Kết quả", "published": "Đạt"}], "complete": true, "rejected": [], "rowLabels": []}', 'cdb60a13-cf2f-48b6-99d2-a85b82ce1ef8', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-28 10:18:11.837', '2026-11-28 10:16:57.161', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('4dfa904e-0303-42e9-bfc7-0092493b0ee7', 'da1a266e-4e18-4ebb-a189-82c38efddde6', '4c64ba65-54ab-46f9-acb8-89a749e057db', '69ab87f7-5968-4332-8e64-3ae0b6ec50f4', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-NEN', 1, 'viên 1–5', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', false, 'da_soat_xet', '[{"days": 3, "name": "Ngâm/dưỡng mẫu, trát mặt", "doneAt": "2026-11-28T00:17:05.417Z", "startedAt": "2026-11-28T00:16:22.869Z"}, {"name": "Nén mẫu", "hours": 1, "doneAt": null, "startedAt": null}]', '[{"at": "2026-11-28T00:17:05.417Z", "by": "Demo Toàn quyền", "text": "Ngâm/dưỡng mẫu, trát mặt: 0,0 giờ thay vì 72 giờ – Chay thu tren may dev", "print": true}]', '{"P": [78.96, 83.21, 74.02, 89.88, 74.81], "a1": [105, 106, 103, 103, 105], "a2": [105, 106, 103, 103, 105], "b1": [95, 94, 94, 95, 93], "b2": [95, 94, 94, 95, 93]}', '{"pass": true, "rows": {"P": ["78.96", "83.21", "74.02", "89.88", "74.81"], "R": ["7.91578947368", "8.35106382979", "7.64511464573", "9.18548799182", "7.6610343062"], "S": ["9975", "9964", "9682", "9785", "9765"], "a1": ["105", "106", "103", "103", "105"], "a2": ["105", "106", "103", "103", "105"], "b1": ["95", "94", "94", "95", "93"], "b2": ["95", "94", "94", "95", "93"]}, "flags": [], "checks": [{"key": "nen_tb", "pass": true, "label": "Cường độ nén trung bình", "print": "≥ 7,5 MPa", "result": "R_tb"}, {"key": "nen_min", "pass": true, "label": "Cường độ nén nhỏ nhất một viên", "print": "≥ 5 MPa", "result": "R_min"}], "errors": [], "retest": false, "results": [{"key": "R_tb", "full": "8.15169804945", "step": 0.1, "unit": "MPa", "label": "Cường độ nén trung bình", "published": "8,2"}, {"key": "R_min", "full": "7.64511464573", "step": 0.1, "unit": "MPa", "label": "Cường độ nén nhỏ nhất của một viên", "published": "7,6"}], "complete": true, "rejected": [], "rowLabels": ["1", "2", "3", "4", "5"], "configVersion": 1}', 'bb143f41-72a4-453f-9d5c-9bd8c39d4bf4', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-28 00:19:10.031', '2026-11-28 00:15:20.679', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-28 05:51:05.004', NULL, NULL, NULL, NULL, 0, '2026-12-07', NULL, NULL, 'thuong', NULL, NULL, NULL, 'tu_kiem', '{"at": "2026-11-28T05:51:04.993Z", "ticks": ["doi_chieu", "canh_bao", "thong_tin"]}', NULL);
INSERT INTO public.assignment VALUES ('cfeccc78-b431-402b-bfc2-af52488f27a8', 'e00e0a25-381a-4774-bf20-e845543cf3d8', 'bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', NULL, NULL, NULL, 1, 'viên 1–5', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', false, 'da_nhap', '[]', '[]', '{}', '{"pass": null, "rows": {}, "flags": [{"code": "KHONG_BM", "level": "canh_bao", "message": "Chỉ tiêu chưa có biểu mẫu tính – kết quả nhập trực tiếp, kiểm kỹ"}], "checks": [], "direct": true, "errors": [], "retest": false, "results": [{"key": "kq", "full": "Đạt", "step": 0, "unit": "Tổ mẫu", "label": "Kết quả", "published": "Đạt"}], "complete": true, "rejected": [], "rowLabels": []}', 'cdb60a13-cf2f-48b6-99d2-a85b82ce1ef8', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-28 10:18:19.718', '2026-11-28 10:16:57.196', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('ec5bad78-8586-401c-b0ce-698cdca26392', 'fcf9d8fd-a901-43cd-9052-7890a50b1aaf', '9131e9f0-65ef-4cb0-b209-fccbdd0397b9', '5b46ebed-5161-46d4-968a-f713d31fe665', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-UON', 1, 'viên 6–10', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', false, 'den_han', '[{"days": 3, "name": "Ngâm/dưỡng mẫu, trát gối", "note": "Ngâm từ 28/11, đủ 3 ngày", "doneAt": null, "startedAt": "2026-11-27T04:29:21.447Z"}, {"name": "Uốn mẫu", "hours": 1, "doneAt": null, "startedAt": null}]', '[]', NULL, NULL, '032a3a00-d30c-4ff0-bdfa-8a595701467a', NULL, NULL, '2026-11-26 14:23:39.091', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-04', NULL, NULL, 'thuong', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-12-01 05:31:51.231', NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('8100c89f-cdce-4a7c-9ec1-c972704bdd56', 'e00e0a25-381a-4774-bf20-e845543cf3d8', '4c64ba65-54ab-46f9-acb8-89a749e057db', '69ab87f7-5968-4332-8e64-3ae0b6ec50f4', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-NEN', 1, 'viên 1–5', NULL, false, 'den_han', '[{"days": 3, "name": "Ngâm/dưỡng mẫu, trát mặt", "doneAt": null, "startedAt": null}, {"name": "Nén mẫu", "hours": 1, "doneAt": null, "startedAt": null}]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-11-28 10:16:57.204', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-07', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('f645bcd9-2a02-4ae3-913f-d7daeddfab46', '975e919f-3dff-4516-a7f6-f9ef0712cd4c', 'bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', NULL, NULL, NULL, 1, 'viên 1–5', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_nhap', '[]', '[]', '{}', '{"pass": null, "rows": {}, "flags": [{"code": "KHONG_BM", "level": "canh_bao", "message": "Chỉ tiêu chưa có biểu mẫu tính – kết quả nhập trực tiếp, kiểm kỹ"}], "checks": [], "direct": true, "errors": [], "retest": false, "results": [{"key": "kq", "full": "Đạt", "step": 0, "unit": "Tổ mẫu", "label": "Kết quả", "published": "Đạt"}], "complete": true, "rejected": [], "rowLabels": []}', '1535fb5e-7739-46ce-a974-8fc26684a216', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-11-28 10:21:35.323', '2026-11-26 14:23:39.099', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-04', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('649e6453-4789-4e60-9d05-a36466d8eaf8', '26d4343c-5492-446e-b476-e3f3b64be0ce', '9131e9f0-65ef-4cb0-b209-fccbdd0397b9', '5b46ebed-5161-46d4-968a-f713d31fe665', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-UON', 1, 'viên 6–10', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', false, 'den_han', '[{"days": 3, "name": "Ngâm/dưỡng mẫu, trát gối", "doneAt": null, "startedAt": null}, {"name": "Uốn mẫu", "hours": 1, "doneAt": null, "startedAt": null}]', '[]', NULL, NULL, 'cd406e0d-198a-4971-9be7-edd2d440e2ef', NULL, NULL, '2026-11-28 10:16:57.174', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-07', NULL, NULL, 'thuong', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-12-01 06:38:39.444', NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('dd0f3d03-1f47-4059-8320-3ba2e4342fcb', '975e919f-3dff-4516-a7f6-f9ef0712cd4c', '517d7092-c3e8-4aeb-aa4a-b6f466559228', 'e305ab47-f8dd-4baf-b11a-4ca69d3842c2', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-HUT-NUOC', 1, 'viên 11–15', NULL, false, 'den_han', '[{"name": "Sấy 105–110 °C đến khối lượng không đổi (2 lần cân cách ≥ 3 h, chênh ≤ 0,2 %)", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Để nguội", "hours": 2, "doneAt": null, "startedAt": null}, {"name": "Ngâm nước 27 ± 2 °C, mực nước cao hơn mẫu ≥ 20 mm", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Lau mặt, cân trong ≤ 3 phút sau khi vớt", "doneAt": null, "startedAt": null}]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-11-26 14:23:39.109', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-04', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('0cd519f5-1380-47d2-a052-c291be958350', '9903cb61-de00-47d5-9d02-ae8d84070793', '517d7092-c3e8-4aeb-aa4a-b6f466559228', 'e305ab47-f8dd-4baf-b11a-4ca69d3842c2', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-HUT-NUOC', 1, 'viên 11–15', NULL, false, 'den_han', '[{"name": "Sấy 105–110 °C đến khối lượng không đổi (2 lần cân cách ≥ 3 h, chênh ≤ 0,2 %)", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Để nguội", "hours": 2, "doneAt": null, "startedAt": null}, {"name": "Ngâm nước 27 ± 2 °C, mực nước cao hơn mẫu ≥ 20 mm", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Lau mặt, cân trong ≤ 3 phút sau khi vớt", "doneAt": null, "startedAt": null}]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-11-26 14:23:39.126', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-04', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('5a427c45-0791-4f51-89fe-fa31d7e2d556', 'beee68ba-2b06-4c69-afc4-04cccd7ae1c1', 'bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', NULL, NULL, NULL, 1, 'viên 1–5', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', false, 'da_phat_hanh', '[]', '[]', '{}', '{"pass": null, "rows": {}, "flags": [{"code": "KHONG_BM", "level": "canh_bao", "message": "Chỉ tiêu chưa có biểu mẫu tính – kết quả nhập trực tiếp, kiểm kỹ"}], "checks": [], "direct": true, "errors": [], "retest": false, "results": [{"key": "kq", "full": "Đạt", "step": 0, "unit": "Tổ mẫu", "label": "Kết quả", "published": "Đạt"}], "complete": true, "rejected": [], "rowLabels": []}', 'cdb60a13-cf2f-48b6-99d2-a85b82ce1ef8', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-28 10:18:11.749', '2026-11-28 00:15:20.701', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-28 10:29:52.476', NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, 'tu_kiem', '{"at": "2026-11-28T10:29:52.461Z", "ticks": ["doi_chieu", "canh_bao", "thong_tin"]}', 'd3615e0a-c464-4f5c-bd59-7c66553fbf1a');
INSERT INTO public.assignment VALUES ('d21e520b-a8f8-4547-9530-497fd3a6b692', 'da1a266e-4e18-4ebb-a189-82c38efddde6', '517d7092-c3e8-4aeb-aa4a-b6f466559228', 'e305ab47-f8dd-4baf-b11a-4ca69d3842c2', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-HUT-NUOC', 1, 'viên 11–15', NULL, false, 'den_han', '[{"name": "Sấy 105–110 °C đến khối lượng không đổi (2 lần cân cách ≥ 3 h, chênh ≤ 0,2 %)", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Để nguội", "hours": 2, "doneAt": null, "startedAt": null}, {"name": "Ngâm nước 27 ± 2 °C, mực nước cao hơn mẫu ≥ 20 mm", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Lau mặt, cân trong ≤ 3 phút sau khi vớt", "doneAt": null, "startedAt": null}]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-11-28 00:15:20.691', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-04', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('c5fc0654-0520-41d0-af17-c12d8f03bb89', 'beee68ba-2b06-4c69-afc4-04cccd7ae1c1', '4c64ba65-54ab-46f9-acb8-89a749e057db', '69ab87f7-5968-4332-8e64-3ae0b6ec50f4', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-NEN', 1, 'viên 1–5', NULL, false, 'den_han', '[{"days": 3, "name": "Ngâm/dưỡng mẫu, trát mặt", "doneAt": null, "startedAt": null}, {"name": "Nén mẫu", "hours": 1, "doneAt": null, "startedAt": null}]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-11-28 00:15:20.708', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-07', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('a20555c2-d9dd-49ca-8ed6-e5fc2b94c569', 'beee68ba-2b06-4c69-afc4-04cccd7ae1c1', '9131e9f0-65ef-4cb0-b209-fccbdd0397b9', '5b46ebed-5161-46d4-968a-f713d31fe665', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-UON', 1, 'viên 6–10', NULL, false, 'den_han', '[{"days": 3, "name": "Ngâm/dưỡng mẫu, trát gối", "doneAt": null, "startedAt": null}, {"name": "Uốn mẫu", "hours": 1, "doneAt": null, "startedAt": null}]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-11-28 00:15:20.717', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-07', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('5b8c14b0-25a0-4481-9514-d04870222aea', 'beee68ba-2b06-4c69-afc4-04cccd7ae1c1', '517d7092-c3e8-4aeb-aa4a-b6f466559228', 'e305ab47-f8dd-4baf-b11a-4ca69d3842c2', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-HUT-NUOC', 1, 'viên 11–15', NULL, false, 'den_han', '[{"name": "Sấy 105–110 °C đến khối lượng không đổi (2 lần cân cách ≥ 3 h, chênh ≤ 0,2 %)", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Để nguội", "hours": 2, "doneAt": null, "startedAt": null}, {"name": "Ngâm nước 27 ± 2 °C, mực nước cao hơn mẫu ≥ 20 mm", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Lau mặt, cân trong ≤ 3 phút sau khi vớt", "doneAt": null, "startedAt": null}]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-11-28 00:15:20.722', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-04', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('4a671312-55be-42d7-a829-3c4331993ccf', '26d4343c-5492-446e-b476-e3f3b64be0ce', '517d7092-c3e8-4aeb-aa4a-b6f466559228', 'e305ab47-f8dd-4baf-b11a-4ca69d3842c2', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-HUT-NUOC', 1, 'viên 11–15', NULL, false, 'den_han', '[{"name": "Sấy 105–110 °C đến khối lượng không đổi (2 lần cân cách ≥ 3 h, chênh ≤ 0,2 %)", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Để nguội", "hours": 2, "doneAt": null, "startedAt": null}, {"name": "Ngâm nước 27 ± 2 °C, mực nước cao hơn mẫu ≥ 20 mm", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Lau mặt, cân trong ≤ 3 phút sau khi vớt", "doneAt": null, "startedAt": null}]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-11-28 10:16:57.179', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-04', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('21bfb71b-1924-42b9-b031-0949ac41944d', '26d4343c-5492-446e-b476-e3f3b64be0ce', '4c64ba65-54ab-46f9-acb8-89a749e057db', '69ab87f7-5968-4332-8e64-3ae0b6ec50f4', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-NEN', 1, 'viên 1–5', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', false, 'den_han', '[{"days": 3, "name": "Ngâm/dưỡng mẫu, trát mặt", "doneAt": null, "startedAt": "2026-12-01T03:46:26.405Z"}, {"name": "Nén mẫu", "hours": 1, "doneAt": null, "startedAt": null}]', '[]', NULL, NULL, '81de5f08-2213-42f7-af85-a210724ac7b3', NULL, NULL, '2026-11-28 10:16:57.169', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-07', NULL, NULL, 'thuong', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-12-01 06:35:14.89', NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('abb53f9c-5cd0-4114-8828-dfda2b8f3e28', '9903cb61-de00-47d5-9d02-ae8d84070793', '9131e9f0-65ef-4cb0-b209-fccbdd0397b9', '5b46ebed-5161-46d4-968a-f713d31fe665', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-UON', 1, 'viên 6–10', NULL, false, 'den_han', '[{"days": 3, "name": "Ngâm/dưỡng mẫu, trát gối", "doneAt": null, "startedAt": "2026-11-27T04:29:21.468Z"}, {"name": "Uốn mẫu", "hours": 1, "doneAt": null, "startedAt": null}]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-11-26 14:23:39.124', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-04', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('e48f4de6-5056-43a9-9c08-42532a355355', '06570649-4b6c-4bba-86a7-488c4d2adbb7', 'bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', NULL, NULL, NULL, 1, 'viên 1–5', NULL, false, 'den_han', '[]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-12-02 03:48:38.594', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-04', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('0b533e62-1cd2-41e3-b3fc-d33770c1c340', '06570649-4b6c-4bba-86a7-488c4d2adbb7', '4c64ba65-54ab-46f9-acb8-89a749e057db', '69ab87f7-5968-4332-8e64-3ae0b6ec50f4', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-NEN', 1, 'viên 1–5', NULL, false, 'den_han', '[{"days": 3, "name": "Ngâm/dưỡng mẫu, trát mặt", "doneAt": null, "startedAt": null}, {"name": "Nén mẫu", "hours": 1, "doneAt": null, "startedAt": null}]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-12-02 03:48:38.606', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-10', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('7dfe60ce-1bad-40a2-8120-b8b3e707ba4f', '06570649-4b6c-4bba-86a7-488c4d2adbb7', '9131e9f0-65ef-4cb0-b209-fccbdd0397b9', '5b46ebed-5161-46d4-968a-f713d31fe665', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-UON', 1, 'viên 6–10', NULL, false, 'den_han', '[{"days": 3, "name": "Ngâm/dưỡng mẫu, trát gối", "doneAt": null, "startedAt": null}, {"name": "Uốn mẫu", "hours": 1, "doneAt": null, "startedAt": null}]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-12-02 03:48:38.614', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-10', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('28afdf5f-ce3d-4327-97ef-7ac56083e5f7', '06570649-4b6c-4bba-86a7-488c4d2adbb7', '517d7092-c3e8-4aeb-aa4a-b6f466559228', 'e305ab47-f8dd-4baf-b11a-4ca69d3842c2', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-HUT-NUOC', 1, 'viên 11–15', NULL, false, 'den_han', '[{"name": "Sấy 105–110 °C đến khối lượng không đổi (2 lần cân cách ≥ 3 h, chênh ≤ 0,2 %)", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Để nguội", "hours": 2, "doneAt": null, "startedAt": null}, {"name": "Ngâm nước 27 ± 2 °C, mực nước cao hơn mẫu ≥ 20 mm", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Lau mặt, cân trong ≤ 3 phút sau khi vớt", "doneAt": null, "startedAt": null}]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-12-02 03:48:38.626', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-09', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('ea142c38-bd96-4b84-b038-642ca58c72d8', '9b5d5b2d-96ce-40d9-a4ee-40aade28923e', 'dee048ce-3897-4e23-8cfb-2e64d3d6139c', NULL, NULL, NULL, 1, NULL, NULL, false, 'huy', '[]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-12-02 05:51:26.202', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-02', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('a54af8ed-338b-4c75-9ebd-48ffba3d0ee4', '03af750a-82f1-4157-8170-9f47b428be30', 'aab9608a-fa0f-45dd-8ec0-b98165aff897', 'feb8cfdf-61fc-416f-902c-52852d5f9cc5', 'eae70f8f-f7af-4ff3-a6c8-ad9940c510ad', 'BM-CLL-KIEM', 1, NULL, NULL, false, 'den_han', '[]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-12-02 05:51:26.795', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('484c4437-d844-4c11-b25e-12f32c220eae', 'b34fee5b-14b1-48b8-8747-91cb87c387c4', 'b8472d5e-0ef0-468c-9b24-29b6ace4b37a', '3cca6341-66bf-4a34-97ab-f50f25f2cfb6', 'e88ed93d-c8ab-4623-8554-b58c663e7cb1', 'BM-CLM-BUN', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_nhap', '[]', '[]', '{"m1": [500, 500], "m2": [493.5, 492.9]}', '{"pass": true, "rows": {"m1": ["500", "500"], "m2": ["493.5", "492.9"], "bbs": ["1.3", "1.42"]}, "flags": [], "checks": [{"key": "bun", "pass": true, "label": "Hàm lượng bùn, bụi, sét", "print": "≤ 3 %", "result": "bbs_tb"}], "errors": [], "retest": false, "results": [{"key": "bbs_tb", "full": "1.36", "step": 0.1, "unit": "%", "label": "Hàm lượng bùn, bụi, sét", "published": "1,4"}], "complete": true, "rejected": [], "rowLabels": ["1", "2"], "configVersion": 1}', 'a15eaf6f-3516-467d-9d5c-b5cc4ed6eb38', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:27.458', '2026-12-02 05:51:26.534', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('eba179db-adef-4ade-8c9e-de48bb5d3e4a', '03af750a-82f1-4157-8170-9f47b428be30', 'a80153c4-caf6-4139-8eeb-0ff162bd96c1', '3c7495c5-fe4a-4e29-bbb0-2b46bac0b7a9', 'eae70f8f-f7af-4ff3-a6c8-ad9940c510ad', 'BM-CLL-THOI-DET', 1, '10 kg', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_nhap', '[]', '[]', '{"G": [304], "H": [39], "a": [88.77]}', '{"pass": true, "rows": {"G": ["304"], "H": ["39"], "a": ["88.77"], "td": ["12.8289473684"], "tda": ["1138.82565789"], "a_dung": ["88.77"]}, "flags": [], "checks": [{"key": "thoi_det", "pass": true, "label": "Hàm lượng hạt thoi dẹt", "print": "≤ 15 %", "result": "td_tong"}], "errors": [], "retest": false, "results": [{"key": "td_tong", "full": "12.8289473684", "step": 0.1, "unit": "%", "label": "Hàm lượng hạt thoi dẹt", "published": "12,8"}], "complete": true, "rejected": [], "rowLabels": ["5-10"], "configVersion": 1}', '6740a5e6-2629-455b-b4c4-56b219ea9866', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:28.378', '2026-12-02 05:51:26.741', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('01a87528-0fca-420d-9241-05ba009bbc94', '03af750a-82f1-4157-8170-9f47b428be30', 'ffc7c454-ca0d-43d3-9aaa-e8e0c8f90249', 'a7b1a2ca-3e8d-4cba-abd1-8729e4f17be6', 'eae70f8f-f7af-4ff3-a6c8-ad9940c510ad', 'BM-CLL-NEN-DAP', 1, '0,8 kg', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_nhap', '[]', '[]', '{"D": "75", "m1": 429, "m2": 375}', '{"pass": null, "rows": {}, "flags": [], "checks": [], "errors": [], "retest": false, "results": [{"key": "Nd_kq", "full": "12.5874125874", "step": 0.1, "unit": "%", "label": "Độ nén dập ở trạng thái bão hòa nước", "published": "12,6"}, {"key": "mac_da", "full": "100", "step": 1, "unit": "MPa", "label": "Mác đá dăm (theo độ nén dập bão hòa)", "published": "100"}], "complete": true, "rejected": [], "rowLabels": [], "configVersion": 1}', '4bdbb610-7435-4501-a31f-ec0c98ba5fe1', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:28.641', '2026-12-02 05:51:26.765', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('385e3ff8-22bf-4f26-a5d1-4df1b36c43ca', '03af750a-82f1-4157-8170-9f47b428be30', '4ecc9c8e-f5fe-44c9-b560-75d2dc5428f1', 'e47bba7b-dd40-4ad0-83f1-29a1c5c6870f', 'eae70f8f-f7af-4ff3-a6c8-ad9940c510ad', 'BM-CLL-BUN', 1, '0,25 kg', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_nhap', '[{"name": "Sấy mẫu", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Ngâm, rửa đến nước trong", "hours": 2, "doneAt": null, "startedAt": null}, {"name": "Sấy lại, cân", "hours": 24, "doneAt": null, "startedAt": null}]', '[]', '{"m1": [642, 708], "m2": [636.29, 701.27]}', '{"pass": true, "rows": {"m1": ["642", "708"], "m2": ["636.29", "701.27"], "bbs": ["0.889408099688", "0.950564971751"]}, "flags": [], "checks": [{"key": "bun", "pass": true, "label": "Hàm lượng bùn, bụi, sét", "print": "≤ 1 %", "result": "bbs_tb"}], "errors": [], "retest": false, "results": [{"key": "bbs_tb", "full": "0.91998653572", "step": 0.1, "unit": "%", "label": "Hàm lượng bùn, bụi, sét", "published": "0,9"}], "complete": true, "rejected": [], "rowLabels": ["1", "2"], "configVersion": 1}', 'a3c9e731-6881-4d7d-8136-a165bdd9ad00', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:28.51', '2026-12-02 05:51:26.753', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-04', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('7a1f5d25-795a-48b7-82a8-54e56bc0254d', '03af750a-82f1-4157-8170-9f47b428be30', 'b9dce39f-72a4-4a6a-88e8-876a784569cf', 'b3a652fd-8aed-42ff-9c3b-c6ebcfc9207a', 'eae70f8f-f7af-4ff3-a6c8-ad9940c510ad', 'BM-CLL-CL', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_nhap', '[]', '[]', '{"m": 5, "N1": 0.1, "N2": 0.1, "V1": 20, "V2": 19.86}', '{"pass": true, "rows": {}, "flags": [], "checks": [{"key": "cl", "pass": true, "label": "Hàm lượng ion Cl⁻", "print": "≤ 0,01 %", "result": "Cl"}], "errors": [], "retest": false, "results": [{"key": "Cl", "full": "0.00994", "step": 0.001, "unit": "%", "label": "Hàm lượng ion Cl⁻ tan trong axit", "published": "0,010"}], "complete": true, "rejected": [], "rowLabels": [], "configVersion": 1}', 'a93d2f1e-3916-45d2-a909-a1ef109d3312', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:28.936', '2026-12-02 05:51:26.784', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('57047b15-0490-4a67-b80c-fcd37f0bd6ab', 'ad9f5986-376d-453b-b4ae-0fde4623cff3', 'f89ae42f-5690-4d17-8814-0212784df4b0', 'bfd9086f-0724-400d-bffa-5d4bd0bcfdff', '8c172731-5f60-4913-8d2a-e232ea121afb', 'BM-GBT-THAM', 1, 'viên 4–6', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_nhap', '[{"name": "Gắn ống thấm, chờ ổn định", "hours": 1, "doneAt": null, "startedAt": null}, {"name": "Đo lượng nước thấm", "hours": 2, "doneAt": null, "startedAt": null}]', '[]', '{"A": 0.0045, "V": [89, 102, 100], "t": 2}', '{"pass": true, "rows": {"T": ["9.88888888889", "11.3333333333", "11.1111111111"], "V": ["89", "102", "100"]}, "flags": [], "checks": [{"key": "tham", "pass": true, "label": "Độ thấm nước (khối xây có trát)", "print": "≤ 16 L/m².h", "result": "T_tb"}], "errors": [], "retest": false, "results": [{"key": "T_tb", "full": "10.7777777778", "step": 0.1, "unit": "L/m².h", "label": "Độ thấm nước", "published": "10,8"}], "complete": true, "rejected": [], "rowLabels": ["1", "2", "3"], "configVersion": 1}', 'cc22b2a6-1408-48bb-921f-778533dddb8d', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:29.924', '2026-12-02 05:51:26.976', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-02', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('f0eb23ab-05f3-4594-8dcb-fe3a6dfd8ee0', 'b34fee5b-14b1-48b8-8747-91cb87c387c4', '8ccb6600-2367-4a17-b3dc-7b2e9da44948', 'd74febd8-7a63-4e6a-9f08-7b844b33f130', 'e88ed93d-c8ab-4623-8554-b58c663e7cb1', 'BM-CLM-TPH', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_nhap', '[{"name": "Sấy mẫu đến khối lượng không đổi", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Sàng, cân", "doneAt": null, "startedAt": null}]', '[]', '{"sot_g": [0, 0, 12.25, 187.25, 255.84, 315.25, 225.25]}', '{"pass": true, "rows": {"sot_g": ["0", "0", "12.25", "187.25", "255.84", "315.25", "225.25"], "sot_pt": ["0", "0", "1.23011728792", "18.803221401", "25.690874036", "31.656691838", "22.619095437"], "tich_luy": ["0", "0", "1.23011728792", "20.0333386889", "45.7242127249", "77.380904563", "100"]}, "flags": [], "checks": [{"key": "cap_phoi", "pass": true, "rows": [{"max": 0, "min": 0, "pass": true, "label": "2,5", "value": "0,0"}, {"max": 85, "min": 65, "pass": true, "label": "0,14", "value": "77,4"}, {"max": 35, "min": 5, "pass": true, "label": "0,63", "value": "20,0"}, {"max": 15, "min": 0, "pass": true, "label": "1,25", "value": "1,2"}, {"max": 65, "min": 10, "pass": true, "label": "0,315", "value": "45,7"}], "label": "Thành phần hạt", "print": "Bao cấp phối nghien_min", "result": "tich_luy_kq"}, {"key": "lot_140", "pass": true, "label": "Hàm lượng hạt lọt sàng 140 µm", "print": "≤ 25 %", "result": "lot_140"}], "errors": [], "retest": false, "results": [{"key": "sot_rieng", "full": "0; 0; 1.23011728792; 18.803221401; 25.690874036; 31.656691838; 22.619095437", "step": 0.1, "unit": "%", "label": "Lượng sót riêng trên sàng", "values": ["0,0", "0,0", "1,2", "18,8", "25,7", "31,7", "22,6"], "published": "0,0; 0,0; 1,2; 18,8; 25,7; 31,7; 22,6"}, {"key": "tich_luy_kq", "full": "0; 0; 1.23011728792; 20.0333386889; 45.7242127249; 77.380904563; 100", "step": 0.1, "unit": "%", "label": "Lượng sót tích lũy trên sàng", "values": ["0,0", "0,0", "1,2", "20,0", "45,7", "77,4", "100,0"], "published": "0,0; 0,0; 1,2; 20,0; 45,7; 77,4; 100,0"}, {"key": "Mk", "full": "1.44368573265", "step": 0.01, "label": "Mô đun độ lớn", "published": "1,44"}, {"key": "lot_140", "full": "22.619095437", "step": 0.1, "unit": "%", "label": "Hàm lượng hạt lọt qua sàng 140 µm", "published": "22,6"}], "complete": true, "rejected": [], "rowLabels": ["5", "2,5", "1,25", "0,63", "0,315", "0,14", "<0,14"], "configVersion": 1}', '847d7821-41ec-489f-8924-f564f4831631', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:27.2', '2026-12-02 05:51:26.509', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-02', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('83c48424-fdfd-40f4-9212-e73cf6869309', 'ae65f5b0-32ba-4e2e-9be2-802df15b742d', '7f365fbd-9e9b-433b-8bac-20b7c1825a49', NULL, NULL, NULL, 1, NULL, NULL, true, 'da_gui', '[]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-12-02 05:51:35.482', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('f87e7ba6-4e2b-4d96-b20c-ce3d9ade0e5f', 'b34fee5b-14b1-48b8-8747-91cb87c387c4', '34e57e34-5241-4098-b3e8-6ee6f65bc43d', '8dd83f4d-d6fd-47b9-a677-595db3186e45', 'e88ed93d-c8ab-4623-8554-b58c663e7cb1', 'BM-CLM-HUU-CO', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_nhap', '[{"name": "Ngâm mẫu trong dung dịch NaOH", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "So màu", "doneAt": null, "startedAt": null}]', '[]', '{"mau": "Nhạt hơn màu chuẩn"}', '{"pass": true, "rows": {}, "flags": [], "checks": [{"key": "huu_co", "pass": true, "label": "Tạp chất hữu cơ", "print": "Không thẫm hơn màu chuẩn", "result": "huu_co"}], "errors": [], "retest": false, "results": [{"key": "huu_co", "full": "1", "step": 1, "label": "Tạp chất hữu cơ", "published": "Nhạt hơn màu chuẩn"}], "complete": true, "rejected": [], "rowLabels": [], "configVersion": 1}', '2e8d1643-b019-4dc9-a48f-1f6bc4d36d46', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:27.759', '2026-12-02 05:51:26.545', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-02', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('edd2dd71-7ebd-4249-b617-0fcdc3a91e73', 'b34fee5b-14b1-48b8-8747-91cb87c387c4', 'f2c7fe7b-f79c-4dbc-917e-3dabbdb8f808', '1b6c8cba-60ad-4d37-92c6-6e8201423a64', 'e88ed93d-c8ab-4623-8554-b58c663e7cb1', 'BM-CLM-CL', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_nhap', '[]', '[]', '{"m": 5, "N1": 0.1, "N2": 0.1, "V1": 20, "V2": 19.8}', '{"pass": true, "rows": {}, "flags": [], "checks": [{"key": "cl", "pass": true, "label": "Hàm lượng ion Cl⁻", "print": "≤ 0,05 %", "result": "Cl"}], "errors": [], "retest": false, "results": [{"key": "Cl", "full": "0.0142", "step": 0.001, "unit": "%", "label": "Hàm lượng ion Cl⁻ tan trong axit", "published": "0,014"}], "complete": true, "rejected": [], "rowLabels": [], "configVersion": 1}', 'eb47dd59-0984-41ed-b7cd-4806f117c016', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:27.935', '2026-12-02 05:51:26.557', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('b00196c6-9c01-4397-bfa3-49ea94ac52b1', 'b34fee5b-14b1-48b8-8747-91cb87c387c4', '724c8a81-8e5b-4c6d-8822-790958afc3fd', 'bfb6fd54-af2a-4d5c-a87c-60be66cff6cf', 'e88ed93d-c8ab-4623-8554-b58c663e7cb1', 'BM-CLM-KIEM', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_nhap', '[]', '[]', '{"C": 0.05, "V2": [13.25, 14.25, 13.354], "V3": [18.25, 19.32, 19.32], "g1": [30.1052, 30.3152, 31.0122], "g2": [30.0916, 30.3032, 31]}', '{"pass": true, "rows": {"Rc": ["250", "253.5", "298.3"], "Sc": ["45.288", "39.96", "40.626"], "V2": ["13.25", "14.25", "13.354"], "V3": ["18.25", "19.32", "19.32"], "g1": ["30.1052", "30.3152", "31.0122"], "g2": ["30.0916", "30.3032", "31"]}, "flags": [], "checks": [{"key": "kiem", "pass": true, "label": "Khả năng phản ứng kiềm", "print": "Trong vùng cốt liệu vô hại", "result": "vung"}], "errors": [], "retest": false, "results": [{"key": "Sc_kq", "full": "41.958", "step": 0.1, "unit": "mmol/L", "label": "Hàm lượng SiO₂ hòa tan (Sc)", "published": "42,0"}, {"key": "Rc_kq", "full": "267.266666667", "step": 0.1, "unit": "mmol/L", "label": "Độ giảm kiềm (Rc)", "published": "267,3"}, {"key": "vung", "full": "1", "step": 1, "label": "Khả năng phản ứng kiềm", "published": "Trong vùng cốt liệu vô hại"}], "complete": true, "rejected": [], "rowLabels": ["1", "2", "3"], "configVersion": 1}', '8eaa9468-1f2c-4892-bf6a-7f2ec0fd4b16', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:28.072', '2026-12-02 05:51:26.566', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('9a987add-544a-4b09-b0a6-b6a2cf62bac5', '03af750a-82f1-4157-8170-9f47b428be30', 'd8caa041-4b65-4318-a520-9f87a507fb2c', '65f1a6f4-1c5a-4aaf-a1f9-7a06d2f6ab17', 'eae70f8f-f7af-4ff3-a6c8-ad9940c510ad', 'BM-CLL-TPH', 1, '5 kg', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_nhap', '[{"name": "Sấy mẫu đến khối lượng không đổi", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Sàng, cân", "doneAt": null, "startedAt": null}]', '[]', '{"sot_g": [216, 2957, 158]}', '{"pass": true, "rows": {"sot_g": ["216", "2957", "158"], "sot_pt": ["6.48453917742", "88.7721404983", "4.74332032423"], "tich_luy": ["6.48453917742", "95.2566796758", "100"]}, "flags": [], "checks": [{"key": "cap_phoi", "pass": true, "rows": [{"max": 100, "min": 90, "pass": true, "label": "5", "value": "95,3"}, {"max": 10, "min": 0, "pass": true, "label": "10", "value": "6,5"}], "label": "Thành phần hạt", "print": "Bao cấp phối cỡ hạt 5-10 mm", "result": "tich_luy_kq"}], "errors": [], "retest": false, "results": [{"key": "sot_rieng", "full": "6.48453917742; 88.7721404983; 4.74332032423", "step": 0.1, "unit": "%", "label": "Lượng sót riêng trên sàng", "values": ["6,5", "88,8", "4,7"], "published": "6,5; 88,8; 4,7"}, {"key": "tich_luy_kq", "full": "6.48453917742; 95.2566796758; 100", "step": 0.1, "unit": "%", "label": "Lượng sót tích lũy trên sàng", "values": ["6,5", "95,3", "100,0"], "published": "6,5; 95,3; 100,0"}], "complete": true, "rejected": [], "rowLabels": ["10", "5", "<5"], "configVersion": 1}', '7f2b4d46-fc9c-4029-ba71-94199d3f4dae', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:28.236', '2026-12-02 05:51:26.73', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-02', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('7aac1c4b-988e-4af9-9484-93178a64f8f7', '03af750a-82f1-4157-8170-9f47b428be30', 'd082c0fe-bc4b-4cc0-aa6c-5e050d7b27ab', 'f2889c1b-2d90-46f9-88b8-74ed44325c2b', 'eae70f8f-f7af-4ff3-a6c8-ad9940c510ad', 'BM-CLL-LA', 1, '10 kg', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_nhap', '[]', '[]', '{"m0": 5040, "m1": 4483, "cap_phoi": "D"}', '{"pass": true, "rows": {}, "flags": [], "checks": [{"key": "la", "pass": true, "label": "Độ hao mòn Los Angeles", "print": "≤ 50 %", "result": "LA"}], "errors": [], "retest": false, "results": [{"key": "LA", "full": "11.0515873016", "step": 0.1, "unit": "%", "label": "Độ hao mòn Los Angeles", "published": "11,1"}], "complete": true, "rejected": [], "rowLabels": [], "configVersion": 1}', '7e2466b6-99a9-4639-8a92-67ad206698d2', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:28.767', '2026-12-02 05:51:26.775', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('cc0e19f9-7d15-4ee2-adba-487d22cf3206', 'ae65f5b0-32ba-4e2e-9be2-802df15b742d', '2a6ddc90-f484-40f8-b69b-a89de0db9e2d', NULL, NULL, NULL, 1, NULL, NULL, true, 'da_nhap', '[]', '[]', NULL, '{"pass": null, "rows": {}, "flags": [{"code": "THAU_PHU", "level": "thong_tin", "message": "Do Phòng thí nghiệm thầu phụ 01 (ví dụ) thực hiện – phiếu gốc số TP-VD-015 (chưa đính tệp phiếu gốc)"}], "checks": [], "direct": true, "errors": [], "retest": false, "results": [{"key": "kq", "full": "4,2", "step": 0, "unit": "%", "label": "Kết quả", "published": "4,2"}], "complete": true, "rejected": [], "rowLabels": []}', NULL, NULL, '2026-12-02 05:51:35.625', '2026-12-02 05:51:35.49', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('e8b3c940-49ff-47b5-9ffd-e801f1e8287c', '8bf57552-4c46-45c7-b3a2-1caf1e4fed9c', '2bc789e3-74ca-4c2a-bc8e-5af1f93bdebb', NULL, NULL, NULL, 1, NULL, NULL, false, 'den_han', '[]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-12-02 05:51:35.743', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-02', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('4fe53eb4-d41d-48db-b26a-3989d9353a1c', '15656d2a-316d-4406-8e51-ff5cb9f22b02', '2bc789e3-74ca-4c2a-bc8e-5af1f93bdebb', NULL, NULL, NULL, 1, NULL, NULL, false, 'huy', '[]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-12-02 05:51:35.759', NULL, NULL, NULL, 'Hủy mẫu: Khách gửi nhầm lô', NULL, NULL, 0, '2026-12-02', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('34fcfd95-28ac-4c4f-b789-02c73b636e9f', 'ad9f5986-376d-453b-b4ae-0fde4623cff3', '13800ec3-1049-4cc1-9da9-1542bfdec603', 'e72f3f1f-e648-49c6-b8cd-b2a075488594', '8c172731-5f60-4913-8d2a-e232ea121afb', 'BM-GBT-KT', 1, 'viên 1–3', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_nhap', '[]', '[]', '{"cong": [1, 2, 1.5, 0, 2.5], "nut_lon": [0, 0, 0, 0, 0], "nut_nho": [0, 0, 1, 0, 0], "sut_lon": [0, 0, 0, 0, 0], "sut_nho": [0, 1, 2, 0, 0]}', '{"pass": true, "rows": {"cong": ["1", "2", "1.5", "0", "2.5"], "nut_lon": ["0", "0", "0", "0", "0"], "nut_nho": ["0", "0", "1", "0", "0"], "sut_lon": ["0", "0", "0", "0", "0"], "sut_nho": ["0", "1", "2", "0", "0"]}, "flags": [], "checks": [{"key": "cong", "pass": true, "label": "Độ cong vênh", "print": "≤ 3 mm", "result": "cong_max"}, {"key": "sut_nho", "pass": true, "label": "Vết sứt góc 5–10 mm", "print": "≤ 2 vết", "result": "sut_nho_max"}, {"key": "sut_lon", "pass": true, "label": "Vết sứt > 10 mm", "print": "Không cho phép", "result": "sut_lon_max"}, {"key": "nut_nho", "pass": true, "label": "Vết nứt ≤ 20 mm", "print": "≤ 1 vết", "result": "nut_nho_max"}, {"key": "nut_lon", "pass": true, "label": "Vết nứt > 20 mm", "print": "Không cho phép", "result": "nut_lon_max"}], "errors": [], "retest": false, "results": [{"key": "cong_max", "full": "2.5", "step": 0.1, "unit": "mm", "label": "Độ cong vênh lớn nhất", "published": "2,5"}, {"key": "sut_nho_max", "full": "2", "step": 1, "label": "Vết sứt góc 5–10 mm (nhiều nhất trên một viên)", "published": "2"}, {"key": "sut_lon_max", "full": "0", "step": 1, "label": "Vết sứt > 10 mm", "published": "Không có"}, {"key": "nut_nho_max", "full": "1", "step": 1, "label": "Vết nứt ≤ 20 mm (nhiều nhất trên một viên)", "published": "1"}, {"key": "nut_lon_max", "full": "0", "step": 1, "label": "Vết nứt > 20 mm", "published": "Không có"}], "complete": true, "rejected": [], "rowLabels": ["1", "2", "3", "4", "5"], "configVersion": 1}', 'f4247524-eee1-474d-839d-aff84750006a', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:29.302', '2026-12-02 05:51:26.944', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('568a481a-64d8-4fd1-9994-e31b8ba17ae4', 'ad9f5986-376d-453b-b4ae-0fde4623cff3', 'fdf99c5e-9ff4-4414-bf2c-3fe01343fd38', '189d97cf-39b7-4419-b4d7-e6f4c1aa49d3', '8c172731-5f60-4913-8d2a-e232ea121afb', 'BM-GBT-NEN', 1, 'viên 1–3', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_nhap', '[{"days": 1, "name": "Dưỡng ẩm, làm phẳng mặt nén", "doneAt": null, "startedAt": null}, {"name": "Nén mẫu", "hours": 1, "doneAt": null, "startedAt": null}]', '[]', '{"P": [184, 210, 215], "a": [199, 198, 195], "b": [134, 135, 132]}', '{"pass": true, "rows": {"P": ["184", "210", "215"], "R": ["6.26929958963", "7.13804713805", "7.58907758908"], "a": ["199", "198", "195"], "b": ["134", "135", "132"]}, "flags": [], "checks": [{"key": "nen_tb", "pass": true, "label": "Cường độ nén trung bình", "print": "≥ 5 MPa", "result": "R_tb"}, {"key": "nen_min", "pass": true, "label": "Cường độ nén nhỏ nhất một viên", "print": "≥ 4,5 MPa", "result": "R_min"}], "errors": [], "retest": false, "results": [{"key": "R_tb", "full": "6.99880810559", "step": 0.1, "unit": "MPa", "label": "Cường độ nén trung bình", "published": "7,0"}, {"key": "R_min", "full": "6.26929958963", "step": 0.1, "unit": "MPa", "label": "Cường độ nén nhỏ nhất của một viên", "published": "6,3"}, {"key": "K_kq", "full": "0.908571428571", "step": 0.01, "label": "Hệ số hình dạng K đã dùng", "published": "0,91"}], "complete": true, "rejected": [], "rowLabels": ["1", "2", "3"], "configVersion": 1}', 'c25234e0-da80-4f27-8dd0-96dfb3a73f50', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:29.523', '2026-12-02 05:51:26.956', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-03', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('2a5ae01d-55d7-4d50-bea7-ba5782bd3db3', 'ad9f5986-376d-453b-b4ae-0fde4623cff3', 'd09b8195-4341-4255-a8c5-67882c81b991', '8c601c73-56e2-45dc-8cf2-f782e00f88cc', '8c172731-5f60-4913-8d2a-e232ea121afb', 'BM-GBT-HUT-NUOC', 1, 'viên 7–9', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_nhap', '[{"name": "Sấy 105–110 °C đến khối lượng không đổi", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Ngâm nước", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Cân", "doneAt": null, "startedAt": null}]', '[]', '{"m0": [4303, 4288, 4365], "m1": [4710, 4685, 4832]}', '{"pass": true, "rows": {"X": ["9.4585173135", "9.25839552239", "10.6987399771"], "m0": ["4303", "4288", "4365"], "m1": ["4710", "4685", "4832"]}, "flags": [], "checks": [{"key": "hut", "pass": true, "label": "Độ hút nước", "print": "≤ 14 %", "result": "X_tb"}], "errors": [], "retest": false, "results": [{"key": "X_tb", "full": "9.80521760433", "step": 0.1, "unit": "%", "label": "Độ hút nước trung bình", "published": "9,8"}], "complete": true, "rejected": [], "rowLabels": ["1", "2", "3"], "configVersion": 1}', '44f50a8e-675c-41b7-b636-726a8197dd0d', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:29.74', '2026-12-02 05:51:26.964', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-03', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('b63a028a-2259-40af-ad08-4b7bd9a6c120', 'ad9f5986-376d-453b-b4ae-0fde4623cff3', '09977369-1088-4131-bb09-20407593685e', '72836c7e-69aa-482f-ac5a-be5537f6ffcf', '8c172731-5f60-4913-8d2a-e232ea121afb', 'BM-GBT-RONG', 1, 'viên 1–3', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_nhap', '[]', '[]', '{"C": [95, 95, 95], "D": [199, 198, 195], "R": [134, 135, 132], "mc": [498, 385, 374], "rho": 1.434}', '{"pass": true, "rows": {"C": ["95", "95", "95"], "D": ["199", "198", "195"], "R": ["134", "135", "132"], "V": ["2533.27", "2539.35", "2445.3"], "mc": ["498", "385", "374"], "rong": ["13.708776985", "10.5727755862", "10.6657230639"]}, "flags": [], "checks": [{"key": "rong", "pass": true, "label": "Độ rỗng", "print": "≤ 65 %", "result": "rong_tb"}], "errors": [], "retest": false, "results": [{"key": "rong_tb", "full": "11.6490918784", "step": 0.1, "unit": "%", "label": "Độ rỗng", "published": "11,6"}], "complete": true, "rejected": [], "rowLabels": ["1", "2", "3"], "configVersion": 1}', '37324179-610e-435c-96f1-3b2a8589eb95', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:30.105', '2026-12-02 05:51:26.988', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('fddfdb2d-99bd-4c45-9805-21d3072a0ebf', '400c2c31-be03-4ef5-9e5d-cca60594601b', '0f906268-95f4-4cf7-9883-592eead29720', '63af9f35-759e-4df7-ae80-d7b3c3b9b8e2', 'a2c7d90d-0a07-4438-b49b-20c5633b351f', 'BM-ONG-VICAT', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_soat_xet', '[]', '[]', '{"tv": 92}', '{"pass": true, "rows": {}, "flags": [], "checks": [{"key": "vicat", "pass": true, "label": "Nhiệt độ hóa mềm Vicat", "print": "≥ 76 °C", "result": "vicat"}], "errors": [], "retest": false, "results": [{"key": "vicat", "full": "92", "step": 1, "unit": "°C", "label": "Nhiệt độ hóa mềm Vicat", "published": "92"}], "complete": true, "rejected": [], "rowLabels": [], "configVersion": 1}', '7ed9cce2-22f6-41cc-8409-0fb2c20da8ef', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:32.335', '2026-12-02 05:51:31.606', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:33.7', NULL, NULL, NULL, NULL, 0, '2026-11-25', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, NULL);
INSERT INTO public.assignment VALUES ('da4cd5d8-2d56-4bae-b935-595ac401f229', '1f2a3d21-0360-46d7-8d4e-744f5cdd13f6', '3a23c4db-f9c2-4f26-98a6-c4f6c70f0891', '02142cf6-e2df-49b5-a5ab-a43edafa5b20', 'd6efeb09-23ef-4ff7-93ff-aae0f4ccc7f8', 'BM-KEO-F2', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_soat_xet', '[{"days": 7, "name": "Dưỡng hộ tiêu chuẩn", "doneAt": null, "startedAt": null}, {"days": 20, "name": "Ngâm nước 23 °C", "doneAt": null, "startedAt": null}, {"name": "Kéo đứt ngay sau khi vớt", "doneAt": null, "startedAt": null}]', '[{"at": "2026-12-02T05:51:30.633Z", "by": "Demo Thử nghiệm viên", "text": "Điều kiện môi trường khi thử 25 °C / 60 % ngoài yêu cầu – Phòng thử chung, sai khác không đáng kể (ví dụ)", "print": true}]', '{"Fk": [2713.6, 2982.5, 2872.6, 3090.5, 2603.6, 2921.7, 3051.3, 2762.6, 3133.7, 2640.9]}', '{"pass": true, "rows": {"Fk": ["2713.6", "2982.5", "2872.6", "3090.5", "2603.6", "2921.7", "3051.3", "2762.6", "3133.7", "2640.9"], "sig": ["1.38202513144", "1.51897477687", "1.46300316648", "1.5739787252", "1.32600259147", "1.48800959114", "1.55401432914", "1.40698062651", "1.59598030453", "1.34499932548"]}, "flags": [], "checks": [{"key": "bam_dinh", "pass": true, "label": "Cường độ bám dính khi kéo", "print": "≥ 1 N/mm²", "result": "sigma_tb"}], "errors": [], "retest": false, "results": [{"key": "sigma_tb", "full": "1.46539685683", "step": 0.1, "unit": "N/mm²", "label": "Cường độ bám dính khi kéo – sau ngâm nước", "published": "1,5"}], "complete": true, "rejected": [], "rowLabels": ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"], "configVersion": 1}', 'b2cec9bf-e741-4fbd-90d3-d164b19f82fd', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:30.757', '2026-12-02 05:51:30.316', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:31.405', NULL, NULL, NULL, NULL, 0, '2026-12-31', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, NULL);
INSERT INTO public.assignment VALUES ('b0a3fd46-cf81-4430-8286-43563ec0ecb5', '400c2c31-be03-4ef5-9e5d-cca60594601b', 'fb120040-2085-45e6-b72a-fe29a0533fbc', NULL, NULL, NULL, 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_soat_xet', '[]', '[]', '{}', '{"pass": null, "rows": {}, "flags": [{"code": "KHONG_BM", "level": "canh_bao", "message": "Chỉ tiêu chưa có biểu mẫu tính – kết quả nhập trực tiếp, kiểm kỹ"}], "checks": [], "direct": true, "errors": [], "retest": false, "results": [{"key": "kq", "full": "Màu đen đồng đều, bề mặt nhẵn", "step": 0, "unit": "-", "label": "Kết quả", "published": "Màu đen đồng đều, bề mặt nhẵn"}], "complete": true, "rejected": [], "rowLabels": []}', '1c1843d4-a7a4-4001-b40c-2ebff29d7ae9', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:31.898', '2026-12-02 05:51:31.571', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:33.7', NULL, NULL, NULL, NULL, 0, '2026-11-25', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, NULL);
INSERT INTO public.assignment VALUES ('865ac08c-7583-4db9-8d94-6630af330dc2', '7e9d5de3-c384-4c9f-b24e-82d793336410', 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', NULL, NULL, NULL, 1, NULL, NULL, false, 'den_han', '[]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-12-02 05:51:34.256', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-11-10', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('c5c687e8-35ef-46b3-9e2d-bad0194da9a6', '45a8e203-3b43-4772-85e9-a2484689b72d', 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', NULL, NULL, NULL, 1, NULL, NULL, false, 'den_han', '[]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-12-02 05:51:34.272', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-11-10', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('c7031921-4792-4d5f-8d7b-cb50d2e44aa5', '1f2a3d21-0360-46d7-8d4e-744f5cdd13f6', '6369393c-6cfb-4b46-ac51-21049c3e7d83', '61a22a66-66fb-4264-b71f-ad97126cb1f1', 'd6efeb09-23ef-4ff7-93ff-aae0f4ccc7f8', 'BM-KEO-F1', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_soat_xet', '[{"days": 28, "name": "Dưỡng hộ điều kiện tiêu chuẩn (23 ± 2 °C; 50 ± 5 %)", "doneAt": null, "startedAt": null}, {"name": "Kéo đứt", "doneAt": null, "startedAt": null}]', '[{"at": "2026-12-02T05:51:30.447Z", "by": "Demo Thử nghiệm viên", "text": "Điều kiện môi trường khi thử 25 °C / 60 % ngoài yêu cầu – Phòng thử chung, sai khác không đáng kể (ví dụ)", "print": true}]', '{"Fk": [3039.5, 3304.6, 3779.7, 3037.5, 3557.9, 3879.9, 3404.7, 3654.1, 3824.9, 3347.8]}', '{"pass": true, "rows": {"Fk": ["3039.5", "3304.6", "3779.7", "3037.5", "3557.9", "3879.9", "3404.7", "3654.1", "3824.9", "3347.8"], "sig": ["1.54800463849", "1.68301895981", "1.92498540289", "1.54698604685", "1.81202359049", "1.97601684385", "1.73399947118", "1.86101784817", "1.94800557386", "1.70502053915"]}, "flags": [], "checks": [{"key": "bam_dinh", "pass": true, "label": "Cường độ bám dính khi kéo", "print": "≥ 1 N/mm²", "result": "sigma_tb"}], "errors": [], "retest": false, "results": [{"key": "sigma_tb", "full": "1.77390789147", "step": 0.1, "unit": "N/mm²", "label": "Cường độ bám dính khi kéo – điều kiện tiêu chuẩn", "published": "1,8"}], "complete": true, "rejected": [], "rowLabels": ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"], "configVersion": 1}', 'bc0a534f-572b-4c0d-ad31-d95b0f462f2d', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:30.579', '2026-12-02 05:51:30.304', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:31.405', NULL, NULL, NULL, NULL, 0, '2027-01-01', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, NULL);
INSERT INTO public.assignment VALUES ('1765c197-c43d-4c35-b81a-9f82d8d2c95c', '0deba3f7-58ea-4f6c-933e-191e876c5210', 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', NULL, NULL, NULL, 1, NULL, NULL, false, 'den_han', '[]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-12-02 05:51:34.416', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-01', '2026-12-02', 'Hẹn khách trả trong ngày', 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('c072ff74-6ab2-4494-9f07-d8e028f50157', 'fdd32226-feea-46bc-b304-cae8717c4f1c', 'dee048ce-3897-4e23-8cfb-2e64d3d6139c', NULL, NULL, NULL, 1, NULL, NULL, false, 'den_han', '[]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-12-02 05:51:34.593', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-04', NULL, NULL, 'gap', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('3a7a24a5-bc8f-4da0-b4c8-7f57dcbc06da', 'fdd32226-feea-46bc-b304-cae8717c4f1c', 'bb2ed50c-c953-470e-9c91-c8baaa9a0303', NULL, NULL, NULL, 1, NULL, NULL, false, 'den_han', '[]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-12-02 05:51:34.599', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-04', NULL, NULL, 'gap', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('fa98468e-211c-4233-b63e-66dab5489aca', 'd4ee8750-88d6-4f3e-803a-d369155ce09d', 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', NULL, NULL, NULL, 1, NULL, NULL, false, 'den_han', '[]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-12-02 05:51:34.747', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('b7af8ce2-6fdf-4539-b2f5-8eaa567aa772', 'd4ee8750-88d6-4f3e-803a-d369155ce09d', 'a1118b95-7faf-4b40-90a3-63d65ad9bd1e', NULL, NULL, NULL, 1, NULL, NULL, false, 'den_han', '[]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-12-02 05:51:34.752', NULL, NULL, NULL, NULL, NULL, '{"byId": "W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu", "code": "vat_tu", "note": "Chờ gioăng thử thấm", "label": "Thiếu hóa chất, vật tư", "since": "2026-12-02T05:51:34.826Z", "running": false, "reviewOn": "2026-12-05", "watcherId": "W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu", "equipmentId": null}', 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('8d03ca74-b94a-4df0-ae4c-5c7c56b11621', 'cf487372-8c55-4788-90f5-93f751090b90', 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', NULL, NULL, NULL, 1, NULL, NULL, false, 'thu_lai', '[]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-12-02 05:51:35.243', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-11-30', NULL, NULL, 'thuong', NULL, NULL, 'Không thử được – Viên mẫu vỡ góc khi tháo khuôn', NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('aace84c3-bc8b-4123-8b43-b4b7b755d8e4', 'cf487372-8c55-4788-90f5-93f751090b90', 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', NULL, NULL, NULL, 2, 'mẫu dự phòng', NULL, false, 'den_han', '[]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-12-02 05:51:35.347', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-11-30', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('5310afa1-a101-4e68-b118-04c119fbac37', '934d7405-f00c-49c4-8722-70d5a60c8f2f', 'dee048ce-3897-4e23-8cfb-2e64d3d6139c', NULL, NULL, NULL, 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'den_han', '[]', '[]', '{}', '{"pass": null, "rows": {}, "flags": [{"code": "KHONG_BM", "level": "canh_bao", "message": "Chỉ tiêu chưa có biểu mẫu tính – kết quả nhập trực tiếp, kiểm kỹ"}], "checks": [], "direct": true, "errors": [], "retest": false, "results": [{"key": "kq", "full": "Rm 612; Re 445; A5 18", "step": 0, "unit": "MPa; %", "label": "Kết quả", "published": "Rm 612; Re 445; A5 18"}], "complete": true, "rejected": [], "rowLabels": []}', 'd473dadd-0c9f-4d5a-8807-879ead1fdf70', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:35.073', '2026-12-02 05:51:34.952', NULL, NULL, 'Thiếu đơn vị và đơn trọng – ghi lại theo phiếu máy kéo', NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('95b6a0b5-1167-4dc2-9463-a9ef1148ce34', 'ae65f5b0-32ba-4e2e-9be2-802df15b742d', '402638b6-c7cb-40d7-a367-4f458e544328', NULL, NULL, NULL, 1, NULL, NULL, true, 'cho_gui', '[]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-12-02 05:51:35.477', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('e7c7bff4-a147-4269-8817-d7cdcf9a1ac6', '1f2a3d21-0360-46d7-8d4e-744f5cdd13f6', '79aa7855-b967-470d-b557-73012b0b06ec', '5ba22ffc-68e0-4bc3-ad6d-104b46f6acc6', 'd6efeb09-23ef-4ff7-93ff-aae0f4ccc7f8', 'BM-KEO-F3', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_soat_xet', '[{"days": 14, "name": "Dưỡng hộ tiêu chuẩn", "doneAt": null, "startedAt": null}, {"days": 14, "name": "Sấy 70 °C", "doneAt": null, "startedAt": null}, {"name": "Để nguội, kéo đứt", "hours": 24, "doneAt": null, "startedAt": null}]', '[{"at": "2026-12-02T05:51:30.803Z", "by": "Demo Thử nghiệm viên", "text": "Điều kiện môi trường khi thử 25 °C / 60 % ngoài yêu cầu – Phòng thử chung, sai khác không đáng kể (ví dụ)", "print": true}]', '{"Fk": [2519.2, 2782.3, 2269.8, 2688, 2403.3, 2823.5, 2605.6, 2340.5, 2764.6, 2466.2]}', '{"pass": true, "rows": {"Fk": ["2519.2", "2782.3", "2269.8", "2688", "2403.3", "2823.5", "2605.6", "2340.5", "2764.6", "2466.2"], "sig": ["1.28301802444", "1.41701375413", "1.15599964746", "1.3689871585", "1.22399063914", "1.43799674182", "1.3270211831", "1.19200686178", "1.40799921815", "1.25602534609"]}, "flags": [], "checks": [{"key": "bam_dinh", "pass": true, "label": "Cường độ bám dính khi kéo", "print": "≥ 1 N/mm²", "result": "sigma_tb"}], "errors": [], "retest": false, "results": [{"key": "sigma_tb", "full": "1.30700585746", "step": 0.1, "unit": "N/mm²", "label": "Cường độ bám dính khi kéo – sau lão hóa nhiệt", "published": "1,3"}], "complete": true, "rejected": [], "rowLabels": ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"], "configVersion": 1}', 'ce20e2c4-b2ca-4837-a378-52674c09a0f3', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:30.928', '2026-12-02 05:51:30.325', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:31.405', NULL, NULL, NULL, NULL, 0, '2027-01-04', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, NULL);
INSERT INTO public.assignment VALUES ('49c65cc4-16f5-40f2-afb8-49195a9d9e9f', '1f2a3d21-0360-46d7-8d4e-744f5cdd13f6', '442dab6f-7659-4e2b-875c-5da7721f89cb', 'beb52eb8-288c-4ebf-bed0-f6734765f6f0', 'd6efeb09-23ef-4ff7-93ff-aae0f4ccc7f8', 'BM-KEO-F4', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_soat_xet', '[{"days": 7, "name": "Dưỡng hộ tiêu chuẩn", "doneAt": null, "startedAt": null}, {"days": 21, "name": "Ngâm nước", "doneAt": null, "startedAt": null}, {"days": 2, "name": "25 chu kỳ đóng băng – tan băng (QLKT khai thời gian theo bản gốc)", "doneAt": null, "startedAt": null}, {"name": "Kéo đứt", "doneAt": null, "startedAt": null}]', '[{"at": "2026-12-02T05:51:30.977Z", "by": "Demo Thử nghiệm viên", "text": "Điều kiện môi trường khi thử 25 °C / 60 % ngoài yêu cầu – Phòng thử chung, sai khác không đáng kể (ví dụ)", "print": true}]', '{"Fk": [2212.9, 2324.8, 2087.2, 2261.9, 2155.9, 2309.1, 2044, 2236.4, 2134.3, 2342.5]}', '{"pass": true, "rows": {"Fk": ["2212.9", "2324.8", "2087.2", "2261.9", "2155.9", "2309.1", "2044", "2236.4", "2134.3", "2342.5"], "sig": ["1.12702071542", "1.18401091744", "1.06300223111", "1.15197621049", "1.0979908538", "1.1760149731", "1.04100065178", "1.13898916714", "1.08699006413", "1.19302545342"]}, "flags": [], "checks": [{"key": "bam_dinh", "pass": true, "label": "Cường độ bám dính khi kéo", "print": "≥ 1 N/mm²", "result": "sigma_tb"}], "errors": [], "retest": false, "results": [{"key": "sigma_tb", "full": "1.12600212378", "step": 0.1, "unit": "N/mm²", "label": "Cường độ bám dính khi kéo – sau chu kỳ đóng băng – tan băng", "published": "1,1"}], "complete": true, "rejected": [], "rowLabels": ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"], "configVersion": 1}', '35efc941-8706-4ba5-9405-bd1c39148e05', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:31.097', '2026-12-02 05:51:30.337', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:31.405', NULL, NULL, NULL, NULL, 0, '2027-01-05', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, NULL);
INSERT INTO public.assignment VALUES ('67c8323f-c00f-4133-a6b7-a3a162830c29', '1f2a3d21-0360-46d7-8d4e-744f5cdd13f6', '1f16df1a-1f54-4634-877d-a3b4e6e781d4', 'd2ca8177-1d05-4a6c-84b4-f3242b42cf40', 'd6efeb09-23ef-4ff7-93ff-aae0f4ccc7f8', 'BM-KEO-TGM', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_soat_xet', '[]', '[{"at": "2026-12-02T05:51:31.146Z", "by": "Demo Thử nghiệm viên", "text": "Điều kiện môi trường khi thử 25 °C / 60 % ngoài yêu cầu – Phòng thử chung, sai khác không đáng kể (ví dụ)", "print": true}]', '{"t": [10, 15, 20, 25, 30], "Fk": [3440, 3033.6, 2448.5, 2157.9, 1790.7]}', '{"pass": true, "rows": {"t": ["10", "15", "20", "25", "30"], "Fk": ["3440", "3033.6", "2448.5", "2157.9", "1790.7"], "dat": ["10", "15", "20", "25", "30"], "sig": ["1.75197761356", "1.54499979316", "1.24701081011", "1.09900944543", "0.911996021103"]}, "flags": [], "checks": [{"key": "t_mo", "pass": true, "label": "Thời gian mở", "print": "≥ 20 phút", "result": "t_mo"}], "errors": [], "retest": false, "results": [{"key": "t_mo", "full": "30", "step": 1, "unit": "phút", "label": "Thời gian mở", "published": "≥ 30"}], "complete": true, "rejected": [], "rowLabels": ["1", "2", "3", "4", "5"], "configVersion": 1}', '0cabc28c-bc74-43d8-8af7-b5075deb32c4', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:31.271', '2026-12-02 05:51:30.349', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:31.405', NULL, NULL, NULL, NULL, 0, '2026-11-24', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, NULL);
INSERT INTO public.assignment VALUES ('d120d080-0a99-48a8-b7b1-dd02eba79438', '400c2c31-be03-4ef5-9e5d-cca60594601b', '2dce5409-2069-4721-a529-372c6ebb0318', '84d576af-44b4-4c05-a484-db9b9cab9fe3', 'a2c7d90d-0a07-4438-b49b-20c5633b351f', 'BM-ONG-CHAY', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_soat_xet', '[]', '[]', '{"t_moi": 55, "t_tat": 7}', '{"pass": true, "rows": {}, "flags": [], "checks": [{"key": "chay", "pass": true, "label": "Thời gian tự tắt khi thử cháy", "print": "≤ 30 s (mồi 55 s)", "result": "chay"}], "errors": [], "retest": false, "results": [{"key": "chay", "full": "7", "step": 1, "unit": "s", "label": "Thời gian tự tắt", "published": "7"}], "complete": true, "rejected": [], "rowLabels": [], "configVersion": 1}', '8b115588-6f48-484b-a1ec-abc601af9551', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:32.969', '2026-12-02 05:51:31.656', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:33.7', NULL, NULL, NULL, NULL, 0, '2026-11-25', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, NULL);
INSERT INTO public.assignment VALUES ('015f5248-a5b4-41db-b64e-209b50bbf022', '62ccff62-a8cb-40c8-8e4e-87d2f4f2bf85', 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', NULL, NULL, NULL, 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_soat_xet', '[]', '[]', '{}', '{"pass": null, "rows": {}, "flags": [{"code": "KHONG_BM", "level": "canh_bao", "message": "Chỉ tiêu chưa có biểu mẫu tính – kết quả nhập trực tiếp, kiểm kỹ"}], "checks": [], "direct": true, "errors": [], "retest": false, "results": [{"key": "kq", "full": "31,4", "step": 0, "unit": "MPa", "label": "Kết quả", "published": "31,4"}], "complete": true, "rejected": [], "rowLabels": []}', '7842e65f-4dee-4dba-a789-6ab79fd78b01', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:36.119', '2026-12-02 05:51:35.958', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:36.396', NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, NULL);
INSERT INTO public.assignment VALUES ('e4c0bdfa-3c2e-4474-b736-a162474cf9aa', '07d4bf20-b254-4296-b597-ffa013f2e617', 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', NULL, NULL, NULL, 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_soat_xet', '[]', '[]', '{}', '{"pass": null, "rows": {}, "flags": [{"code": "KHONG_BM", "level": "canh_bao", "message": "Chỉ tiêu chưa có biểu mẫu tính – kết quả nhập trực tiếp, kiểm kỹ"}], "checks": [], "direct": true, "errors": [], "retest": false, "results": [{"key": "kq", "full": "32,0", "step": 0, "unit": "MPa", "label": "Kết quả", "published": "32,0"}], "complete": true, "rejected": [], "rowLabels": []}', '7396e18e-e53c-4ad6-8768-5a6532ae5ca2', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:36.266', '2026-12-02 05:51:35.972', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:36.396', NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, NULL);
INSERT INTO public.assignment VALUES ('1d91d49b-5736-449d-b0d8-304ce16488b5', 'eea6381a-8ca2-40af-ac33-93255a0fd51a', '517d7092-c3e8-4aeb-aa4a-b6f466559228', 'e305ab47-f8dd-4baf-b11a-4ca69d3842c2', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-HUT-NUOC', 1, 'viên 1–5', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_phat_hanh', '[{"name": "Sấy 105–110 °C đến khối lượng không đổi (2 lần cân cách ≥ 3 h, chênh ≤ 0,2 %)", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Để nguội", "hours": 2, "doneAt": null, "startedAt": null}, {"name": "Ngâm nước 27 ± 2 °C, mực nước cao hơn mẫu ≥ 20 mm", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Lau mặt, cân trong ≤ 3 phút sau khi vớt", "doneAt": null, "startedAt": null}]', '[]', '{"m0": [1903, 1912, 1899, 1926, 1926], "m1": [2100, 2115, 2088, 2130, 2132]}', '{"pass": true, "rows": {"X": ["10.35207567", "10.6171548117", "9.95260663507", "10.5919003115", "10.6957424714"], "m0": ["1903", "1912", "1899", "1926", "1926"], "m1": ["2100", "2115", "2088", "2130", "2132"]}, "flags": [], "checks": [{"key": "hut_nuoc", "pass": true, "label": "Độ hút nước", "print": "≤ 16 %", "result": "X_tb"}], "errors": [], "retest": false, "results": [{"key": "X_tb", "full": "10.44189598", "step": 0.1, "unit": "%", "label": "Độ hút nước trung bình", "published": "10,4"}], "complete": true, "rejected": [], "rowLabels": ["1", "2", "3", "4", "5"], "configVersion": 3}', '6a4686e9-86c2-4486-9348-35d9ef31b8f0', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:36.73', '2026-12-02 05:51:36.546', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:37.031', NULL, NULL, NULL, NULL, 0, '2026-12-09', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, '56c58ecd-f6ce-485c-b2cd-1944f76a34a4');
INSERT INTO public.assignment VALUES ('fad24be7-01d0-44b0-9c92-1336f94fce78', '51de7f4a-d9ad-4d0b-897b-0c76402374c1', 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', NULL, NULL, NULL, 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_phat_hanh', '[]', '[]', '{}', '{"pass": null, "rows": {}, "flags": [{"code": "KHONG_BM", "level": "canh_bao", "message": "Chỉ tiêu chưa có biểu mẫu tính – kết quả nhập trực tiếp, kiểm kỹ"}], "checks": [], "direct": true, "errors": [], "retest": false, "results": [{"key": "kq", "full": "30,2", "step": 0, "unit": "MPa", "label": "Kết quả", "published": "30,2"}], "complete": true, "rejected": [], "rowLabels": []}', '10f154c8-a321-41a0-8bcf-73b0f1e6d5f4', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:42.638', '2026-12-02 05:51:42.469', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:42.714', NULL, NULL, NULL, NULL, 0, '2026-11-26', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, 'b80a9223-a4ee-405f-b004-a31b5b81434d');
INSERT INTO public.assignment VALUES ('c2af1a4c-013e-4b90-9d9e-3d29ffd8d72c', '400c2c31-be03-4ef5-9e5d-cca60594601b', '8a50b777-461e-461a-9867-f6769e560db1', '2027f9a9-6fe1-4515-abf0-9a947377f5b7', 'a2c7d90d-0a07-4438-b49b-20c5633b351f', 'BM-ONG-KT', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_soat_xet', '[]', '[]', '{"e": [3, 3.1, 3.05, 3.05], "h": [21.85, 21.89, 21.87, 21.87], "p": [45.8, 45.8, 45.8, 45.8], "de": [192.5, 192.6, 192.6, 192.58]}', '{"pass": true, "rows": {"e": ["3", "3.1", "3.05", "3.05"], "h": ["21.85", "21.89", "21.87", "21.87"], "p": ["45.8", "45.8", "45.8", "45.8"], "de": ["192.5", "192.6", "192.6", "192.58"]}, "flags": [], "checks": [{"key": "de", "pass": true, "label": "Đường kính ngoài", "print": "191 – 199 mm", "result": "de_tb"}, {"key": "e", "pass": true, "label": "Độ dày thành ống", "print": "≥ 2,8 mm", "result": "e_tb"}, {"key": "p", "pass": true, "label": "Bước ren", "print": "43,5 – 46,5 mm", "result": "p_tb"}, {"key": "h", "pass": true, "label": "Độ cao bước ren", "print": "21,5 – 22,5 mm", "result": "h_tb"}], "errors": [], "retest": false, "results": [{"key": "de_tb", "full": "192.57", "step": 0.01, "unit": "mm", "label": "Đường kính ngoài", "published": "192,57"}, {"key": "e_tb", "full": "3.05", "step": 0.01, "unit": "mm", "label": "Độ dày thành ống", "published": "3,05"}, {"key": "p_tb", "full": "45.8", "step": 0.01, "unit": "mm", "label": "Bước ren", "published": "45,80"}, {"key": "h_tb", "full": "21.87", "step": 0.01, "unit": "mm", "label": "Độ cao bước ren", "published": "21,87"}], "complete": true, "rejected": [], "rowLabels": ["1", "2", "3", "4"], "configVersion": 1}', 'b6749ec0-d2fe-40a9-9822-8bf66d9a14c1', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:32.066', '2026-12-02 05:51:31.583', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:33.7', NULL, NULL, NULL, NULL, 0, '2026-11-25', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, NULL);
INSERT INTO public.assignment VALUES ('187e636a-2c18-4628-abe1-2039ba330663', '400c2c31-be03-4ef5-9e5d-cca60594601b', '2e0149df-e7b4-4e0a-9713-7ee1409ac3d1', '9268c4e6-42ff-40a5-a696-43b6ddcad218', 'a2c7d90d-0a07-4438-b49b-20c5633b351f', 'BM-ONG-THUY-TINH', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_soat_xet', '[]', '[]', '{"kq": "Đạt – không rò rỉ, không vỡ", "gio": 165}', '{"pass": true, "rows": {}, "flags": [], "checks": [{"key": "thuy_tinh", "pass": true, "label": "Độ bền áp suất thủy tĩnh", "print": "Không rò rỉ, không vỡ", "result": "thuy_tinh"}], "errors": [], "retest": false, "results": [{"key": "thuy_tinh", "full": "1", "step": 1, "label": "Độ bền áp suất thủy tĩnh", "published": "Đạt – không rò rỉ, không vỡ"}], "complete": true, "rejected": [], "rowLabels": [], "configVersion": 1}', 'cca470ad-54ce-43f6-bc4e-3c5a8c053ee2', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:33.407', '2026-12-02 05:51:31.699', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:33.7', NULL, NULL, NULL, NULL, 0, '2026-11-25', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, NULL);
INSERT INTO public.assignment VALUES ('ca4b68e0-654a-4f2e-8ca8-6d23bddca3d6', '400c2c31-be03-4ef5-9e5d-cca60594601b', '5b7e8e73-a9dc-4711-b837-332c82c5caa9', '0eaa22e9-7878-4a67-8758-1be002c783dc', 'a2c7d90d-0a07-4438-b49b-20c5633b351f', 'BM-ONG-BEN-MAU', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_soat_xet', '[]', '[]', '{"doi": [0, 0, 0, 0]}', '{"pass": true, "rows": {"doi": ["0", "0", "0", "0"]}, "flags": [], "checks": [{"key": "ben_mau", "pass": true, "label": "Độ bền màu", "print": "Không đổi màu", "result": "ben_mau"}], "errors": [], "retest": false, "results": [{"key": "ben_mau", "full": "0", "step": 1, "label": "Độ bền màu trong dung dịch", "published": "Không đổi màu"}], "complete": true, "rejected": [], "rowLabels": ["HNO₃ 0,3 %", "NaOH 0,4 %", "NaCl 0,1 %", "H₂SO₄ 0,3 %"], "configVersion": 1}', 'ccc4d861-e5f2-430d-9ce0-9a662460ba72', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:33.115', '2026-12-02 05:51:31.67', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:33.7', NULL, NULL, NULL, NULL, 0, '2026-11-25', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, NULL);
INSERT INTO public.assignment VALUES ('b1cb099c-e00e-4b81-91a1-f37b4db7fbde', '400c2c31-be03-4ef5-9e5d-cca60594601b', 'baf01f40-0b1b-45e3-9e9a-088058d2cea6', 'ff7d9bc6-497b-4544-b226-0674b89582fb', 'a2c7d90d-0a07-4438-b49b-20c5633b351f', 'BM-ONG-NEN', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_soat_xet', '[]', '[]', '{"Fn": 1466.25, "d0": 193.25, "d1": 187.47}', '{"pass": true, "rows": {}, "flags": [], "checks": [{"key": "nen", "pass": true, "label": "Độ biến dạng khi nén", "print": "≤ 3,5 %", "result": "bd"}], "errors": [], "retest": false, "results": [{"key": "bd", "full": "2.99094437257", "step": 0.01, "unit": "%", "label": "Độ biến dạng đường kính ngoài", "published": "2,99"}], "complete": true, "rejected": [], "rowLabels": [], "configVersion": 1}', '66b800d2-8ca4-4652-87eb-d71499d1eafd', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:32.206', '2026-12-02 05:51:31.594', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:33.7', NULL, NULL, NULL, NULL, 0, '2026-11-25', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, NULL);
INSERT INTO public.assignment VALUES ('6ab49939-21b6-4541-afc6-a2032b22998a', '400c2c31-be03-4ef5-9e5d-cca60594601b', '4da07330-0586-4fea-9555-c84779846e0a', '653e8882-99a5-4edc-8085-0545798e43fd', 'a2c7d90d-0a07-4438-b49b-20c5633b351f', 'BM-ONG-DIEN-AP', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_soat_xet', '[]', '[]', '{"kq": "Không bị đánh thủng"}', '{"pass": true, "rows": {}, "flags": [], "checks": [{"key": "dien_ap", "pass": true, "label": "Điện áp đánh thủng", "print": "Không bị đánh thủng", "result": "dien_ap"}], "errors": [], "retest": false, "results": [{"key": "dien_ap", "full": "1", "step": 1, "label": "Điện áp đánh thủng 10 kV/mm trong 1 phút", "published": "Không bị đánh thủng"}], "complete": true, "rejected": [], "rowLabels": [], "configVersion": 1}', '2964facd-c613-4131-8c1d-cca2cca1a4e6', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:32.49', '2026-12-02 05:51:31.618', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:33.7', NULL, NULL, NULL, NULL, 0, '2026-11-25', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, NULL);
INSERT INTO public.assignment VALUES ('cf6b7a74-d0c2-49eb-9f06-d1c1e3c17b55', '400c2c31-be03-4ef5-9e5d-cca60594601b', '582faeae-9ae0-4229-88d7-73aba7e166fb', '19d965c5-8a85-40a9-ae85-05edf495fbdc', 'a2c7d90d-0a07-4438-b49b-20c5633b351f', 'BM-ONG-HUT', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_soat_xet', '[{"name": "Ngâm nước 60 °C", "hours": 5, "doneAt": null, "startedAt": null}, {"name": "Lau khô, cân", "doneAt": null, "startedAt": null}]', '[]', '{"m0": 100, "m1": 100.054}', '{"pass": true, "rows": {}, "flags": [], "checks": [{"key": "hut", "pass": true, "label": "Độ hấp thụ nước", "print": "≤ 5 %", "result": "hut"}], "errors": [], "retest": false, "results": [{"key": "hut", "full": "0.054", "step": 0.001, "unit": "%", "label": "Độ hấp thụ nước", "published": "0,054"}], "complete": true, "rejected": [], "rowLabels": [], "configVersion": 1}', 'f5554c18-cb5c-4f5a-8de0-dbbbec1cc65e', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:32.645', '2026-12-02 05:51:31.631', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:33.7', NULL, NULL, NULL, NULL, 0, '2026-11-26', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, NULL);
INSERT INTO public.assignment VALUES ('5214c7bd-d2ad-4fa0-bf7a-09fd9c8668b0', '400c2c31-be03-4ef5-9e5d-cca60594601b', 'f8c33d35-b643-413e-b862-22fb7dfc5a7c', '3ae5a014-dfa3-4512-8ed8-937c7af611a3', 'a2c7d90d-0a07-4438-b49b-20c5633b351f', 'BM-ONG-HOI-PHUC', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_soat_xet', '[{"name": "Nén biến dạng 60 % đường kính", "hours": 1, "doneAt": null, "startedAt": null}, {"name": "Hồi phục", "hours": 10, "doneAt": null, "startedAt": null}, {"name": "Đo lại", "doneAt": null, "startedAt": null}]', '[]', '{"d0": 193.25, "d2": 182.5}', '{"pass": true, "rows": {}, "flags": [], "checks": [{"key": "hp", "pass": true, "label": "Độ hồi phục sau nén 60 %", "print": "≥ 90 %", "result": "hp"}], "errors": [], "retest": false, "results": [{"key": "hp", "full": "94.4372574386", "step": 0.01, "unit": "%", "label": "Độ hồi phục đường kính sau 10 h", "published": "94,44"}], "complete": true, "rejected": [], "rowLabels": [], "configVersion": 1}', '39b5dfce-3e12-4fb0-9933-2acdafe899b3', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:32.804', '2026-12-02 05:51:31.642', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:33.7', NULL, NULL, NULL, NULL, 0, '2026-11-26', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, NULL);
INSERT INTO public.assignment VALUES ('7f8b4620-19e6-4bef-9287-3052c4914de0', '400c2c31-be03-4ef5-9e5d-cca60594601b', 'e7f7926a-5259-4b29-b101-4dfacb95e362', 'f45ed152-555a-48eb-9d9f-3c96dfaea1f2', 'a2c7d90d-0a07-4438-b49b-20c5633b351f', 'BM-ONG-HOA-CHAT', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_soat_xet', '[]', '[]', '{"m0": [100, 100, 100, 100, 100], "m1": [100.05, 100.03, 100.04, 100.02, 100.05]}', '{"pass": true, "rows": {"dm": ["0.05", "0.03", "0.04", "0.02", "0.05"], "m0": ["100", "100", "100", "100", "100"], "m1": ["100.05", "100.03", "100.04", "100.02", "100.05"], "dm_abs": ["0.05", "0.03", "0.04", "0.02", "0.05"]}, "flags": [], "checks": [{"key": "hoa_chat", "pass": true, "label": "Độ bền hóa chất", "print": "± 0,5 %", "result": "hoa_chat"}], "errors": [], "retest": false, "results": [{"key": "hoa_chat", "full": "0.05", "step": 0.01, "unit": "%", "label": "Thay đổi khối lượng lớn nhất", "published": "0,05"}], "complete": true, "rejected": [], "rowLabels": ["NaCl 0,1 %", "H₂SO₄ 0,3 %", "HNO₃ 0,4 %", "NaOH 0,4 %", "Ethyl alcohol 95 %"], "configVersion": 1}', 'bfa31858-8aed-4a39-9021-f5c29315ae5c', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:33.261', '2026-12-02 05:51:31.687', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:33.7', NULL, NULL, NULL, NULL, 0, '2026-11-25', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, NULL);
INSERT INTO public.assignment VALUES ('132d52e5-3f55-4631-ba13-7cfcc5173b0c', '400c2c31-be03-4ef5-9e5d-cca60594601b', 'e3d30ffc-f1e6-4685-9db9-ad7fbe37964a', '5a2c2369-a4ef-42ea-8ba3-4ea5d875355f', 'a2c7d90d-0a07-4438-b49b-20c5633b351f', 'BM-ONG-UON', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_soat_xet', '[]', '[]', '{"L": 1950, "f": 150, "goc": 42}', '{"pass": true, "rows": {}, "flags": [], "checks": [{"key": "uon", "pass": true, "label": "Độ cong góc uốn", "print": "≥ 30°", "result": "uon"}], "errors": [], "retest": false, "results": [{"key": "uon", "full": "42", "step": 1, "unit": "°", "label": "Độ cong góc uốn", "published": "42"}], "complete": true, "rejected": [], "rowLabels": [], "configVersion": 1}', '3774de08-351c-475c-b6d2-2343a2e28f26', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:33.563', '2026-12-02 05:51:31.713', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:33.7', NULL, NULL, NULL, NULL, 0, '2026-11-25', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, NULL);
INSERT INTO public.assignment VALUES ('e4259025-5c69-42e0-8b97-bfc890c6954a', 'f8d13268-0bf8-46e6-9cf8-74c3a4ccf32a', '6369393c-6cfb-4b46-ac51-21049c3e7d83', '61a22a66-66fb-4264-b71f-ad97126cb1f1', 'd6efeb09-23ef-4ff7-93ff-aae0f4ccc7f8', 'BM-KEO-F1', 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'thu_lai', '[{"days": 28, "name": "Dưỡng hộ điều kiện tiêu chuẩn (23 ± 2 °C; 50 ± 5 %)", "doneAt": null, "startedAt": null}, {"name": "Kéo đứt", "doneAt": null, "startedAt": null}]', '[{"at": "2026-12-02T05:51:33.954Z", "by": "Demo Thử nghiệm viên", "text": "Điều kiện môi trường khi thử 25 °C / 60 % ngoài yêu cầu – Phòng thử chung, sai khác không đáng kể (ví dụ)", "print": true}]', '{"Fk": [1963.5, 1963.5, 1963.5, 1963.5, 3927, 3927, 785.4, 785.4, 4319.7, 4319.7]}', '{"pass": null, "rows": {"Fk": ["1963.5", "1963.5", "1963.5", "1963.5", "3927", "3927", "785.4", "785.4", "4319.7", "4319.7"], "sig": ["1.00000233843", "1.00000233843", "1.00000233843", "1.00000233843", "2.00000467687", "2.00000467687", "0.400000935374", "0.400000935374", "2.20000514456", "2.20000514456"]}, "flags": [{"code": "THU_LAI", "level": "chan", "message": "10 mẫu lệch > 20 % so với trung bình → phải thử lại bằng mẫu khác (TCVN 7899-2:2008 – loại giá trị ngoài ±20 % trung bình; còn < 5 giá trị thì thử lại)"}], "checks": [], "errors": [], "retest": true, "results": [], "complete": true, "rejected": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], "rowLabels": ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"], "configVersion": 1}', 'b984e302-e833-4ca0-9f1d-25904df612dc', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:34.097', '2026-12-02 05:51:33.858', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2027-01-08', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('51563842-b791-4e54-a990-3c8c0067fd5e', 'f8d13268-0bf8-46e6-9cf8-74c3a4ccf32a', '6369393c-6cfb-4b46-ac51-21049c3e7d83', '61a22a66-66fb-4264-b71f-ad97126cb1f1', 'd6efeb09-23ef-4ff7-93ff-aae0f4ccc7f8', 'BM-KEO-F1', 2, 'mẫu dự phòng', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'den_han', '[{"name": "Kéo đứt", "doneAt": null, "startedAt": null}]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-12-02 05:51:34.093', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2027-01-08', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('66a7da28-43ee-47d5-908d-c67f45f52a72', '6d338dee-9764-4693-8d6f-751ac80a8249', 'dee048ce-3897-4e23-8cfb-2e64d3d6139c', NULL, NULL, NULL, 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_phat_hanh', '[]', '[]', '{}', '{"pass": null, "rows": {}, "flags": [{"code": "KHONG_BM", "level": "canh_bao", "message": "Chỉ tiêu chưa có biểu mẫu tính – kết quả nhập trực tiếp, kiểm kỹ"}], "checks": [], "direct": true, "errors": [], "retest": false, "results": [{"key": "kq", "full": "Re 452; Rm 598; A5 19", "step": 0, "unit": "MPa; %", "label": "Kết quả", "published": "Re 452; Rm 598; A5 19"}], "complete": true, "rejected": [], "rowLabels": []}', '2ae4515a-3606-4aa8-b187-fb9b278e3f2c', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:39.971', '2026-12-02 05:51:39.838', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:40.159', NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, 'b7064b9f-c995-47b2-9002-fc8e684c2088');
INSERT INTO public.assignment VALUES ('9b3dca95-d029-4032-8149-f25b1d63a517', '9aefc8ed-cdb5-4e6f-b61b-d6816938cfa1', '517d7092-c3e8-4aeb-aa4a-b6f466559228', 'e305ab47-f8dd-4baf-b11a-4ca69d3842c2', '1f046a63-0171-4f05-bd8c-68965cbf9948', 'BM-GACH-HUT-NUOC', 1, 'viên 1–5', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_phat_hanh', '[{"name": "Sấy 105–110 °C đến khối lượng không đổi (2 lần cân cách ≥ 3 h, chênh ≤ 0,2 %)", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Để nguội", "hours": 2, "doneAt": null, "startedAt": null}, {"name": "Ngâm nước 27 ± 2 °C, mực nước cao hơn mẫu ≥ 20 mm", "hours": 24, "doneAt": null, "startedAt": null}, {"name": "Lau mặt, cân trong ≤ 3 phút sau khi vớt", "doneAt": null, "startedAt": null}]', '[]', '{"m0": [2000, 2000, 2000, 2000, 2000], "m1": [2340, 2350, 2330, 2345, 2335]}', '{"pass": false, "rows": {"X": ["17", "17.5", "16.5", "17.25", "16.75"], "m0": ["2000", "2000", "2000", "2000", "2000"], "m1": ["2340", "2350", "2330", "2345", "2335"]}, "flags": [], "checks": [{"key": "hut_nuoc", "pass": false, "label": "Độ hút nước", "print": "≤ 16 %", "result": "X_tb"}], "errors": [], "retest": false, "results": [{"key": "X_tb", "full": "17", "step": 0.1, "unit": "%", "label": "Độ hút nước trung bình", "published": "17,0"}], "complete": true, "rejected": [], "rowLabels": ["1", "2", "3", "4", "5"], "configVersion": 3}', '63092142-2872-44ff-9c06-9690d0a712e3', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:36.885', '2026-12-02 05:51:36.568', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:37.031', NULL, NULL, NULL, NULL, 0, '2026-12-09', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, 'a3380143-4211-4284-8041-7831497fa5e0');
INSERT INTO public.assignment VALUES ('3ccefaed-ed83-4400-8c9f-4e5083a66903', '6d338dee-9764-4693-8d6f-751ac80a8249', 'bb2ed50c-c953-470e-9c91-c8baaa9a0303', NULL, NULL, NULL, 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_phat_hanh', '[]', '[]', '{}', '{"pass": null, "rows": {}, "flags": [{"code": "KHONG_BM", "level": "canh_bao", "message": "Chỉ tiêu chưa có biểu mẫu tính – kết quả nhập trực tiếp, kiểm kỹ"}], "checks": [], "direct": true, "errors": [], "retest": false, "results": [{"key": "kq", "full": "Không nứt", "step": 0, "unit": "-", "label": "Kết quả", "published": "Không nứt"}], "complete": true, "rejected": [], "rowLabels": []}', '5d611e8a-89b5-4d3d-8eed-88b80d3e07d7', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:40.076', '2026-12-02 05:51:39.843', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:40.159', NULL, NULL, NULL, NULL, 0, '2026-12-01', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, 'b7064b9f-c995-47b2-9002-fc8e684c2088');
INSERT INTO public.assignment VALUES ('fdb40f91-58d6-479e-98e9-d58fd072ed6e', '411eede6-9eb7-4d72-9a4c-a5582955f4a7', 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', NULL, NULL, NULL, 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_phat_hanh', '[]', '[]', '{}', '{"pass": null, "rows": {}, "flags": [{"code": "KHONG_BM", "level": "canh_bao", "message": "Chỉ tiêu chưa có biểu mẫu tính – kết quả nhập trực tiếp, kiểm kỹ"}], "checks": [], "direct": true, "errors": [], "retest": false, "results": [{"key": "kq", "full": "33,1", "step": 0, "unit": "MPa", "label": "Kết quả", "published": "33,1"}], "complete": true, "rejected": [], "rowLabels": []}', '92f21c79-d981-4db9-8d93-83b92af4e365', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:41.003', '2026-12-02 05:51:40.836', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:41.087', NULL, NULL, NULL, NULL, 0, '2026-11-26', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, '92c2367f-9fe2-4d62-93e6-012b5ad59bf7');
INSERT INTO public.assignment VALUES ('1318e836-12ee-413e-ad93-50c6c6886438', '411eede6-9eb7-4d72-9a4c-a5582955f4a7', 'a1118b95-7faf-4b40-90a3-63d65ad9bd1e', NULL, NULL, NULL, 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_phat_hanh', '[]', '[]', '{}', '{"pass": null, "rows": {}, "flags": [{"code": "KHONG_BM", "level": "canh_bao", "message": "Chỉ tiêu chưa có biểu mẫu tính – kết quả nhập trực tiếp, kiểm kỹ"}], "checks": [], "direct": true, "errors": [], "retest": false, "results": [{"key": "kq", "full": "Đạt B6", "step": 0, "unit": "-", "label": "Kết quả", "published": "Đạt B6"}], "complete": true, "rejected": [], "rowLabels": []}', 'a1e45a09-1982-465d-8306-0d4244619305', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:41.654', '2026-12-02 05:51:40.842', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:41.724', NULL, NULL, NULL, NULL, 0, '2026-11-26', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, 'de38cb46-a776-47d3-b4a0-f436aeb66dc3');
INSERT INTO public.assignment VALUES ('e8835be3-0f16-4340-bc25-38d20a41fda4', '51de7f4a-d9ad-4d0b-897b-0c76402374c1', 'a1118b95-7faf-4b40-90a3-63d65ad9bd1e', NULL, NULL, NULL, 1, NULL, NULL, false, 'den_han', '[]', '[]', NULL, NULL, NULL, NULL, NULL, '2026-12-02 05:51:42.474', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-11-26', NULL, NULL, 'thuong', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.assignment VALUES ('c47d018f-0a96-4a1d-b1ef-9bd2819bbb80', '851ff054-bc70-48b9-816f-bba224d6d6a1', 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', NULL, NULL, NULL, 1, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', false, 'da_phat_hanh', '[]', '[]', '{}', '{"pass": null, "rows": {}, "flags": [{"code": "KHONG_BM", "level": "canh_bao", "message": "Chỉ tiêu chưa có biểu mẫu tính – kết quả nhập trực tiếp, kiểm kỹ"}], "checks": [], "direct": true, "errors": [], "retest": false, "results": [{"key": "kq", "full": "28,9", "step": 0, "unit": "MPa", "label": "Kết quả", "published": "28,9"}], "complete": true, "rejected": [], "rowLabels": []}', '569484f2-6012-4bc0-8ddc-4d930b44f4bd', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:44.154', '2026-12-02 05:51:43.332', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:44.2', NULL, NULL, NULL, NULL, 0, '2026-11-27', NULL, NULL, 'thuong', NULL, NULL, NULL, 'thuong', NULL, 'fff84606-f80a-446e-8542-b00f6b2ff015');


--
-- Data for Name: attachment; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: audit_log; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.audit_log VALUES ('3f43e4d2-8e1e-49bb-b320-4d04bfb17710', '2026-11-26 12:35:38.223', 'gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', 'Demo Kế toán', 'dang_nhap', 'tai_khoan', 'gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('0f1f65ba-b335-49e9-a06d-a94ec5926b8f', '2026-11-26 12:37:15.074', 'gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', 'Demo Kế toán', 'doi_don_gia', 'chi_tieu', '4c64ba65-54ab-46f9-acb8-89a749e057db', NULL, '{"price": 165000, "effectiveFrom": "2027-01-01"}', 'Bang gia 2027 (thu nghiem)', NULL);
INSERT INTO public.audit_log VALUES ('fe367b51-8b2b-4625-a61d-64660f9b26eb', '2026-11-26 12:37:32.913', 'gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', 'Demo Kế toán', 'dang_xuat', 'tai_khoan', 'gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('06fa2b28-cd4a-426b-9707-96cc7c4e66bd', '2026-11-26 12:37:37.029', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', 'Demo QL kỹ thuật', 'dang_nhap', 'tai_khoan', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('98eb3092-6e2c-45cb-b2c8-6e5b3e249c6e', '2026-11-26 12:37:48.839', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', 'Demo QL kỹ thuật', 'tao_thiet_bi', 'thiet_bi', '1805a460-436f-47c3-83c2-fd0bca6fa873', NULL, '{"code": "MN01", "name": "Máy nén 2000 kN", "note": null, "maker": null, "roomId": "04c35d88-f245-4959-933c-21d6abb2b20a", "serial": "TYA-2000-0417", "status": "dang_dung", "needsEnvLog": false, "measuringRange": null, "calibrationMonths": 12}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('c6ca7fba-7deb-4693-a802-6d872d7b1ff8', '2026-11-26 12:38:03.124', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', 'Demo QL kỹ thuật', 'ghi_hieu_chuan', 'thiet_bi', '1805a460-436f-47c3-83c2-fd0bca6fa873', NULL, '{"kind": "hieu_chuan", "note": null, "dueOn": "2026-12-10", "result": "dat", "provider": "Trung tâm Kỹ thuật TCĐLCL 1", "createdBy": "0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G", "equipmentId": "1805a460-436f-47c3-83c2-fd0bca6fa873", "performedOn": "2025-12-10", "certificateNo": "V01.2025.1234"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('5b0fdbba-1548-4a21-96e9-5851f672439a', '2026-11-26 12:38:20.269', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', 'Demo QL kỹ thuật', 'dang_xuat', 'tai_khoan', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('f92439d2-5139-4650-aa0a-26e709b86e68', '2026-11-26 12:38:24.409', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'dang_nhap', 'tai_khoan', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('10f9c005-2ac7-42cb-abb8-34f8c485156b', '2026-11-26 12:38:36.244', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_khach_hang', 'khach_hang', '46d59d04-a7d4-4753-9ad0-111298e5c16f', NULL, '{"code": "CNMT", "name": "Công ty CP Chứng nhận Chất lượng Miền Trung (ví dụ)", "note": null, "phone": null, "active": true, "address": "", "taxCode": null, "resultEmail": "ketqua@cnmt.example", "decisionRule": "gia_tri_cong_bo", "defaultPurpose": null, "printConclusion": false, "defaultPrintNote": "(Được đối chiếu ráp mã sau khi có kết quả thử nghiệm)", "sampleRetentionDays": 30}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('a7f0589a-e70d-455c-a03d-ce62215464bd', '2026-11-26 13:02:06.259', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', 'Demo QL kỹ thuật', 'dang_nhap', 'tai_khoan', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('3e40962a-0dcb-4bab-8e31-6df6ec716f3e', '2026-11-26 13:02:23.787', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', 'Demo QL kỹ thuật', 'trinh_cau_hinh', 'cau_hinh', '69ab87f7-5968-4332-8e64-3ae0b6ec50f4', NULL, '{"at": "2026-11-26T13:02:23.780Z", "total": 4, "passed": 4}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('b6dff21a-ea68-4142-92f6-0600331a44ff', '2026-11-26 13:04:09.284', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', 'Demo QL kỹ thuật', 'sua_cau_hinh', 'cau_hinh', '89f04142-2847-4046-a181-faef41ebae14', '{"code": "YC-GACH-DAT-SET", "name": "Gạch đất sét nung – mức yêu cầu", "rules": [{"by": "mac", "op": ">=", "key": "nen_tb", "label": "Cường độ nén trung bình", "print": "≥ {v} MPa", "table": {"5": 5, "10": 10, "15": 15, "20": 20, "7.5": 7.5, "12.5": 12.5}, "result": "R_tb"}, {"by": "mac", "op": ">=", "key": "nen_min", "label": "Cường độ nén nhỏ nhất một viên", "print": "≥ {v} MPa", "table": {"5": 3.5, "10": 7.5, "15": 12.5, "20": 15, "7.5": 5, "12.5": 10}, "result": "R_min"}, {"op": "<=", "key": "hut_nuoc", "label": "Độ hút nước", "print": "≤ {v} %", "value": 16, "result": "X_tb"}], "version": 1, "document": "TCVN 1450/1451 hiện hành, QCVN 16:2023/BXD – cần QLKT đối chiếu bản gốc", "verification": ["V05"]}', '{"code": "YC-GACH-DAT-SET", "name": "Gạch đất sét nung – mức yêu cầu", "rules": [{"by": "mac", "op": ">=", "key": "nen_tb", "label": "Cường độ nén trung bình", "print": "≥ {v} MPa", "table": {"5": 5, "10": 10, "15": 15, "20": 20, "7.5": 7.5, "12.5": 12.5}, "result": "R_tb"}, {"by": "mac", "op": ">=", "key": "nen_min", "label": "Cường độ nén nhỏ nhất một viên", "print": "≥ {v} MPa", "table": {"5": 3.5, "10": 7.5, "15": 12.5, "20": 15, "7.5": 5, "12.5": 10}, "result": "R_min"}, {"op": "<=", "key": "hut_nuoc", "label": "Độ hút nước", "print": "≤ {v} %", "value": 10, "result": "X_tb"}], "version": 1, "document": "TCVN 1450/1451 hiện hành, QCVN 16:2023/BXD – cần QLKT đối chiếu bản gốc", "verification": ["V05"]}', 'Thử kiểm tra: ngưỡng 10 %', NULL);
INSERT INTO public.audit_log VALUES ('144eccca-34e1-4783-adeb-907248460779', '2026-11-26 15:14:24.468', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'tao_phieu_yc', 'phieu_yc', 'e7cd285b-2d29-45ea-aa9b-709348a2ee18', NULL, '{"note": null, "certNo": null, "channel": "email", "groupNo": 18, "purpose": null, "contactId": null, "createdBy": "W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu", "printNote": "(Được đối chiếu ráp mã sau khi có kết quả thử nghiệm)", "customerId": "46d59d04-a7d4-4753-9ad0-111298e5c16f", "receivedOn": "2026-11-26", "customerRef": null, "decisionRule": "gia_tri_cong_bo", "deliveryRecord": null, "printConclusion": false}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('34d42196-8beb-4097-b281-a0c81efd95e4', '2026-11-26 13:04:29.272', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', 'Demo QL kỹ thuật', 'sua_cau_hinh', 'cau_hinh', '89f04142-2847-4046-a181-faef41ebae14', '{"code": "YC-GACH-DAT-SET", "name": "Gạch đất sét nung – mức yêu cầu", "rules": [{"by": "mac", "op": ">=", "key": "nen_tb", "label": "Cường độ nén trung bình", "print": "≥ {v} MPa", "table": {"5": 5, "10": 10, "15": 15, "20": 20, "7.5": 7.5, "12.5": 12.5}, "result": "R_tb"}, {"by": "mac", "op": ">=", "key": "nen_min", "label": "Cường độ nén nhỏ nhất một viên", "print": "≥ {v} MPa", "table": {"5": 3.5, "10": 7.5, "15": 12.5, "20": 15, "7.5": 5, "12.5": 10}, "result": "R_min"}, {"op": "<=", "key": "hut_nuoc", "label": "Độ hút nước", "print": "≤ {v} %", "value": 10, "result": "X_tb"}], "version": 1, "document": "TCVN 1450/1451 hiện hành, QCVN 16:2023/BXD – cần QLKT đối chiếu bản gốc", "verification": ["V05"]}', '{"code": "YC-GACH-DAT-SET", "name": "Gạch đất sét nung – mức yêu cầu", "rules": [{"by": "mac", "op": ">=", "key": "nen_tb", "label": "Cường độ nén trung bình", "print": "≥ {v} MPa", "table": {"5": 5, "10": 10, "15": 15, "20": 20, "7.5": 7.5, "12.5": 12.5}, "result": "R_tb"}, {"by": "mac", "op": ">=", "key": "nen_min", "label": "Cường độ nén nhỏ nhất một viên", "print": "≥ {v} MPa", "table": {"5": 3.5, "10": 7.5, "15": 12.5, "20": 15, "7.5": 5, "12.5": 10}, "result": "R_min"}, {"op": "<=", "key": "hut_nuoc", "label": "Độ hút nước", "print": "≤ {v} %", "value": 16, "result": "X_tb"}], "version": 1, "document": "TCVN 1450/1451 hiện hành, QCVN 16:2023/BXD – cần QLKT đối chiếu bản gốc", "verification": ["V05"]}', 'Trả về 16 % theo QCVN 16:2023', NULL);
INSERT INTO public.audit_log VALUES ('1fca8443-6281-4bd6-9300-b27a51e53c4d', '2026-11-26 13:04:36.529', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', 'Demo QL kỹ thuật', 'trinh_cau_hinh', 'cau_hinh', '89f04142-2847-4046-a181-faef41ebae14', NULL, '{"at": "2026-11-26T13:04:36.528Z", "total": 6, "passed": 6}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('4adbf72c-aacf-42dc-b58e-d5d3361c7eef', '2026-11-26 13:42:11.104', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', 'Demo QL kỹ thuật', 'dang_xuat', 'tai_khoan', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('08121f02-86cd-40e1-ab1a-1646ac467ff2', '2026-11-26 13:42:19.838', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'dang_nhap', 'tai_khoan', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('dd92b341-6882-4526-955e-8bcc588f575b', '2026-11-26 13:42:33.094', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'bat_2_lop_bat_dau', 'tai_khoan', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('68442b94-7a8a-4677-b786-d10eaf08452d', '2026-11-26 13:42:50.914', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'xac_thuc_2_lop', 'tai_khoan', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('fb26ffec-106f-467f-9cf2-554c8b6f68f5', '2026-11-26 13:43:08.608', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'duyet_cau_hinh', 'cau_hinh', '69ab87f7-5968-4332-8e64-3ae0b6ec50f4', '{"status": "cho_duyet"}', '{"status": "phat_hanh", "thayThe": []}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('70260961-5d28-4a6a-8f39-a73dba1ebfe0', '2026-11-26 14:22:31.354', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'dang_nhap', 'tai_khoan', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('4309b44e-8040-4826-b84e-0feb996f81a0', '2026-11-26 14:22:41.072', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'bat_2_lop_bat_dau', 'tai_khoan', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('552303da-4d9b-4231-8ea1-1a596108f572', '2026-11-26 14:22:48.806', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'xac_thuc_2_lop', 'tai_khoan', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('31e83a40-f141-4e48-8ee5-27dea9bbdc90', '2026-11-26 14:23:13.97', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'tao_phieu_yc', 'phieu_yc', 'f4391a1d-f0cc-41e7-9371-e494580cb4de', NULL, '{"note": null, "certNo": null, "channel": "email", "groupNo": 7, "purpose": null, "contactId": null, "createdBy": "W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu", "printNote": "(Được đối chiếu ráp mã sau khi có kết quả thử nghiệm)", "customerId": "46d59d04-a7d4-4753-9ad0-111298e5c16f", "receivedOn": "2026-11-26", "customerRef": null, "decisionRule": "gia_tri_cong_bo", "deliveryRecord": null, "printConclusion": false}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('feddf2fa-43e1-49a4-9b82-55b9a0aee564', '2026-11-26 14:23:22.216', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'them_mau', 'phieu_yc', 'f4391a1d-f0cc-41e7-9371-e494580cb4de', NULL, '{"soMau": 3}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('3358512d-886a-465d-94e7-cbec4d19ab64', '2026-11-26 14:23:28.505', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'sua_chi_tieu_phieu', 'phieu_yc', 'f4391a1d-f0cc-41e7-9371-e494580cb4de', NULL, '{"bo": 0, "them": ["CT-07-01", "CT-07-02", "CT-07-03", "CT-07-04"]}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('3dc3a46c-e000-4c30-b05a-8280a5ffef2b', '2026-11-26 14:23:39.129', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'xac_nhan_tiep_nhan', 'phieu_yc', 'f4391a1d-f0cc-41e7-9371-e494580cb4de', NULL, '{"no": "00001.26/VLXD.ASIA-CNMT", "due": "2026-12-04"}', 'Nhận thiếu mẫu – khách đồng ý', NULL);
INSERT INTO public.audit_log VALUES ('6771a0c2-02f4-495a-a6b4-8e7606e9b931', '2026-11-26 14:24:32.283', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'ghi_moi_truong', 'phong', '04c35d88-f245-4959-933c-21d6abb2b20a', NULL, '{"h": 66, "t": 27.4}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('9bc6f902-3cbe-498f-a457-4b2680fb4fa5', '2026-11-26 14:24:34.666', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'bat_dau_cong_doan', 'chi_dinh_thu', '6cb985a8-efdb-4583-8063-c4e13681bc2a', NULL, '{"ids": ["6cb985a8-efdb-4583-8063-c4e13681bc2a", "07bd57da-1659-40f9-a024-b17d8f834c8d", "9c788907-60ee-4905-8d84-be4527607199"], "soMau": 3}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('03a96b92-5dfb-44b7-b08e-7c1cb4307e64', '2026-11-26 14:24:46.88', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'xong_cong_doan', 'chi_dinh_thu', '6cb985a8-efdb-4583-8063-c4e13681bc2a', NULL, '{"ids": ["6cb985a8-efdb-4583-8063-c4e13681bc2a", "07bd57da-1659-40f9-a024-b17d8f834c8d", "9c788907-60ee-4905-8d84-be4527607199"], "soMau": 3}', 'Thử nghiệm phần mềm – mô phỏng', NULL);
INSERT INTO public.audit_log VALUES ('a4f1f63c-cee3-449b-98a8-db4910882958', '2026-11-26 14:25:05.268', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'mo_phien_thu', 'phien_thu', 'dccc9e38-234a-4dc6-a9ee-8672fa260ffa', NULL, '{"code": "PT26-00001", "soMau": 3, "thietBi": ["MN01"]}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('c3e7c61e-6d07-4c25-928f-6fc2b398a0cf', '2026-11-26 14:25:17.814', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'xong_mau', 'chi_dinh_thu', '6cb985a8-efdb-4583-8063-c4e13681bc2a', NULL, '{"ketQua": ["Cường độ nén trung bình: 8,2", "Cường độ nén nhỏ nhất của một viên: 7,6"], "status": "da_nhap"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('7563c9ff-17a6-4517-a8ef-7d351b94b676', '2026-11-26 14:25:27.818', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'xong_mau', 'chi_dinh_thu', '07bd57da-1659-40f9-a024-b17d8f834c8d', NULL, '{"ketQua": [], "status": "thu_lai"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('3b7868c9-c05f-4596-8be8-27a019d10024', '2026-11-26 14:25:44.519', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'xong_phien_thu', 'phien_thu', 'dccc9e38-234a-4dc6-a9ee-8672fa260ffa', NULL, '{"xong": 2, "chuyenSau": 1}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('1c1b93eb-5d31-42c4-93fa-ed1011313362', '2026-11-26 14:46:20.86', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'xuat_excel', 'tra_cuu', NULL, NULL, '{"loc": {"q": "CNMT"}, "dong": 4}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('c5ee0472-4ec4-45e1-805d-1e7bff2ee7c9', '2026-11-26 15:14:33.41', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'sua_chi_tieu_phieu', 'phieu_yc', 'e7cd285b-2d29-45ea-aa9b-709348a2ee18', NULL, '{"bo": 0, "them": ["CT-18-01", "CT-18-02"]}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('4048a9af-6e1a-495e-ad9b-7d62203a95c2', '2026-11-27 03:37:00.585', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'dang_nhap', 'tai_khoan', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('55340015-a378-4d54-84c9-899a16070c9d', '2026-11-27 03:37:23.701', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'dang_nhap', 'tai_khoan', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('f4f566b6-abf0-4fc9-affd-34ed7d94bef4', '2026-11-27 04:00:50.589', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'mo_phien_thu', 'phien_thu', '53912e81-9e36-459e-895d-892fbf27984e', NULL, '{"code": "PT26-00002", "soMau": 1, "thietBi": ["MN01"]}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('65c43faf-9fdf-4818-9d7c-cc3189f59fa7', '2026-11-27 04:01:05.138', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '5324992c-b136-48e7-af36-741b173d4c7f', NULL, '{"ketQua": ["Cường độ nén trung bình: 8,2", "Cường độ nén nhỏ nhất của một viên: 7,6"], "status": "da_nhap"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('8d0cd780-6bb8-4257-b234-79fb673105f5', '2026-11-27 04:01:18.938', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'sua_so_lieu', 'chi_dinh_thu', '5324992c-b136-48e7-af36-741b173d4c7f', '{"soDo": {"P": [78.96, 83.21, 74.02, 89.88, 74.81], "a1": [105, 106, 103, 103, 105], "a2": [105, 106, 103, 103, 105], "b1": [95, 94, 94, 95, 93], "b2": [95, 94, 94, 95, 93]}}', '{"soDo": {"P": [78.96, 83.21, 74.02, 89.88, 75.5], "a1": [105, 106, 103, 103, 105], "a2": [105, 106, 103, 103, 105], "b1": [95, 94, 94, 95, 93], "b2": [95, 94, 94, 95, 93]}}', 'Chép nhầm lực phá hủy viên 5', NULL);
INSERT INTO public.audit_log VALUES ('5fe872b9-8040-4eae-abba-25bb1194edf9', '2026-11-27 04:01:18.944', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '5324992c-b136-48e7-af36-741b173d4c7f', NULL, '{"ketQua": ["Cường độ nén trung bình: 8,2", "Cường độ nén nhỏ nhất của một viên: 7,6"], "status": "da_nhap"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('b201dd33-3474-4ced-8a9a-c2e01bb567f8', '2026-11-27 04:26:31.15', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'mo_phien_thu', 'phien_thu', 'c6f82382-f84f-475b-9c06-e257b1fd905e', NULL, '{"code": "PT26-00003", "soMau": 1, "thietBi": ["MN01"]}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('12d29f25-d4eb-41df-b8e9-5d8b00c8adf4', '2026-11-27 04:29:21.473', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'bat_dau_cong_doan', 'chi_dinh_thu', 'ec5bad78-8586-401c-b0ce-698cdca26392', NULL, '{"ids": ["ec5bad78-8586-401c-b0ce-698cdca26392", "5df46fac-0dbb-4bb3-a3c4-b4123ce5d143", "abb53f9c-5cd0-4114-8828-dfda2b8f3e28"], "soMau": 3}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('67cb76b2-194c-4236-9780-c25500c2b7e2', '2026-11-27 04:31:10.414', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'mo_phien_thu', 'phien_thu', '1535fb5e-7739-46ce-a974-8fc26684a216', NULL, '{"code": "PT26-00004", "soMau": 3, "thietBi": ["MN01"]}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('b4efb340-1963-4fd2-88d9-b333abdbf8c7', '2026-11-27 04:43:18.17', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'in_bien_ban', 'mau', '975e919f-3dff-4516-a7f6-f9ef0712cd4c', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('b7c9f3bd-f156-4a28-bc78-5ec1551f6604', '2026-11-27 05:20:07.184', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'dang_xuat', 'tai_khoan', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('b0fb6563-01dc-40d9-8e47-a86688e298e7', '2026-11-27 05:22:59.714', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'dang_nhap', 'tai_khoan', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('c6baa099-a2bd-4ba9-b432-40a3c3a9e842', '2026-11-27 05:23:51.792', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'dang_nhap', 'tai_khoan', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('8b60ff3f-c194-4427-be34-c9f4cde8f2d4', '2026-11-27 05:31:58.857', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'tao_phieu_yc', 'phieu_yc', '8a8a9101-e659-4774-a3b1-f2d076654c96', NULL, '{"note": null, "certNo": null, "channel": "truc_tiep", "groupNo": 1, "purpose": null, "contactId": null, "createdBy": "GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x", "printNote": "(Được đối chiếu ráp mã sau khi có kết quả thử nghiệm)", "customerId": "46d59d04-a7d4-4753-9ad0-111298e5c16f", "receivedOn": "2026-11-27", "customerRef": null, "decisionRule": "gia_tri_cong_bo", "deliveryRecord": null, "printConclusion": false}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('33e5f6c0-7d3c-40fe-887f-d6917c9d8c3c', '2026-11-27 05:32:58.235', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'sua_chi_tieu_phieu', 'phieu_yc', '8a8a9101-e659-4774-a3b1-f2d076654c96', NULL, '{"bo": 0, "them": ["CT-01-02", "CT-01-04", "CT-01-06", "CT-01-08"]}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('a1c4b71d-6233-4751-8e96-ee9cea9a98c2', '2026-11-27 05:33:08.185', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'sua_gia_phieu', 'phieu_yc', '8a8a9101-e659-4774-a3b1-f2d076654c96', '{"id": "5d3513eb-755b-4b77-9f7c-98172f18413c", "qty": 1, "requestId": "8a8a9101-e659-4774-a3b1-f2d076654c96", "outsourced": false, "parameterId": "de703758-3546-4944-a39e-10ba2a4a2f27", "priceReason": null, "appliedPrice": 150000, "catalogPrice": 150000}', '{"qty": 1, "priceReason": null, "appliedPrice": 150000}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('07e732ce-af53-44f9-8482-3ad412c87357', '2026-11-27 05:35:30.7', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'dang_xuat', 'tai_khoan', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('ec53c1ac-3fc6-488e-9853-ce23e652a8ba', '2026-11-27 05:35:30.975', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('5aa99907-e5b7-463f-aa1a-b7a75e96f331', '2026-11-27 05:36:00.967', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'dang_xuat', 'tai_khoan', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('0b7aa968-7e37-4166-b264-d498321f1a10', '2026-11-27 05:36:06.991', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('29b2fd58-3c2d-4799-b8b5-64e101808839', '2026-11-27 09:11:38.283', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('355aa230-bba9-4c34-9d93-70aa34823546', '2026-11-27 09:12:26.491', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'kiem_viec', 'chi_dinh_thu', '6536f57f-1df2-4728-9332-c1ffd781e1f5', NULL, '{"k09": false, "cach": "thuong"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('f64197ea-a461-4c2b-b675-0633e19896b1', '2026-11-27 09:12:51.537', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'phat_hanh_tung_phan', 'mau', '19be4fb6-fd24-403f-9225-55a8b96cf40b', NULL, '{"loai": "tung_phan", "phieu": "KQ26-000001", "sha256": "22108afe73d98cf0969c00ee0c34f877f413a443f84694ccc25eebaf36f7afe1"}', 'Khach can gap ket qua kich thuoc', NULL);
INSERT INTO public.audit_log VALUES ('5dba4d4e-71fd-49cb-abcc-c7b795d987de', '2026-11-27 09:13:43.1', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'kiem_viec', 'chi_dinh_thu', 'e2029f56-e4dc-4bca-8c77-2c40d19f4b54', NULL, '{"k09": false, "cach": "thuong"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('f982d2d8-1083-49ec-9f5b-c9489abd1156', '2026-11-27 09:13:55.466', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'duyet_phat_hanh', 'mau', '19be4fb6-fd24-403f-9225-55a8b96cf40b', NULL, '{"phieu": "KQ26-000001-B1", "sha256": "ca9b5d9ca18053638ecefdb684f9f7dfb435248614c30b4529b3a43db2a6b891", "chucDanh": "GIÁM ĐỐC"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('d3c8b09d-fe71-4de7-b7ad-0f7f6eca54ec', '2026-11-27 09:14:17.208', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tai_phieu', 'mau', '19be4fb6-fd24-403f-9225-55a8b96cf40b', NULL, '{"phieu": "KQ26-000001-B1"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('97cd1c55-520f-45dc-a76a-979eba4fca9f', '2026-11-27 09:14:36.275', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'cap_lam_tron', 'nguoi_dung', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, '{"tu": "2026-11-27", "den": null, "nhom": "mọi nhóm"}', 'Chieu chi con mot nguoi o phong', NULL);
INSERT INTO public.audit_log VALUES ('e57253b4-4141-4bf9-a62a-2c40a14d80cb', '2026-11-27 09:15:00.239', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tu_kiem', 'chi_dinh_thu', 'bb163931-3f4a-44e4-a219-f8a5ee4151bc', NULL, '{"oDaTick": ["doi_chieu", "canh_bao", "thong_tin"]}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('d5b4fafb-4b5d-4cbe-9b83-91b0ec55828f', '2026-11-27 09:15:00.625', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tu_phat_hanh', 'mau', '94a68c0f-66bd-44e2-b007-cb924390308b', NULL, '{"loai": "du", "phieu": "KQ26-000002", "sha256": "92b12ef30e57b56f053e508db0562b2fcd3e00d5f44d9c96ea0f5dede8b34e22", "hauKiem": ["Việc nhập trực tiếp (không biểu mẫu tính)"]}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('694daec2-5bcd-4202-8abf-fa4c14437629', '2026-11-27 09:15:44.862', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'thu_tien', 'phieu_yc', '918f685c-5aba-456e-8299-6b72732fd8bd', NULL, '{"note": null, "amount": 150000, "method": "chuyen_khoan", "paidOn": "2026-11-27", "createdBy": "2T16xunsW8WwxsKj3dMO85hiXfNhw39N", "requestId": "918f685c-5aba-456e-8299-6b72732fd8bd"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('a4ddc042-9c85-44dd-b305-e12c12bb770a', '2026-11-27 09:15:50.128', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tra_ket_qua', 'mau', '94a68c0f-66bd-44e2-b007-cb924390308b', NULL, '{"via": "email", "phieu": "KQ26-000002"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('1c87fe58-30e8-41f8-97e9-c074f385bc29', '2026-11-28 00:12:57.603', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('27316068-3aa8-44d8-addb-815994cf6c1f', '2026-11-28 03:10:48.711', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tiep_tuc', 'chi_dinh_thu', 'c5fc0654-0520-41d0-af17-c12d8f03bb89', NULL, '{"thietBi": "MN01", "soNgayDung": 0}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('dd18b22f-7859-42eb-9e17-8bf9d84d19ff', '2026-11-28 00:13:32.931', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tao_phieu_yc', 'phieu_yc', '1f5514ea-d313-4558-9e68-84736712eab5', NULL, '{"note": null, "certNo": null, "channel": "email", "groupNo": 7, "purpose": null, "contactId": null, "createdBy": "2T16xunsW8WwxsKj3dMO85hiXfNhw39N", "printNote": "(Được đối chiếu ráp mã sau khi có kết quả thử nghiệm)", "customerId": "46d59d04-a7d4-4753-9ad0-111298e5c16f", "receivedOn": "2026-11-28", "customerRef": null, "decisionRule": "gia_tri_cong_bo", "deliveryRecord": null, "printConclusion": false}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('4f9064c9-21f8-422b-b074-e993d7a5925b', '2026-11-28 00:14:13.071', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'them_mau', 'phieu_yc', '1f5514ea-d313-4558-9e68-84736712eab5', NULL, '{"soMau": 2}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('a0f7c166-6a3c-4a04-ab33-b7e6a683591c', '2026-11-28 00:14:35.155', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'sua_chi_tieu_phieu', 'phieu_yc', '1f5514ea-d313-4558-9e68-84736712eab5', NULL, '{"bo": 0, "them": ["CT-07-01", "CT-07-02", "CT-07-03", "CT-07-04"]}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('e7608ab4-28e4-40f4-bbca-1793f5baaae9', '2026-11-28 00:15:20.775', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xac_nhan_tiep_nhan', 'phieu_yc', '1f5514ea-d313-4558-9e68-84736712eab5', NULL, '{"no": "00004.26/VLXD.ASIA-CNMT", "due": "2026-12-07", "warnings": [{"code": "N07", "text": "Xác định cường độ bền nén: căn cứ kỹ thuật chưa xác minh 🔴 – chưa phát hành phiếu được; hẹn khách sau khi QLKT xác minh"}, {"code": "N07", "text": "Xác định cường độ bền uốn: biểu mẫu tính chưa được Giám đốc duyệt – chưa phát hành phiếu được; hẹn khách sau khi QLKT xác minh"}, {"code": "N07", "text": "Xác định độ hút nước: biểu mẫu tính chưa được Giám đốc duyệt – chưa phát hành phiếu được; hẹn khách sau khi QLKT xác minh"}, {"code": "N08", "text": "Không có thử nghiệm viên nào có chứng chỉ còn hạn cho lĩnh vực “Gạch xây”"}]}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('fb5d8afe-6074-4209-a7fb-5355690392d3', '2026-11-28 00:16:22.874', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'bat_dau_cong_doan', 'chi_dinh_thu', '4dfa904e-0303-42e9-bfc7-0092493b0ee7', NULL, '{"ids": ["4dfa904e-0303-42e9-bfc7-0092493b0ee7"], "soMau": 1}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('d02bbdd9-d3b9-4200-8c2c-1b9a721a3dba', '2026-11-28 00:17:05.423', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xong_cong_doan', 'chi_dinh_thu', '4dfa904e-0303-42e9-bfc7-0092493b0ee7', NULL, '{"ids": ["4dfa904e-0303-42e9-bfc7-0092493b0ee7"], "soMau": 1}', 'Chay thu tren may dev', NULL);
INSERT INTO public.audit_log VALUES ('87f9d059-1e37-469c-90bb-f7ef75a0b560', '2026-11-28 00:18:18.792', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'mo_phien_thu', 'phien_thu', '98a997fc-a241-4122-a68b-f15a41b0784f', NULL, '{"code": "PT26-00005", "soViec": 1}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('3cbf3c88-a61f-4d0c-a6e9-42d8b6a680df', '2026-11-28 00:18:33.651', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'bo_khoi_me', 'chi_dinh_thu', '4dfa904e-0303-42e9-bfc7-0092493b0ee7', NULL, '{"me": "PT26-00005", "meDong": true}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('2b681a69-fd03-4a28-852d-179f99fc6434', '2026-11-28 00:18:49.887', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'mo_phien_thu', 'phien_thu', 'bb143f41-72a4-453f-9d5c-9bd8c39d4bf4', NULL, '{"code": "PT26-00006", "soViec": 1, "tuDien": true}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('044257af-a2d9-42fa-b24e-61832e213931', '2026-11-28 00:19:10.068', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xong_mau', 'chi_dinh_thu', '4dfa904e-0303-42e9-bfc7-0092493b0ee7', NULL, '{"ketQua": ["Cường độ nén trung bình: 8,2", "Cường độ nén nhỏ nhất của một viên: 7,6"], "status": "da_nhap"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('41863ede-eff1-4f3e-9061-64da86b370fb', '2026-11-28 00:19:10.069', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xong_phien_thu', 'phien_thu', 'bb143f41-72a4-453f-9d5c-9bd8c39d4bf4', NULL, '{"tuDong": true}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('dcfa3981-1f9a-41e2-9c8d-fea730291cf6', '2026-11-28 00:19:54.309', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'them_nguoi_lien_he', 'khach_hang', '46d59d04-a7d4-4753-9ad0-111298e5c16f', NULL, '{"name": "Anh Tùng (thử)", "email": null, "phone": "0988 111 222", "position": null, "contactId": "175253d3-8ccb-43a3-b619-3fe81b891a2b", "isDefault": true, "customerId": "46d59d04-a7d4-4753-9ad0-111298e5c16f"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('cc390344-8539-4381-b9bd-25a1e5f7a55c', '2026-11-28 00:20:16.732', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_xuat', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('e8353aaf-4cd6-4315-b9cf-ebabbbee3c16', '2026-11-28 00:20:25.849', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'dang_nhap', 'tai_khoan', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('eed1a289-0566-4765-877c-8923603c2eaf', '2026-11-28 03:09:08.665', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'bat_dau_cong_doan', 'chi_dinh_thu', '6ef07f9f-37bc-4d11-8974-818e76cdb6a7', NULL, '{"tu": "bang_cong_viec", "congDoan": "Sấy 105–110 °C đến khối lượng không đổi (2 lần cân cách ≥ 3 h, chênh ≤ 0,2 %)"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('38219f2e-d192-46d7-9e8b-009c83444849', '2026-11-28 03:09:33.323', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'dang_xuat', 'tai_khoan', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('1e4642d4-8889-41dd-ae26-7b7af9318b17', '2026-11-28 03:09:41.705', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('32643427-e6ca-412b-80ce-014c99e336e8', '2026-11-28 03:10:01.443', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tao_dot_nhan', 'dot_nhan', 'e55f82a2-a478-43c0-827d-6d9dc3121132', NULL, '{"ma": "DN26-0001", "nhom": [2, 3, 7], "soPhieu": 3, "congTrinh": "Nhà ở xã hội Kiến Hưng (thử)"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('2a33f456-8b41-4a11-bb8c-f3bfb58b4008', '2026-11-28 03:10:01.445', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tao_phieu_yc', 'phieu_yc', '673da5f4-3936-4897-ab71-6a97b38d1bb8', NULL, '{"dotNhan": "DN26-0001"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('c2db5a40-ed99-48ca-a05c-cc6f26648774', '2026-12-02 05:53:23.161', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'dang_nhap', 'tai_khoan', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('21f36035-5d80-4361-8031-7437d32ea59a', '2026-11-28 03:10:01.448', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tao_phieu_yc', 'phieu_yc', '7f27bbff-d61f-47f4-8cc2-5c03e64c6fe7', NULL, '{"dotNhan": "DN26-0001"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('49b215f5-481b-426b-b100-82399b072b5a', '2026-11-28 03:10:01.452', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tao_phieu_yc', 'phieu_yc', '47f9e0bd-d172-465e-98bf-b9c9e226ae56', NULL, '{"dotNhan": "DN26-0001"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('62bff18f-11c3-4a04-b0dc-e80b2e4d24b7', '2026-11-28 03:10:39.362', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'bao_hong_thiet_bi', 'thiet_bi', '1805a460-436f-47c3-83c2-fd0bca6fa873', '{"trangThai": "dang_dung"}', '{"trangThai": "hong", "soViecTamDung": 2}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('63ead6bd-8c2b-45bf-b1fe-802f2f9e4efa', '2026-11-28 03:10:39.365', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tam_dung', 'chi_dinh_thu', 'c5fc0654-0520-41d0-af17-c12d8f03bb89', NULL, '{"lyDo": "Thiết bị hỏng / hết hạn hiệu chuẩn", "thietBi": "MN01"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('c1eaf6d5-6614-4e88-bd9f-d11b831e6177', '2026-11-28 03:10:39.368', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tam_dung', 'chi_dinh_thu', '9c788907-60ee-4905-8d84-be4527607199', NULL, '{"lyDo": "Thiết bị hỏng / hết hạn hiệu chuẩn", "thietBi": "MN01"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('3648d7b8-0339-4e04-9ff1-33cdee0bed7f', '2026-11-28 03:10:48.708', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dung_lai_thiet_bi', 'thiet_bi', '1805a460-436f-47c3-83c2-fd0bca6fa873', '{"trangThai": "hong"}', '{"trangThai": "dang_dung", "soViecTiepTuc": 2}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('adddf53c-cb18-41ab-8981-05a11341aca5', '2026-12-02 04:38:26.304', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('ffd36f9b-8561-4f3d-b1ac-145037607514', '2026-11-28 03:10:48.722', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tiep_tuc', 'chi_dinh_thu', '9c788907-60ee-4905-8d84-be4527607199', NULL, '{"thietBi": "MN01", "soNgayDung": 0}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('cd62b0b0-97c7-46ad-b6c5-e5d39701c7cc', '2026-11-28 03:12:16.665', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xuat_nhat_ky', 'nhat_ky', NULL, NULL, '{"q": null, "tu": null, "den": null, "dong": 4, "doiTuong": "thiet_bi"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('e4192c7a-d8c1-45bb-8a5a-af103e5d92f2', '2026-11-28 03:13:49.621', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'bao_hong_thiet_bi', 'thiet_bi', '1805a460-436f-47c3-83c2-fd0bca6fa873', '{"trangThai": "dang_dung"}', '{"trangThai": "hong", "soViecTamDung": 2}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('061198d8-5a9f-4283-b2db-8f928bd1115b', '2026-11-28 03:13:49.625', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tam_dung', 'chi_dinh_thu', 'c5fc0654-0520-41d0-af17-c12d8f03bb89', NULL, '{"lyDo": "Thiết bị hỏng / hết hạn hiệu chuẩn", "thietBi": "MN01"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('8c196497-27bd-499d-ba1e-97b13baa93f9', '2026-11-28 03:13:49.628', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tam_dung', 'chi_dinh_thu', '9c788907-60ee-4905-8d84-be4527607199', NULL, '{"lyDo": "Thiết bị hỏng / hết hạn hiệu chuẩn", "thietBi": "MN01"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('6b6db798-383e-446a-a88f-d19df4d9a9c0', '2026-11-28 03:13:52.65', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dung_lai_thiet_bi', 'thiet_bi', '1805a460-436f-47c3-83c2-fd0bca6fa873', '{"trangThai": "hong"}', '{"trangThai": "dang_dung", "soViecTiepTuc": 2}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('98c9f49b-c54b-4042-8095-2a5ce68ee72c', '2026-11-28 03:13:52.652', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tiep_tuc', 'chi_dinh_thu', 'c5fc0654-0520-41d0-af17-c12d8f03bb89', NULL, '{"thietBi": "MN01", "soNgayDung": 0}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('26dcc299-5290-4076-a2d6-ffc5db26b505', '2026-11-28 03:13:52.653', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tiep_tuc', 'chi_dinh_thu', '9c788907-60ee-4905-8d84-be4527607199', NULL, '{"thietBi": "MN01", "soNgayDung": 0}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('59f763ba-de1e-433a-8055-7d4067ca7f73', '2026-11-28 05:47:35.167', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('0c3dc168-86bb-43bb-b6af-9b32579e08ae', '2026-11-28 05:51:05.013', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tu_kiem', 'chi_dinh_thu', '4dfa904e-0303-42e9-bfc7-0092493b0ee7', NULL, '{"oDaTick": ["doi_chieu", "canh_bao", "thong_tin"]}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('01f826b9-3234-4047-a3c9-fedc0b127fb7', '2026-11-28 05:51:23.951', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'in_bien_ban', 'mau', 'da1a266e-4e18-4ebb-a189-82c38efddde6', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('ac0f26fb-e6c4-4da0-b3e2-9471db32de70', '2026-11-28 10:16:03.033', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tao_phieu_yc', 'phieu_yc', '0295f32b-f2b6-4d7b-badc-c284a7165742', NULL, '{"note": null, "certNo": null, "channel": "email", "groupNo": 7, "purpose": null, "contactId": "175253d3-8ccb-43a3-b619-3fe81b891a2b", "createdBy": "2T16xunsW8WwxsKj3dMO85hiXfNhw39N", "printNote": "(Được đối chiếu ráp mã sau khi có kết quả thử nghiệm)", "customerId": "46d59d04-a7d4-4753-9ad0-111298e5c16f", "receivedOn": "2026-11-28", "customerRef": null, "decisionRule": "gia_tri_cong_bo", "deliveryRecord": null, "printConclusion": false}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('8cd423f2-4557-4f00-8fa2-046f08b43c50', '2026-11-28 10:16:21.918', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'them_mau', 'phieu_yc', '0295f32b-f2b6-4d7b-badc-c284a7165742', NULL, '{"soMau": 2}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('4f8c8fdc-8c22-4eb8-b4a0-9bcad76ea009', '2026-11-28 10:16:38.249', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'sua_chi_tieu_phieu', 'phieu_yc', '0295f32b-f2b6-4d7b-badc-c284a7165742', NULL, '{"bo": 0, "them": ["CT-07-01", "CT-07-02", "CT-07-03", "CT-07-04"]}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('850d613f-d79a-4f42-9fc3-92108255600c', '2026-11-28 10:16:57.257', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xac_nhan_tiep_nhan', 'phieu_yc', '0295f32b-f2b6-4d7b-badc-c284a7165742', NULL, '{"no": "00005.26/VLXD.ASIA-CNMT", "due": "2026-12-07", "warnings": [{"code": "N07", "text": "Xác định cường độ bền nén: căn cứ kỹ thuật chưa xác minh 🔴 – chưa phát hành phiếu được; hẹn khách sau khi QLKT xác minh"}, {"code": "N07", "text": "Xác định cường độ bền uốn: biểu mẫu tính chưa được Giám đốc duyệt – chưa phát hành phiếu được; hẹn khách sau khi QLKT xác minh"}, {"code": "N07", "text": "Xác định độ hút nước: biểu mẫu tính chưa được Giám đốc duyệt – chưa phát hành phiếu được; hẹn khách sau khi QLKT xác minh"}, {"code": "N08", "text": "Không có thử nghiệm viên nào có chứng chỉ còn hạn cho lĩnh vực “Gạch xây”"}]}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('e08f411c-f844-4241-993a-2b82d5c3ed87', '2026-11-28 10:17:56.032', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'mo_phien_thu', 'phien_thu', 'cdb60a13-cf2f-48b6-99d2-a85b82ce1ef8', NULL, '{"code": "PT26-00007", "soViec": 4}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('c161b579-0f4d-47b8-8840-d5b53624ccff', '2026-11-28 10:18:11.682', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xong_mau', 'chi_dinh_thu', '596d0db2-e018-4aaa-bfc4-2fcda4f19b85', NULL, '{"ketQua": ["Kết quả: Đạt"], "status": "da_nhap"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('714ec004-5f02-43a2-a156-531cb4162737', '2026-11-28 10:18:11.758', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xong_mau', 'chi_dinh_thu', '5a427c45-0791-4f51-89fe-fa31d7e2d556', NULL, '{"ketQua": ["Kết quả: Đạt"], "status": "da_nhap"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('cf14e373-cec7-44bb-8b59-7d10aab81e13', '2026-11-28 10:18:11.855', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xong_mau', 'chi_dinh_thu', '90fb8758-0dc5-4721-885c-d5237a1ec3ab', NULL, '{"ketQua": ["Kết quả: Đạt"], "status": "da_nhap"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('1fe68f52-4371-45c6-8993-7d14d49738ac', '2026-11-28 10:18:19.732', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xong_mau', 'chi_dinh_thu', 'cfeccc78-b431-402b-bfc2-af52488f27a8', NULL, '{"ketQua": ["Kết quả: Đạt"], "status": "da_nhap"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('a4d6a113-b19e-47a4-b9fa-138f1f19b902', '2026-11-28 10:18:19.734', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xong_phien_thu', 'phien_thu', 'cdb60a13-cf2f-48b6-99d2-a85b82ce1ef8', NULL, '{"tuDong": true}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('02649360-1dc3-4456-90d1-29e4bb88c4c7', '2026-11-28 10:19:57.735', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xuat_nhat_ky', 'nhat_ky', NULL, NULL, '{"q": null, "tu": null, "den": null, "dong": 115, "doiTuong": null}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('614e3f15-22d0-402a-b240-4cfecffe68e7', '2026-11-28 10:20:16.86', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'bao_hong_thiet_bi', 'thiet_bi', '1805a460-436f-47c3-83c2-fd0bca6fa873', '{"trangThai": "dang_dung"}', '{"trangThai": "hong", "soViecTamDung": 4}', 'Bơm dầu rò (thử nghiệm thu)', NULL);
INSERT INTO public.audit_log VALUES ('f21b70a0-90ce-4805-8cd9-8e9447ece2ee', '2026-11-28 10:20:16.862', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tam_dung', 'chi_dinh_thu', 'c5fc0654-0520-41d0-af17-c12d8f03bb89', NULL, '{"lyDo": "Thiết bị hỏng / hết hạn hiệu chuẩn", "thietBi": "MN01"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('13e1b8b2-84f3-4b30-a123-f4d55656261b', '2026-11-28 10:20:16.863', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tam_dung', 'chi_dinh_thu', '8100c89f-cdce-4a7c-9ec1-c972704bdd56', NULL, '{"lyDo": "Thiết bị hỏng / hết hạn hiệu chuẩn", "thietBi": "MN01"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('8d015168-3e1b-4bbd-a6a0-9bcd4c0dd878', '2026-11-28 10:20:16.865', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tam_dung', 'chi_dinh_thu', '9c788907-60ee-4905-8d84-be4527607199', NULL, '{"lyDo": "Thiết bị hỏng / hết hạn hiệu chuẩn", "thietBi": "MN01"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('ec9d1665-4a04-4808-a7c8-885c0d40a912', '2026-11-28 10:20:16.866', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tam_dung', 'chi_dinh_thu', '21bfb71b-1924-42b9-b031-0949ac41944d', NULL, '{"lyDo": "Thiết bị hỏng / hết hạn hiệu chuẩn", "thietBi": "MN01"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('81d693ba-0bb5-4369-8066-1c8947cd0bed', '2026-11-28 10:20:23.299', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dung_lai_thiet_bi', 'thiet_bi', '1805a460-436f-47c3-83c2-fd0bca6fa873', '{"trangThai": "hong"}', '{"trangThai": "dang_dung", "soViecTiepTuc": 4}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('98331d89-cb84-4a06-ad62-36da3f3fb161', '2026-11-28 10:20:23.301', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tiep_tuc', 'chi_dinh_thu', 'c5fc0654-0520-41d0-af17-c12d8f03bb89', NULL, '{"thietBi": "MN01", "soNgayDung": 0}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('f04ed58f-6c9a-401b-9a41-00403623e64a', '2026-11-28 10:20:23.302', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tiep_tuc', 'chi_dinh_thu', '8100c89f-cdce-4a7c-9ec1-c972704bdd56', NULL, '{"thietBi": "MN01", "soNgayDung": 0}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('156a662a-f446-4a45-932e-b1e9e23781bd', '2026-11-28 10:20:23.304', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tiep_tuc', 'chi_dinh_thu', '9c788907-60ee-4905-8d84-be4527607199', NULL, '{"thietBi": "MN01", "soNgayDung": 0}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('85770729-c31a-4301-b5bd-241031469f39', '2026-11-28 10:20:23.305', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tiep_tuc', 'chi_dinh_thu', '21bfb71b-1924-42b9-b031-0949ac41944d', NULL, '{"thietBi": "MN01", "soNgayDung": 0}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('c3fdc1a5-416c-4ee5-9a3a-f86ebb2aec80', '2026-11-28 10:20:31.731', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_xuat', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('9db57ec4-d33d-490e-8ff7-11c08090ce62', '2026-11-28 10:20:39.285', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'dang_nhap', 'tai_khoan', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('7bff17bb-c10c-490b-80ee-bace32694c25', '2026-11-28 10:21:35.243', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '4c8cb06b-38e4-4587-8a9d-c858ecc0c883', NULL, '{"ketQua": ["Kết quả: Đạt"], "status": "da_nhap"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('92369c2a-1576-4c33-ba0c-46dc8da3a5f8', '2026-11-28 10:21:35.335', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'f645bcd9-2a02-4ae3-913f-d7daeddfab46', NULL, '{"ketQua": ["Kết quả: Đạt"], "status": "da_nhap"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('081a5532-8fb3-4422-9e92-675964bf800e', '2026-11-28 10:21:35.446', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '4cbb661f-0a0b-473f-80c3-9f50c6ad8feb', NULL, '{"ketQua": ["Kết quả: Đạt"], "status": "da_nhap"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('e20f3afc-8ecc-4f59-9e84-e5cc82d19f91', '2026-11-28 10:21:35.448', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_phien_thu', 'phien_thu', '1535fb5e-7739-46ce-a974-8fc26684a216', NULL, '{"tuDong": true}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('e11c8e3f-1b51-4758-ac2a-9c2466a98b64', '2026-11-28 10:26:26.816', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'dang_xuat', 'tai_khoan', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('f755473b-c1f5-49d0-bb4c-a59fc01de817', '2026-11-28 10:26:34.123', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('8169e4cc-ba19-4dbf-9da7-16f15d98f463', '2026-11-28 10:29:52.486', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tu_kiem', 'chi_dinh_thu', '5a427c45-0791-4f51-89fe-fa31d7e2d556', NULL, '{"oDaTick": ["doi_chieu", "canh_bao", "thong_tin"]}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('ca7db874-862b-474d-a88c-a512e3535f2d', '2026-11-28 10:29:53.105', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tu_phat_hanh', 'mau', 'beee68ba-2b06-4c69-afc4-04cccd7ae1c1', NULL, '{"loai": "tung_phan", "phieu": "KQ26-000003", "sha256": "eb09580586c73359df45a5068938683f2e6a7b671a2127218bf9a5725f66e138", "hauKiem": ["Việc nhập trực tiếp (không biểu mẫu tính)"]}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('4fae2bb0-e66f-419f-b5c5-e6bfddd97514', '2026-11-28 16:34:04.271', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'dang_nhap', 'tai_khoan', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('006fa166-5cec-4ba1-88f9-b257cf43a05b', '2026-11-28 16:34:20.822', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'dang_xuat', 'tai_khoan', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('ad43c510-0149-4baf-99b5-493c8c83295e', '2026-11-28 16:34:26.831', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'dang_nhap', 'tai_khoan', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('83fe364d-264c-41ca-88c2-5c2ac7ff0f89', '2026-11-29 05:08:14.797', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'dang_nhap', 'tai_khoan', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('28265f58-95c4-446a-8fe3-20c26d57e3ba', '2026-11-29 05:15:50.657', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'in_bien_ban', 'mau', 'fcf9d8fd-a901-43cd-9052-7890a50b1aaf', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('2f5316bf-f3b1-4e3c-9f34-967444c8b673', '2026-11-29 05:19:07.525', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'dang_xuat', 'tai_khoan', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('ab665507-0512-4789-bfa1-dbaa39fc37d4', '2026-11-29 05:19:53.167', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('dfaf9dba-ce0b-4b33-9584-124bdc641d78', '2026-12-01 03:02:00.742', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('a390130c-d783-40e5-80c3-2dd79fba327b', '2026-12-01 03:19:41.309', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'in_bien_ban', 'mau', 'fcf9d8fd-a901-43cd-9052-7890a50b1aaf', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('6a1331db-9d12-47dd-b1ff-e3068084dad4', '2026-12-01 03:39:21.018', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tao_phieu_yc', 'phieu_yc', '49fe3387-3fb6-4e97-aeca-9e5750c23c38', NULL, '{"note": null, "certNo": null, "channel": "email", "groupNo": 4, "purpose": null, "contactId": "175253d3-8ccb-43a3-b619-3fe81b891a2b", "createdBy": "2T16xunsW8WwxsKj3dMO85hiXfNhw39N", "printNote": "(Được đối chiếu ráp mã sau khi có kết quả thử nghiệm)", "customerId": "46d59d04-a7d4-4753-9ad0-111298e5c16f", "receivedOn": "2026-12-01", "customerRef": null, "decisionRule": "gia_tri_cong_bo", "deliveryRecord": null, "printConclusion": false}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('85b506fe-97ac-4df1-8222-badbd815fe2e', '2026-12-01 03:42:29.725', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tai_phieu', 'mau', 'beee68ba-2b06-4c69-afc4-04cccd7ae1c1', NULL, '{"phieu": "KQ26-000003"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('8635cd12-59bb-48e4-8d6d-1e593558898b', '2026-12-01 03:46:26.41', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'bat_dau_cong_doan', 'chi_dinh_thu', '21bfb71b-1924-42b9-b031-0949ac41944d', NULL, '{"ids": ["21bfb71b-1924-42b9-b031-0949ac41944d"], "soMau": 1}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('a363bd87-41c2-4ac0-ae3d-793ad4186278', '2026-12-01 04:47:54.845', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'luu_bo_loc', 'bo_loc', '04296a24-6d3f-4551-809e-116d9ce31133', NULL, '{"loc": "loc=no", "ten": "Khách còn nợ", "danhSach": "phieu"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('5e9b1ab2-616a-4e47-bec2-fa1d88c20f6f', '2026-12-01 04:48:14.333', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'uu_tien', 'phieu_yc', '0295f32b-f2b6-4d7b-badc-c284a7165742', '{"uuTien": "thuong"}', '{"uuTien": "gap"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('f5e768c3-c298-42ef-9529-8bcb8bce4b30', '2026-12-01 04:48:23.11', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'uu_tien', 'phieu_yc', '0295f32b-f2b6-4d7b-badc-c284a7165742', '{"uuTien": "gap"}', '{"uuTien": "thuong"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('6bdbc7fe-94e1-452d-ac78-385132cb151f', '2026-12-01 04:48:36.164', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xoa_bo_loc', 'bo_loc', '04296a24-6d3f-4551-809e-116d9ce31133', '{"loc": "loc=no", "ten": "Khách còn nợ", "danhSach": "phieu"}', NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('5ef5f133-0053-4b64-b339-ea38e2f3b197', '2026-12-01 05:31:51.269', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'mo_phien_thu', 'phien_thu', '032a3a00-d30c-4ff0-bdfa-8a595701467a', NULL, '{"code": "PT26-00008", "soViec": 2}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('f043df6f-2c33-44e1-9d54-869520485974', '2026-12-01 05:32:06.32', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'ghi_chuan_bi', 'chi_dinh_thu', 'ec5bad78-8586-401c-b0ce-698cdca26392', '{"chuanBi": [""]}', '{"chuanBi": ["Ngâm từ 28/11, đủ 3 ngày"]}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('4e9a34e5-1a48-4452-961c-dc7e83a59b4f', '2026-12-01 06:14:08.812', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tao_goi_chi_tieu', 'goi_chi_tieu', '5dd2b8a0-d9fd-4070-9bc5-c01365295f6c', NULL, '{"ten": "Gạch xây – nén + uốn + hút nước + kích thước", "nhom": 7, "chiTieu": ["CT-07-01", "CT-07-02", "CT-07-03", "CT-07-04"], "dangDung": true}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('36a34180-5a7c-4d88-9723-626246d034dc', '2026-12-01 06:14:22.648', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tao_phieu_yc', 'phieu_yc', '6ba16a2c-a88c-4f15-a713-d706f0bc922d', NULL, '{"gap": false, "khach": "46d59d04-a7d4-4753-9ad0-111298e5c16f", "soPhieuKhach": "GIAY-THU-01"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('f954a630-4e61-4dc2-820c-1aab6e434a8b', '2026-12-01 06:14:53.947', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'chon_goi_chi_tieu', 'phieu_yc', '6ba16a2c-a88c-4f15-a713-d706f0bc922d', NULL, '{"goi": "Gạch xây – nén + uốn + hút nước + kích thước", "them": ["CT-07-01", "CT-07-02", "CT-07-03", "CT-07-04"]}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('80b62f0d-22f6-4b5d-b98d-3acab49d97f0', '2026-12-01 06:35:14.918', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'mo_phien_thu', 'phien_thu', '81de5f08-2213-42f7-af85-a210724ac7b3', NULL, '{"code": "PT26-00009", "soViec": 1}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('3bb709ef-ebd3-4a89-8e87-01a65d5a50fe', '2026-12-01 06:38:39.454', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'mo_phien_thu', 'phien_thu', 'cd406e0d-198a-4971-9be7-edd2d440e2ef', NULL, '{"code": "PT26-00010", "soViec": 1, "tuDien": true}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('c3d50bb3-fdd4-45f5-bba1-76c984613bce', '2026-12-02 03:37:44.545', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('452410d9-80b5-4ff1-b8b7-973f56bd8abc', '2026-12-02 03:41:03.191', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'thu_tien', 'phieu_yc', 'f4391a1d-f0cc-41e7-9371-e494580cb4de', NULL, '{"cach": "chuyen_khoan", "soTien": 7650000, "thuGop": true}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('c63ee6fb-1ad1-4345-bb39-7ced1a026e13', '2026-12-02 03:41:03.197', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'thu_tien', 'phieu_yc', '53e4c778-9518-44e7-b6b5-c0d29eb82dca', NULL, '{"cach": "chuyen_khoan", "soTien": 300000, "thuGop": true}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('bd9400ec-649c-4496-9aee-2467e11660cd', '2026-12-02 03:41:03.199', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'thu_tien', 'phieu_yc', '1f5514ea-d313-4558-9e68-84736712eab5', NULL, '{"cach": "chuyen_khoan", "soTien": 50000, "thuGop": true}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('5a6667a7-e3af-4d9c-82e0-fe75f5924d16', '2026-12-02 03:42:42.32', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tra_ket_qua', 'mau', '19be4fb6-fd24-403f-9225-55a8b96cf40b', NULL, '{"via": "email", "conNo": 5050000, "phieu": "KQ26-000001-B1", "traGop": true}', 'Trả khi còn nợ – không ghi lý do', NULL);
INSERT INTO public.audit_log VALUES ('5c6f50ae-ce15-47b6-bd23-0aa76384259c', '2026-12-02 03:42:42.322', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tra_ket_qua', 'mau', '19be4fb6-fd24-403f-9225-55a8b96cf40b', NULL, '{"via": "email", "conNo": 5050000, "phieu": "KQ26-000001", "traGop": true}', 'Trả khi còn nợ – không ghi lý do', NULL);
INSERT INTO public.audit_log VALUES ('72846cbb-2db2-499f-ae4b-a129a97dfad0', '2026-12-02 03:42:42.324', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tra_ket_qua', 'mau', 'beee68ba-2b06-4c69-afc4-04cccd7ae1c1', NULL, '{"via": "email", "conNo": 5050000, "phieu": "KQ26-000003", "traGop": true}', 'Trả khi còn nợ – không ghi lý do', NULL);
INSERT INTO public.audit_log VALUES ('a6f7f2b7-ce42-45ee-a83c-2d25019c6462', '2026-12-02 03:44:11.879', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_xuat', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('5a641e16-7a81-4693-b6c2-d6c0f7c07dfd', '2026-12-02 03:44:32.198', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'dang_nhap', 'tai_khoan', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('d5f82109-8a91-4144-b1bf-edd280df4b13', '2026-12-02 03:46:04.16', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', '270b7482-ebcc-4f83-82c3-0d302c4646f5', NULL, '{"gap": false, "khach": "46d59d04-a7d4-4753-9ad0-111298e5c16f", "soPhieuKhach": null}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('89627ec9-9690-4ddd-a330-148a7ae4f835', '2026-12-02 03:46:29.464', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'them_mau', 'phieu_yc', '270b7482-ebcc-4f83-82c3-0d302c4646f5', NULL, '{"soMau": 1}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('07fa30f2-5aac-4910-aea4-ac51187c7177', '2026-12-02 03:46:52.841', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'chon_goi_chi_tieu', 'phieu_yc', '270b7482-ebcc-4f83-82c3-0d302c4646f5', NULL, '{"goi": "Gạch xây – nén + uốn + hút nước + kích thước", "them": ["CT-07-01", "CT-07-02", "CT-07-03", "CT-07-04"]}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('644c439f-baea-4656-8b77-805a01dcc331', '2026-12-02 03:47:07.451', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'sua_gia_phieu', 'phieu_yc', '270b7482-ebcc-4f83-82c3-0d302c4646f5', '{"id": "5c175129-c98d-49b3-b61c-889ba00f5c05", "qty": 1, "requestId": "270b7482-ebcc-4f83-82c3-0d302c4646f5", "outsourced": false, "parameterId": "4c64ba65-54ab-46f9-acb8-89a749e057db", "priceReason": null, "appliedPrice": 450000, "catalogPrice": 450000, "pricePending": false, "priceApprovedBy": null}', '{"qty": 1, "priceReason": "Khách quen – thử duyệt giá Đợt 4", "appliedPrice": 300000, "pricePending": true, "priceApprovedBy": null}', 'Khách quen – thử duyệt giá Đợt 4', NULL);
INSERT INTO public.audit_log VALUES ('2e8eb390-8216-459b-b054-2838830e9ecb', '2026-12-02 03:47:18.483', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'dang_xuat', 'tai_khoan', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('003f894b-ea9b-42e4-9791-0247476eb445', '2026-12-02 03:47:26.056', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('59df4e05-6c44-4ae6-8826-e0156bf0e500', '2026-12-02 05:51:30.431', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xac_nhan_tiep_nhan', 'phieu_yc', '6de3a798-4fe4-46b4-a323-ad832fcb5078', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('e9b6cd18-e3fb-4934-b5e0-cc2dee181d48', '2026-12-02 03:48:18.59', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'duyet_gia_phieu', 'phieu_yc', '270b7482-ebcc-4f83-82c3-0d302c4646f5', NULL, '{"dong": [{"id": "5c175129-c98d-49b3-b61c-889ba00f5c05", "gia": 300000, "lyDo": "Khách quen – thử duyệt giá Đợt 4", "giaDanhMuc": 450000}]}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('862738c7-3c8b-48d2-a289-7392a9219d3e', '2026-12-02 03:48:38.691', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xac_nhan_tiep_nhan', 'phieu_yc', '270b7482-ebcc-4f83-82c3-0d302c4646f5', NULL, '{"no": "00006.26/VLXD.ASIA-CNMT", "due": "2026-12-10", "warnings": [{"code": "N07", "text": "Xác định cường độ bền nén: căn cứ kỹ thuật chưa xác minh 🔴 – chưa phát hành phiếu được; hẹn khách sau khi QLKT xác minh"}, {"code": "N07", "text": "Xác định cường độ bền uốn: biểu mẫu tính chưa được Giám đốc duyệt – chưa phát hành phiếu được; hẹn khách sau khi QLKT xác minh"}, {"code": "N07", "text": "Xác định độ hút nước: biểu mẫu tính chưa được Giám đốc duyệt – chưa phát hành phiếu được; hẹn khách sau khi QLKT xác minh"}, {"code": "N08", "text": "Không có thử nghiệm viên nào có chứng chỉ còn hạn cho lĩnh vực “Gạch xây”"}]}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('92503d66-a527-4867-acd1-396e1e60009f', '2026-12-02 04:38:23.031', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('aca8ee88-6e70-4ebb-af4f-513d5915d270', '2026-12-02 04:55:41.048', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('5c078894-ac1b-4120-9d4f-9ab28c7fbdd3', '2026-12-02 05:51:25.594', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', 'Demo QL kỹ thuật', 'trinh_cau_hinh', 'cau_hinh', 'e305ab47-f8dd-4baf-b11a-4ca69d3842c2', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('8cc00459-7c61-4902-8e25-8fdd19816a25', '2026-12-02 05:51:25.707', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'duyet_cau_hinh', 'cau_hinh', 'e305ab47-f8dd-4baf-b11a-4ca69d3842c2', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('1a8e94ff-51fd-469a-a591-20d969cb4818', '2026-12-02 05:51:25.918', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', 'a9d590c6-865c-41ab-a051-3413178ef01e', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('c67b804a-6349-4031-995c-cbc1c9ae919e', '2026-12-02 05:51:25.976', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', '96dbaafc-7368-49ca-9e72-4e390d25011b', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('b9e5b556-6308-4686-a2dc-4f78bf1f0f93', '2026-12-02 05:51:26', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'sua_gia_phieu', 'phieu_yc', '96dbaafc-7368-49ca-9e72-4e390d25011b', NULL, NULL, 'Khách thân thiết xin giảm 40 %', NULL);
INSERT INTO public.audit_log VALUES ('0c0304cb-73d2-4094-8703-164365e3f317', '2026-12-02 05:51:26.051', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', '2d489570-e1e6-47dd-85b3-b640cde42e98', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('78970087-7a4f-4a73-9863-edbffe309224', '2026-12-02 05:51:26.333', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xac_nhan_tiep_nhan', 'phieu_yc', '2d489570-e1e6-47dd-85b3-b640cde42e98', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('bddc4e28-07ae-452d-90ba-8b20a208a02a', '2026-12-02 05:51:26.364', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'huy_phieu_yc', 'phieu_yc', '2d489570-e1e6-47dd-85b3-b640cde42e98', NULL, NULL, 'Khách rút yêu cầu trước khi thử', NULL);
INSERT INTO public.audit_log VALUES ('62bc4105-35f5-4942-ab88-f30e0719a710', '2026-12-02 05:51:26.432', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', '6746982d-822b-48c9-b866-fb6973b83413', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('ecc7cf50-a640-486a-b0ea-439c50a45ad9', '2026-12-02 05:51:26.643', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xac_nhan_tiep_nhan', 'phieu_yc', '6746982d-822b-48c9-b866-fb6973b83413', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('672e8de9-b037-461f-aea9-9f9da47e94f2', '2026-12-02 05:51:26.657', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', 'd22a8cb5-9187-4841-ac92-d2e52723079c', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('d91e7e49-3d08-4dbe-a2e2-adba9a3d9873', '2026-12-02 05:51:26.859', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xac_nhan_tiep_nhan', 'phieu_yc', 'd22a8cb5-9187-4841-ac92-d2e52723079c', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('daa98c98-dd22-4c73-a868-796248c05ad1', '2026-12-02 05:51:26.875', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', '7c4874be-bba1-4e8c-a57d-2169de4af60b', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('71e80658-56b3-41f0-8925-56ebba2c4c74', '2026-12-02 05:51:27.051', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xac_nhan_tiep_nhan', 'phieu_yc', '7c4874be-bba1-4e8c-a57d-2169de4af60b', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('3d9b7ea2-1877-46a4-9a04-1428a449c1b1', '2026-12-02 05:51:27.269', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'f0eb23ab-05f3-4594-8dcb-fe3a6dfd8ee0', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('b5ca2c7a-948f-4a2f-89fb-dd26a6d56f23', '2026-12-02 05:51:27.514', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '484c4437-d844-4c11-b25e-12f32c220eae', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('dd7c4a49-278d-4b4f-94de-e5bfcdaf7167', '2026-12-02 05:51:27.823', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'f87e7ba6-4e2b-4d96-b20c-ce3d9ade0e5f', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('6280c880-1a61-47f1-8752-91b75674eb56', '2026-12-02 05:51:27.974', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'edd2dd71-7ebd-4249-b617-0fcdc3a91e73', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('ab1d4a2b-a8ca-4878-a666-fe272b9193f3', '2026-12-02 05:51:28.115', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'b00196c6-9c01-4397-bfa3-49ea94ac52b1', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('d4f32f13-06cc-477e-aeb4-9d690f86c42f', '2026-12-02 05:51:28.28', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '9a987add-544a-4b09-b0a6-b6a2cf62bac5', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('1cf41c66-fcd8-421b-bf80-734583745fcb', '2026-12-02 05:51:28.411', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'eba179db-adef-4ade-8c9e-de48bb5d3e4a', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('409332c4-e361-4a8c-af77-47df947a2e6c', '2026-12-02 05:51:28.543', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '385e3ff8-22bf-4f26-a5d1-4df1b36c43ca', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('f28cd0d4-d334-4384-bf87-a414e62a0e8c', '2026-12-02 05:51:28.676', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '01a87528-0fca-420d-9241-05ba009bbc94', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('11c7b037-82d5-4f29-b616-bfb5601c7c64', '2026-12-02 05:51:28.804', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '7aac1c4b-988e-4af9-9484-93178a64f8f7', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('120e08ea-d8f7-40ed-bd24-42896e572bf2', '2026-12-02 05:51:29.054', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '7a1f5d25-795a-48b7-82a8-54e56bc0254d', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('f662bb96-23ed-4d76-acd6-f62b1273ffde', '2026-12-02 05:51:29.366', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '34fcfd95-28ac-4c4f-b789-02c73b636e9f', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('8feb7a54-3658-4d82-83bc-3bebf1f6b772', '2026-12-02 05:51:29.576', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '568a481a-64d8-4fd1-9994-e31b8ba17ae4', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('27a8af75-0d25-4b08-9efa-72c8f6cbcc95', '2026-12-02 05:51:29.793', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '2a5ae01d-55d7-4d50-bea7-ba5782bd3db3', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('98b84420-fb8a-48fd-a9a6-fc6a0e43e34c', '2026-12-02 05:51:29.979', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '57047b15-0490-4a67-b80c-fcd37f0bd6ab', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('08f36130-289d-415f-87ef-1c92879e905f', '2026-12-02 05:51:30.152', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'b63a028a-2259-40af-ad08-4b7bd9a6c120', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('58bd8bf1-7040-48f7-b2fc-21a1fc1ac2aa', '2026-12-02 05:51:30.21', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', '6de3a798-4fe4-46b4-a323-ad832fcb5078', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('b7c7bb37-9ddf-4411-8ad9-afcfc64fc288', '2026-12-02 05:51:30.629', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'c7031921-4792-4d5f-8d7b-cb50d2e44aa5', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('5b0fd170-a9ba-4728-994d-fd9ef5a37212', '2026-12-02 05:51:30.799', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'da4cd5d8-2d56-4bae-b935-595ac401f229', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('edfa19bf-7e27-45d9-942f-c9937955f69e', '2026-12-02 05:51:30.974', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'e7c7bff4-a147-4269-8817-d7cdcf9a1ac6', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('43cc109a-5332-4e1e-b31a-ae96f00c5254', '2026-12-02 05:51:31.141', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '49c65cc4-16f5-40f2-afb8-49195a9d9e9f', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('34881c73-8575-4631-b31d-c401df989380', '2026-12-02 05:51:31.319', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '67c8323f-c00f-4133-a6b7-a3a162830c29', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('1b1752df-e90a-4b26-99cf-1f2d9b63801e', '2026-12-02 05:51:31.43', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', 'c7031921-4792-4d5f-8d7b-cb50d2e44aa5', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('5881968f-3c11-4618-a46f-96f0948ee4f4', '2026-12-02 05:51:31.435', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', 'da4cd5d8-2d56-4bae-b935-595ac401f229', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('d32fbae5-f82c-4da6-9c2c-39d8f5e06190', '2026-12-02 05:51:31.439', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', 'e7c7bff4-a147-4269-8817-d7cdcf9a1ac6', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('6cfdff0e-8609-4564-9bed-9a2ebeac4a0a', '2026-12-02 05:51:31.444', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', '49c65cc4-16f5-40f2-afb8-49195a9d9e9f', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('22bd0b43-aaee-48ae-ba4b-63ac76195c7c', '2026-12-02 05:51:31.448', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', '67c8323f-c00f-4133-a6b7-a3a162830c29', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('de434b07-0491-4cea-a056-290345a8f1c9', '2026-12-02 05:51:31.493', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', '37ca8eb3-7010-4b26-af94-bd50fb41312f', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('22aa2892-ecca-4722-a346-8eb4babf9bea', '2026-12-02 05:51:31.798', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xac_nhan_tiep_nhan', 'phieu_yc', '37ca8eb3-7010-4b26-af94-bd50fb41312f', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('0a502ad7-695d-4d6b-ac30-b66b12941547', '2026-12-02 05:51:31.947', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'b0a3fd46-cf81-4430-8286-43563ec0ecb5', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('4e1400d9-5e53-4887-8796-18f371f7a7fa', '2026-12-02 05:51:32.103', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'c2af1a4c-013e-4b90-9d9e-3d29ffd8d72c', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('2824b678-0d80-4f5d-917a-aa5bf83fa204', '2026-12-02 05:51:32.238', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'b1cb099c-e00e-4b81-91a1-f37b4db7fbde', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('18b5cea3-90ce-4ed2-8d67-fd9633e629f8', '2026-12-02 05:51:32.38', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'fddfdb2d-99bd-4c45-9805-21d3072a0ebf', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('68351e6e-6286-424d-8f9a-8661f18d7c97', '2026-12-02 05:51:32.532', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '6ab49939-21b6-4541-afc6-a2032b22998a', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('44dd8d5d-81b4-4648-8446-ff4af850d219', '2026-12-02 05:51:32.691', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'cf6b7a74-d0c2-49eb-9f06-d1c1e3c17b55', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('362b34b6-56af-40af-b45e-0006198f87cc', '2026-12-02 05:51:32.847', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '5214c7bd-d2ad-4fa0-bf7a-09fd9c8668b0', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('fa692bd5-3251-4e66-8d6b-45e38cec4c6f', '2026-12-02 05:51:33.005', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'd120d080-0a99-48a8-b7b1-dd02eba79438', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('72f273b1-b2bf-4b8b-9768-6bf982278079', '2026-12-02 05:51:33.152', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'ca4b68e0-654a-4f2e-8ca8-6d23bddca3d6', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('f31a3623-f4cc-4677-b4eb-158ed1ac5b8f', '2026-12-02 05:51:33.298', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '7f8b4620-19e6-4bef-9287-3052c4914de0', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('f9b09417-0a8d-45c4-953d-2c44e94b1661', '2026-12-02 05:51:33.45', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '187e636a-2c18-4628-abe1-2039ba330663', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('8185de74-5916-4f4b-b876-8280d87a2f34', '2026-12-02 05:51:33.608', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '132d52e5-3f55-4631-ba13-7cfcc5173b0c', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('c5605581-2df0-4bcf-a1ea-2eb689fcd033', '2026-12-02 05:51:33.721', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', 'b0a3fd46-cf81-4430-8286-43563ec0ecb5', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('2b101e31-52af-4fea-acc5-7c6591b04cbb', '2026-12-02 05:51:33.725', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', 'c2af1a4c-013e-4b90-9d9e-3d29ffd8d72c', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('2f728b49-8ebc-446d-8283-925c637f800c', '2026-12-02 05:51:33.729', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', 'b1cb099c-e00e-4b81-91a1-f37b4db7fbde', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('159783d3-3d0f-48c0-8cf5-4ad58d71ebc6', '2026-12-02 05:51:33.733', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', 'fddfdb2d-99bd-4c45-9805-21d3072a0ebf', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('1bc1b4b6-1cf5-43fb-867d-336768d090a4', '2026-12-02 05:51:33.735', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', '6ab49939-21b6-4541-afc6-a2032b22998a', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('81910cbe-6809-4ce8-9cd8-f6af4ac3fed4', '2026-12-02 05:51:33.737', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', 'cf6b7a74-d0c2-49eb-9f06-d1c1e3c17b55', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('fd39d3f6-df9c-41dc-ac81-942c14e4bee8', '2026-12-02 05:51:33.743', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', '5214c7bd-d2ad-4fa0-bf7a-09fd9c8668b0', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('eefdc398-e81e-45df-b832-82604d7af6c9', '2026-12-02 05:51:33.745', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', 'd120d080-0a99-48a8-b7b1-dd02eba79438', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('48cc59ae-da47-4be2-9401-f6213ff602cd', '2026-12-02 05:51:33.749', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', 'ca4b68e0-654a-4f2e-8ca8-6d23bddca3d6', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('44d79e21-e574-4c92-9494-8cd38196dc32', '2026-12-02 05:51:33.752', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', '7f8b4620-19e6-4bef-9287-3052c4914de0', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('ef505817-57eb-40cf-82e4-2a13bd8abf1c', '2026-12-02 05:51:33.754', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', '187e636a-2c18-4628-abe1-2039ba330663', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('1b5ce5ec-56f7-4732-b58d-0dadd98d8844', '2026-12-02 05:51:33.756', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', '132d52e5-3f55-4631-ba13-7cfcc5173b0c', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('99623dfb-cc72-4bab-b084-1aa9805536d7', '2026-12-02 05:51:33.788', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', 'db01889c-0fde-4391-8271-471f758c4e7e', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('60c19a5d-d622-495e-bd4d-065008c542b5', '2026-12-02 05:51:33.94', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xac_nhan_tiep_nhan', 'phieu_yc', 'db01889c-0fde-4391-8271-471f758c4e7e', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('e5a29893-676d-45be-9eb5-e9c66d63e8f6', '2026-12-02 05:51:34.139', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'e4259025-5c69-42e0-8b97-bfc890c6954a', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('e735ff57-d0a0-46b6-a0a4-1b1e98ee4941', '2026-12-02 05:51:34.176', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', 'ad0389ca-2cd0-47b7-9bac-b33465676759', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('7276cda6-9df2-4d0f-b93f-a4ec24783f5b', '2026-12-02 05:51:34.329', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xac_nhan_tiep_nhan', 'phieu_yc', 'ad0389ca-2cd0-47b7-9bac-b33465676759', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('cab01799-b647-4958-a7f5-19ea6841f2a0', '2026-12-02 05:51:34.354', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', 'f3771053-e68c-4873-a94b-b7be5b408a9b', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('3d1f831b-1afe-4dbb-9964-b6d362613bd8', '2026-12-02 05:51:34.47', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xac_nhan_tiep_nhan', 'phieu_yc', 'f3771053-e68c-4873-a94b-b7be5b408a9b', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('cc05a284-780d-4717-a3a0-7525786152e3', '2026-12-02 05:51:34.507', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'doi_han_viec', 'chi_dinh_thu', '1765c197-c43d-4c35-b81a-9f82d8d2c95c', NULL, NULL, 'Hẹn khách trả trong ngày', NULL);
INSERT INTO public.audit_log VALUES ('5c147f92-3241-4ff0-ab03-56ce1e6a028e', '2026-12-02 05:51:34.537', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', 'a74733aa-aa80-40a8-aeeb-f281204b0d91', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('c613743a-6743-4daa-882b-835cbc01c7ed', '2026-12-02 05:51:34.655', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xac_nhan_tiep_nhan', 'phieu_yc', 'a74733aa-aa80-40a8-aeeb-f281204b0d91', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('1046f06f-d386-4e0c-b313-074a674762b2', '2026-12-02 05:51:34.687', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', '30db27d9-f6ba-4be4-8aea-428e038e66ed', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('e408548d-0fae-4446-bb81-9468029bc4ad', '2026-12-02 05:51:34.812', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xac_nhan_tiep_nhan', 'phieu_yc', '30db27d9-f6ba-4be4-8aea-428e038e66ed', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('16231e71-c95e-417a-b15b-905d8dbb104f', '2026-12-02 05:51:34.85', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'tam_dung', 'chi_dinh_thu', 'b7af8ce2-6fdf-4539-b2f5-8eaa567aa772', NULL, NULL, 'Chờ gioăng thử thấm', NULL);
INSERT INTO public.audit_log VALUES ('8ea8375c-1043-4271-ba25-d27da6b1bdb8', '2026-12-02 05:51:34.886', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', '6b453f08-723d-4a52-92b3-9fd5b9de01d2', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('a8029254-6978-4ba9-b9b6-713286da3653', '2026-12-02 05:51:35.007', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xac_nhan_tiep_nhan', 'phieu_yc', '6b453f08-723d-4a52-92b3-9fd5b9de01d2', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('af4dd3b0-0ecf-472e-ba11-4943b51a7ff7', '2026-12-02 05:51:35.112', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '5310afa1-a101-4e68-b118-04c119fbac37', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('4df7525d-fbf9-419c-bc0c-11176704fec8', '2026-12-02 05:51:35.145', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'tra_lai_tnv', 'chi_dinh_thu', '5310afa1-a101-4e68-b118-04c119fbac37', NULL, NULL, 'Thiếu đơn vị và đơn trọng – ghi lại theo phiếu máy kéo', NULL);
INSERT INTO public.audit_log VALUES ('dcee613a-f567-459b-a040-0841a0c3a269', '2026-12-02 05:51:35.181', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', '9d6222b4-50d7-41da-99c9-c80ae65fa078', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('6329e623-7d50-401d-98a5-c62edcce3c89', '2026-12-02 05:51:35.298', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xac_nhan_tiep_nhan', 'phieu_yc', '9d6222b4-50d7-41da-99c9-c80ae65fa078', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('afdebc5b-f2c8-41c4-9384-172a2208bf6a', '2026-12-02 05:51:35.366', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'khong_thu_duoc', 'chi_dinh_thu', '8d03ca74-b94a-4df0-ae4c-5c7c56b11621', NULL, NULL, 'Viên mẫu vỡ góc khi tháo khuôn', NULL);
INSERT INTO public.audit_log VALUES ('82f37b7b-6bda-44d6-b348-625c3da51fec', '2026-12-02 05:51:35.407', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', 'fdbb703c-99e2-4807-bbb5-497e0cbf59c6', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('70a986e8-2c84-449b-be6d-029af964b2c8', '2026-12-02 05:51:35.547', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xac_nhan_tiep_nhan', 'phieu_yc', 'fdbb703c-99e2-4807-bbb5-497e0cbf59c6', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('dce15f21-b995-441e-b84b-9a412b47ea01', '2026-12-02 05:51:35.601', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'gui_thau_phu', 'chi_dinh_thu', '83c48424-fdfd-40f4-9212-e73cf6869309', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('6e5c610a-4ec2-477c-8dd7-ba9829c0fba5', '2026-12-02 05:51:35.64', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'nhan_thau_phu', 'chi_dinh_thu', 'cc0e19f9-7d15-4ee2-adba-487d22cf3206', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('d75cae25-52f4-4dbb-bf25-8d297cd42bf3', '2026-12-02 05:51:35.675', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', 'ea45be9e-d9b6-455f-8950-de2b1131ae09', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('a149e9ad-98a9-4468-9eb9-3d8480769866', '2026-12-02 05:51:35.825', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xac_nhan_tiep_nhan', 'phieu_yc', 'ea45be9e-d9b6-455f-8950-de2b1131ae09', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('3676e543-c753-4595-b76e-6b7e7edf0b44', '2026-12-02 05:51:35.861', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'huy_mau', 'mau', '15656d2a-316d-4406-8e51-ff5cb9f22b02', NULL, NULL, 'Khách gửi nhầm lô', NULL);
INSERT INTO public.audit_log VALUES ('2572dba2-0ac2-4b82-8090-00011e0a9cbe', '2026-12-02 05:51:35.892', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', '08e6d3c0-ac98-4d14-94a3-b787b11f6802', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('f9baac6b-fd8f-42d0-9252-0a8c46b27e04', '2026-12-02 05:51:36.037', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xac_nhan_tiep_nhan', 'phieu_yc', '08e6d3c0-ac98-4d14-94a3-b787b11f6802', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('bf4544aa-6e93-4dc9-b4da-8ea51608ec42', '2026-12-02 05:51:36.169', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '015f5248-a5b4-41db-b64e-209b50bbf022', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('edde3840-ee1f-4416-9045-854efc96f092', '2026-12-02 05:51:36.315', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'e4c0bdfa-3c2e-4474-b736-a162474cf9aa', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('ab61178b-2721-4c30-ae13-b3e1dfbb36bc', '2026-12-02 05:51:36.432', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', '015f5248-a5b4-41db-b64e-209b50bbf022', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('3ff53b9b-2481-4494-bee6-f6ab2a61a6e9', '2026-12-02 05:51:36.436', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', 'e4c0bdfa-3c2e-4474-b736-a162474cf9aa', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('a011d0a3-a411-40a6-b205-ce1f6059c9eb', '2026-12-02 05:51:36.473', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', '7155d015-59af-4bc8-b298-8f14efab257c', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('1e9134dc-2ad3-4114-9501-288a2d200925', '2026-12-02 05:51:36.622', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xac_nhan_tiep_nhan', 'phieu_yc', '7155d015-59af-4bc8-b298-8f14efab257c', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('715cf9fa-7adc-4895-819b-1d77a00e362d', '2026-12-02 05:51:36.771', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '1d91d49b-5736-449d-b0d8-304ce16488b5', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('854427c2-5a6e-446a-98e3-72b91175c03a', '2026-12-02 05:51:36.927', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '9b3dca95-d029-4032-8149-f25b1d63a517', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('8565f0f4-0d7e-41f8-8d7f-f38349dd85d5', '2026-12-02 05:51:37.062', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', '1d91d49b-5736-449d-b0d8-304ce16488b5', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('c21e6d8f-c5b0-41d6-b1c9-4088e64a0b11', '2026-12-02 05:51:37.066', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', '9b3dca95-d029-4032-8149-f25b1d63a517', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('9cb4c04c-e6b4-464f-95b9-bbeea76ebb80', '2026-12-02 05:51:39.012', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'duyet_phat_hanh', 'mau', 'eea6381a-8ca2-40af-ac33-93255a0fd51a', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('898b3a1a-2da1-4d9b-ab9f-01e78095600b', '2026-12-02 05:51:39.638', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'duyet_phat_hanh', 'mau', '9aefc8ed-cdb5-4e6f-b61b-d6816938cfa1', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('a91554fa-a930-4e01-a153-8b7b820ff795', '2026-12-02 05:51:39.717', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tra_ket_qua', 'mau', 'eea6381a-8ca2-40af-ac33-93255a0fd51a', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('919748c9-d843-4aed-bade-835ce4480ced', '2026-12-02 05:51:39.72', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tra_ket_qua', 'mau', '9aefc8ed-cdb5-4e6f-b61b-d6816938cfa1', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('9683b2da-0ca0-46bf-bada-69db9e468604', '2026-12-02 05:51:39.743', 'gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', 'Demo Kế toán', 'thu_tien', 'phieu_yc', '7155d015-59af-4bc8-b298-8f14efab257c', NULL, '{"amount": 500000}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('3218c80a-7ba8-4096-9522-6f4524b17b42', '2026-12-02 05:51:39.772', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', '1c327701-5d10-4375-8b48-7d3c52962f1f', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('19cdaf7b-9a76-4e93-aec9-b350bfeaddcb', '2026-12-02 05:51:39.901', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xac_nhan_tiep_nhan', 'phieu_yc', '1c327701-5d10-4375-8b48-7d3c52962f1f', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('c6fa778d-9dbc-4899-9ee6-aa13d80d26e8', '2026-12-02 05:51:40.01', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '66a7da28-43ee-47d5-908d-c67f45f52a72', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('fccfa03b-211a-494c-b350-758de9f787ea', '2026-12-02 05:51:40.111', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '3ccefaed-ed83-4400-8c9f-4e5083a66903', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('6f3d1d66-a6da-4dd2-99d9-f736aa4b4145', '2026-12-02 05:51:40.18', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', '66a7da28-43ee-47d5-908d-c67f45f52a72', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('cd62efbd-fd57-415b-b971-512a62437192', '2026-12-02 05:51:40.184', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', '3ccefaed-ed83-4400-8c9f-4e5083a66903', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('d4e3391b-0c06-43df-80ae-931f065a172b', '2026-12-02 05:51:40.734', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'duyet_phat_hanh', 'mau', '6d338dee-9764-4693-8d6f-751ac80a8249', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('18c7cbae-f464-4001-b1c6-244b778fcdb4', '2026-12-02 05:51:40.768', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', 'e572a0cb-28d9-4fd3-9be7-a006fdd6482a', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('9952c392-06c3-4605-bc93-2a3a11d53fe8', '2026-12-02 05:51:40.91', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xac_nhan_tiep_nhan', 'phieu_yc', 'e572a0cb-28d9-4fd3-9be7-a006fdd6482a', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('b27110bf-8ca6-4dce-9b80-b738eda78d3d', '2026-12-02 05:51:41.047', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'fdb40f91-58d6-479e-98e9-d58fd072ed6e', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('1109442a-e75d-4d14-beaa-469d7f676a4c', '2026-12-02 05:51:41.103', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', 'fdb40f91-58d6-479e-98e9-d58fd072ed6e', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('415f051b-9bf1-41b4-9258-a8600d3778fe', '2026-12-02 05:51:41.589', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'phat_hanh_tung_phan', 'mau', '411eede6-9eb7-4d72-9a4c-a5582955f4a7', NULL, NULL, 'Khách cần gấp kết quả nén; chống thấm thử sau', NULL);
INSERT INTO public.audit_log VALUES ('7c9a625d-1d96-44ea-a0d7-fcd6ba861e62', '2026-12-02 05:51:41.687', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', '1318e836-12ee-413e-ad93-50c6c6886438', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('54cb879a-3517-4ee7-80de-2409469c1b5b', '2026-12-02 05:51:41.739', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', '1318e836-12ee-413e-ad93-50c6c6886438', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('aed30339-0f73-4722-99b6-8d409de591f7', '2026-12-02 05:51:42.268', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'duyet_phat_hanh', 'mau', '411eede6-9eb7-4d72-9a4c-a5582955f4a7', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('84eb2c29-12e6-4762-894e-02dc8397bd1e', '2026-12-02 05:51:42.337', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tra_ket_qua', 'mau', '411eede6-9eb7-4d72-9a4c-a5582955f4a7', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('1a8bca12-76c6-463c-848b-ac376afe0788', '2026-12-02 05:51:42.359', 'gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', 'Demo Kế toán', 'thu_tien', 'phieu_yc', 'e572a0cb-28d9-4fd3-9be7-a006fdd6482a', NULL, '{"amount": 460000}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('225a207d-7ebe-4864-be92-50c186417c85', '2026-12-02 05:51:42.395', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', '2d19723d-be75-459a-9996-140ed1833734', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('1821124b-b48f-4891-a0e7-425c7916d381', '2026-12-02 05:51:42.547', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xac_nhan_tiep_nhan', 'phieu_yc', '2d19723d-be75-459a-9996-140ed1833734', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('1ff0f9fa-b3ed-44ee-99f8-6f05a2b0d54d', '2026-12-02 05:51:42.676', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'fad24be7-01d0-44b0-9c92-1336f94fce78', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('8436493e-ae7c-4a86-b724-48664814c034', '2026-12-02 05:51:42.731', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', 'fad24be7-01d0-44b0-9c92-1336f94fce78', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('549a63aa-cd7a-4fdc-87ff-01d612059985', '2026-12-02 05:51:43.242', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'phat_hanh_tung_phan', 'mau', '51de7f4a-d9ad-4d0b-897b-0c76402374c1', NULL, NULL, 'Chờ kết quả chống thấm', NULL);
INSERT INTO public.audit_log VALUES ('cfd30fc5-180d-439a-8afd-084dea97aa1d', '2026-12-02 05:51:43.273', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tao_phieu_yc', 'phieu_yc', 'e7c8383f-0235-4769-8e1e-99dddba3e915', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('6534d678-62f2-4901-b305-b4f975583a59', '2026-12-02 05:51:43.39', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xac_nhan_tiep_nhan', 'phieu_yc', 'e7c8383f-0235-4769-8e1e-99dddba3e915', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('00d9550c-49ac-4f04-8190-49a00ed302c1', '2026-12-02 05:51:43.513', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'c47d018f-0a96-4a1d-b1ef-9bd2819bbb80', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('66ca56b4-0dda-4dd1-b893-21587b2094c0', '2026-12-02 05:51:43.571', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', 'c47d018f-0a96-4a1d-b1ef-9bd2819bbb80', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('8132412a-2aef-4ba6-92ad-f0fbd234d15d', '2026-12-02 05:51:44.093', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'duyet_phat_hanh', 'mau', '851ff054-bc70-48b9-816f-bba224d6d6a1', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('9105b887-e8c7-47a0-b481-18675b773469', '2026-12-02 05:51:44.113', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'mo_lai_ban_thay_the', 'mau', '851ff054-bc70-48b9-816f-bba224d6d6a1', NULL, NULL, 'Ghi nhầm số viên, nhập lại theo phiếu gốc', NULL);
INSERT INTO public.audit_log VALUES ('8758dedc-9df6-467f-928b-d3ff5d636b6e', '2026-12-02 05:51:44.179', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'xong_mau', 'chi_dinh_thu', 'c47d018f-0a96-4a1d-b1ef-9bd2819bbb80', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('e7102ec0-e821-413b-9038-e29bde916250', '2026-12-02 05:51:44.21', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'kiem_viec', 'chi_dinh_thu', 'c47d018f-0a96-4a1d-b1ef-9bd2819bbb80', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('5ae00a03-070a-4325-9729-985e67995d17', '2026-12-02 05:51:44.464', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'duyet_phat_hanh', 'mau', '851ff054-bc70-48b9-816f-bba224d6d6a1', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('37626ce2-21d3-4be4-bc65-381bb1abd6bd', '2026-12-02 05:51:44.509', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tra_ket_qua', 'mau', '851ff054-bc70-48b9-816f-bba224d6d6a1', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('9ba7fa94-6829-484d-83ab-8329607283e7', '2026-12-02 05:52:30.089', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('5b86883d-92fb-43e0-8d31-f5d3e095e623', '2026-12-02 05:52:58.652', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xem_truoc_phieu', 'mau', '62ccff62-a8cb-40c8-8e4e-87d2f4f2bf85', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('0c8bd23a-4f7a-4a94-b693-723eb66b9ca4', '2026-12-02 05:52:59.325', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xem_truoc_phieu', 'mau', '07d4bf20-b254-4296-b597-ffa013f2e617', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('30d70dbe-4978-4f27-867e-377da9c695a9', '2026-12-02 05:53:00.393', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tai_phieu', 'mau', '94a68c0f-66bd-44e2-b007-cb924390308b', NULL, '{"phieu": "KQ26-000002"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('061ae02d-8755-49e3-b820-a499fade04f7', '2026-12-02 05:53:00.419', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tai_phieu', 'mau', 'beee68ba-2b06-4c69-afc4-04cccd7ae1c1', NULL, '{"phieu": "KQ26-000003"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('1320007b-e2f2-417f-bad3-53303c2ec3eb', '2026-12-02 05:53:00.793', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xuat_bao_cao_nam', 'he_thong', NULL, NULL, '{"nam": 2026}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('9a5d1f7f-c88a-4a06-97c6-8bbaa525db90', '2026-12-02 05:53:04.242', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xuat_nhat_ky', 'nhat_ky', NULL, NULL, '{"q": null, "tu": null, "den": null, "dong": 329, "doiTuong": null}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('79e3213f-fbb3-41cd-a4a8-41c20991e446', '2026-12-02 05:53:04.713', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xuat_excel', 'tra_cuu', NULL, NULL, '{"loc": {"tt": "dang_thu"}, "dong": 54}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('524faf50-865d-4f07-9d01-49477e50dd0c', '2026-12-02 05:53:04.736', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tai_phieu', 'mau', '51de7f4a-d9ad-4d0b-897b-0c76402374c1', NULL, '{"phieu": "KQ26-000008"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('e107f961-58ab-470f-a570-7ed3917bda61', '2026-12-02 05:53:04.775', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xuat_excel', 'cong_no', NULL, NULL, '{"dong": 22}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('dd2aab47-3daf-4213-9cfd-337d46c51b44', '2026-12-02 05:53:06.819', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'in_bien_ban', 'mau', '62ccff62-a8cb-40c8-8e4e-87d2f4f2bf85', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('74161ad5-7757-4a1d-8021-bb89eb5ad51b', '2026-12-02 05:53:06.924', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'in_bien_ban', 'mau', '07d4bf20-b254-4296-b597-ffa013f2e617', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('c134ed83-4390-4c36-b7b6-9ef1ae01ff4a', '2026-12-02 05:53:07.406', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'in_bien_ban', 'mau', '400c2c31-be03-4ef5-9e5d-cca60594601b', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('ebf135f3-c105-4d38-81c0-02af0d8a1616', '2026-12-02 05:53:07.556', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'in_bien_ban', 'mau', 'da1a266e-4e18-4ebb-a189-82c38efddde6', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('65e47194-f9ce-4b08-bbff-80ca73fb1c63', '2026-12-02 05:53:07.884', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'in_bien_ban', 'mau', '1f2a3d21-0360-46d7-8d4e-744f5cdd13f6', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('d24b7159-b955-4c5b-8a1e-4bcf9bd50f12', '2026-12-02 05:53:07.904', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'tai_phieu', 'mau', '6d338dee-9764-4693-8d6f-751ac80a8249', NULL, '{"phieu": "KQ26-000006"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('89dcd568-cb43-453e-bea8-9c8ebf8d4aa5', '2026-12-02 05:53:07.982', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'in_bien_ban', 'mau', '94a68c0f-66bd-44e2-b007-cb924390308b', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('8e0eaa5f-d9d5-4122-b700-cd9db3659c3a', '2026-12-02 05:53:08.043', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xuat_bao_cao_nam', 'he_thong', NULL, NULL, '{"nam": 2025}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('875ff1a1-4d00-4ce9-9532-2f3788790b1f', '2026-12-02 05:53:08.82', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xem_truoc_phieu', 'mau', 'da1a266e-4e18-4ebb-a189-82c38efddde6', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('dc1cb2f6-43f8-43fd-8bbd-c26d887e62d6', '2026-12-02 05:53:09.122', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xuat_nhat_ky', 'nhat_ky', NULL, NULL, '{"q": "Oo9VKHqoTa7VDuRl2c1Qlmm11LRk09A6", "tu": null, "den": null, "dong": 0, "doiTuong": null}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('68939777-abdb-4091-9834-5ddbf97bdda7', '2026-12-02 05:53:09.149', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xuat_nhat_ky', 'nhat_ky', NULL, NULL, '{"q": "GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x", "tu": null, "den": null, "dong": 10, "doiTuong": null}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('873f8ab6-6909-4075-a04a-da34d9c5919f', '2026-12-02 05:53:09.177', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xuat_nhat_ky', 'nhat_ky', NULL, NULL, '{"q": "gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk", "tu": null, "den": null, "dong": 2, "doiTuong": null}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('705214a5-bd0f-4bcd-8852-9f874e1fa9cf', '2026-12-02 05:53:09.204', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xuat_nhat_ky', 'nhat_ky', NULL, NULL, '{"q": "0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G", "tu": null, "den": null, "dong": 4, "doiTuong": null}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('67d85796-d8ba-4ef1-adf1-75c11d185e84', '2026-12-02 05:53:09.23', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xuat_nhat_ky', 'nhat_ky', NULL, NULL, '{"q": "oUKFJQeL4bL1fybkQK39QJhZHqFoiUAQ", "tu": null, "den": null, "dong": 0, "doiTuong": null}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('8ba6e44e-fcd8-43ea-90ed-d87b5648420a', '2026-12-02 05:53:09.256', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xuat_nhat_ky', 'nhat_ky', NULL, NULL, '{"q": "aSgp0gAqJElgta8xOMwhvB3nydUzOFhk", "tu": null, "den": null, "dong": 7, "doiTuong": null}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('5709ac85-5c40-4861-9ad2-40c8bcd74c3a', '2026-12-02 05:53:09.283', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'xuat_nhat_ky', 'nhat_ky', NULL, NULL, '{"q": "0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF", "tu": null, "den": null, "dong": 5, "doiTuong": null}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('505e7c1a-30b1-42c3-8459-d158d938992b', '2026-12-02 05:53:09.46', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'dang_nhap', 'tai_khoan', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('7a156c6b-cc92-465c-a91e-c7c5adaa0ccd', '2026-12-02 05:53:15.887', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'xem_truoc_phieu', 'mau', '62ccff62-a8cb-40c8-8e4e-87d2f4f2bf85', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('c86ef9a9-8ed3-45fa-8560-f278bb20e08e', '2026-12-02 05:53:16.401', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'xem_truoc_phieu', 'mau', '07d4bf20-b254-4296-b597-ffa013f2e617', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('69afd9f9-23b6-4ba5-88cf-db7d65d968bd', '2026-12-02 05:53:17.503', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'tai_phieu', 'mau', '94a68c0f-66bd-44e2-b007-cb924390308b', NULL, '{"phieu": "KQ26-000002"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('08e590f3-5186-4833-bd4b-289782adc3db', '2026-12-02 05:53:17.523', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'tai_phieu', 'mau', 'beee68ba-2b06-4c69-afc4-04cccd7ae1c1', NULL, '{"phieu": "KQ26-000003"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('0dbf3667-670a-4817-b29f-ab9514ad72b8', '2026-12-02 05:53:17.815', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'xuat_bao_cao_nam', 'he_thong', NULL, NULL, '{"nam": 2026}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('2aa173d0-c04b-4da5-a982-9aa642dfaf29', '2026-12-02 05:53:19.758', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'xuat_nhat_ky', 'nhat_ky', NULL, NULL, '{"q": null, "tu": null, "den": null, "dong": 355, "doiTuong": null}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('2fe2db38-4dc8-4c4e-901f-364c4f3ee302', '2026-12-02 05:53:19.804', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'xuat_excel', 'tra_cuu', NULL, NULL, '{"loc": {"tt": "dang_thu"}, "dong": 54}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('78a77d5b-7539-4bfa-bc33-4262c646d0f7', '2026-12-02 05:53:19.832', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'tai_phieu', 'mau', '51de7f4a-d9ad-4d0b-897b-0c76402374c1', NULL, '{"phieu": "KQ26-000008"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('bebbc769-82ba-4d2e-a541-33c65e64755f', '2026-12-02 05:53:19.86', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'xuat_excel', 'cong_no', NULL, NULL, '{"dong": 22}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('9e16dd48-1ba9-479f-81fe-bd9c36585c7a', '2026-12-02 05:53:21.508', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'in_bien_ban', 'mau', '62ccff62-a8cb-40c8-8e4e-87d2f4f2bf85', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('6b1fda15-2ed8-40e9-98c6-4389eb3c30ff', '2026-12-02 05:53:21.582', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'in_bien_ban', 'mau', '07d4bf20-b254-4296-b597-ffa013f2e617', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('b7c50461-5e36-4a5f-b053-a87c91e14797', '2026-12-02 05:53:21.967', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'in_bien_ban', 'mau', '400c2c31-be03-4ef5-9e5d-cca60594601b', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('0eb308b5-bdce-431c-9f36-a208ce41a748', '2026-12-02 05:53:22.102', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'in_bien_ban', 'mau', 'da1a266e-4e18-4ebb-a189-82c38efddde6', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('b580e3a0-597c-415a-aacb-305bdf46defd', '2026-12-02 05:53:22.456', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'in_bien_ban', 'mau', '1f2a3d21-0360-46d7-8d4e-744f5cdd13f6', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('eb118ee5-1d80-488c-8d7c-cd0494dfb565', '2026-12-02 05:53:22.479', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'tai_phieu', 'mau', '6d338dee-9764-4693-8d6f-751ac80a8249', NULL, '{"phieu": "KQ26-000006"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('7fe30221-6a2f-4734-bfa3-afb644cc9956', '2026-12-02 05:53:22.578', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'in_bien_ban', 'mau', '94a68c0f-66bd-44e2-b007-cb924390308b', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('ea987399-95b5-4b59-ac5a-6a95c28fdbc2', '2026-12-02 05:53:22.64', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'xuat_bao_cao_nam', 'he_thong', NULL, NULL, '{"nam": 2025}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('26981360-9222-4c14-a222-bd9eb757debd', '2026-12-02 05:53:31.087', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'xuat_excel', 'tra_cuu', NULL, NULL, '{"loc": {"tt": "dang_thu"}, "dong": 54}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('f3bdc111-284a-420d-8c85-1c0c54f072e8', '2026-12-02 05:53:31.109', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'tai_phieu', 'mau', 'beee68ba-2b06-4c69-afc4-04cccd7ae1c1', NULL, '{"phieu": "KQ26-000003"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('7f1bd11c-a26d-4514-82f7-0ced972b5fa1', '2026-12-02 05:53:31.13', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'tai_phieu', 'mau', '51de7f4a-d9ad-4d0b-897b-0c76402374c1', NULL, '{"phieu": "KQ26-000008"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('ef80118f-3e27-4f56-aa90-3e84fea56ea4', '2026-12-02 05:53:32.437', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'tai_phieu', 'mau', '6d338dee-9764-4693-8d6f-751ac80a8249', NULL, '{"phieu": "KQ26-000006"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('3a9036ef-e677-4c3c-88df-d32a4ab6f1da', '2026-12-02 05:53:32.631', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'in_bien_ban', 'mau', '934d7405-f00c-49c4-8722-70d5a60c8f2f', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('68bc072c-1606-4f86-bb09-b5cc7fceed9f', '2026-12-02 05:53:32.799', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'dang_nhap', 'tai_khoan', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('c23a7671-08d9-4c53-a7ee-c9c347f31537', '2026-12-02 05:53:39.524', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'in_bien_ban', 'mau', '934d7405-f00c-49c4-8722-70d5a60c8f2f', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('9c9bf232-3891-48ec-b537-4a56695a074e', '2026-12-02 05:53:40.133', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'dang_nhap', 'tai_khoan', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('5b296e40-61da-4161-88e4-43cd83ff0a3a', '2026-12-02 05:53:44.643', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xuat_excel', 'tra_cuu', NULL, NULL, '{"loc": {"tt": "dang_thu"}, "dong": 54}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('6ea88e59-ee09-475c-91c1-405d09e2bf04', '2026-12-02 05:53:45.355', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tai_phieu', 'mau', 'beee68ba-2b06-4c69-afc4-04cccd7ae1c1', NULL, '{"phieu": "KQ26-000003"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('b14cafcb-a4c3-4bd9-a035-97c95053adf5', '2026-12-02 05:53:45.373', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tai_phieu', 'mau', '51de7f4a-d9ad-4d0b-897b-0c76402374c1', NULL, '{"phieu": "KQ26-000008"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('c0049071-7549-4037-a72f-ab691a59e7b7', '2026-12-02 05:53:45.399', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'xuat_excel', 'cong_no', NULL, NULL, '{"dong": 22}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('ac44a2c3-c520-4dc5-b1f8-10b299fb3c8e', '2026-12-02 05:53:47.308', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'tai_phieu', 'mau', '6d338dee-9764-4693-8d6f-751ac80a8249', NULL, '{"phieu": "KQ26-000006"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('667d3a50-7320-47e9-9eb6-e299390f1050', '2026-12-02 05:53:47.828', 'gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', 'Demo Kế toán', 'dang_nhap', 'tai_khoan', 'gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('d4878166-6447-4088-ade1-de87caf2ca70', '2026-12-02 05:53:50.744', 'gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', 'Demo Kế toán', 'xuat_excel', 'cong_no', NULL, NULL, '{"dong": 22}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('3a1d794f-15ec-47eb-9911-c01bd8dd2249', '2026-12-02 05:53:54.793', 'gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', 'Demo Kế toán', 'tai_phieu', 'mau', '51de7f4a-d9ad-4d0b-897b-0c76402374c1', NULL, '{"phieu": "KQ26-000008"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('aa9864be-bf7c-4416-8275-85fe9f7e7fe0', '2026-12-02 05:53:54.928', 'gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', 'Demo Kế toán', 'tai_phieu', 'mau', '6d338dee-9764-4693-8d6f-751ac80a8249', NULL, '{"phieu": "KQ26-000006"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('51988500-d4f2-4747-8106-e6058d49a453', '2026-12-02 05:53:55.051', 'gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', 'Demo Kế toán', 'tai_phieu', 'mau', 'beee68ba-2b06-4c69-afc4-04cccd7ae1c1', NULL, '{"phieu": "KQ26-000003"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('a53ce081-d6fb-409a-bb79-f20af4c8cc60', '2026-12-02 05:53:55.29', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', 'Demo QL kỹ thuật', 'dang_nhap', 'tai_khoan', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('8d4f5fef-8b4f-446e-9f70-62c1edf425fa', '2026-12-02 05:53:57.517', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', 'Demo QL kỹ thuật', 'tai_phieu', 'mau', '94a68c0f-66bd-44e2-b007-cb924390308b', NULL, '{"phieu": "KQ26-000002"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('9fe7c3f8-fb43-4a81-aff5-b53deb7dacc0', '2026-12-02 05:53:57.538', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', 'Demo QL kỹ thuật', 'tai_phieu', 'mau', 'beee68ba-2b06-4c69-afc4-04cccd7ae1c1', NULL, '{"phieu": "KQ26-000003"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('da6213f1-ab08-499f-a6b7-d439a4c425a1', '2026-12-02 05:53:57.831', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', 'Demo QL kỹ thuật', 'xuat_bao_cao_nam', 'he_thong', NULL, NULL, '{"nam": 2026}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('6078090a-02af-4c97-935b-6a5f0759f88e', '2026-12-02 05:53:59.554', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', 'Demo QL kỹ thuật', 'in_bien_ban', 'mau', '94a68c0f-66bd-44e2-b007-cb924390308b', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('e5614b45-1e35-4518-ab83-2887cbf47be9', '2026-12-02 05:53:59.733', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', 'Demo QL kỹ thuật', 'in_bien_ban', 'mau', 'beee68ba-2b06-4c69-afc4-04cccd7ae1c1', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('cb2fcfb1-29a2-4245-b152-82c99b4efdab', '2026-12-02 05:54:00.022', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', 'Demo QL kỹ thuật', 'xuat_bao_cao_nam', 'he_thong', NULL, NULL, '{"nam": 2025}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('4e04af3e-aefd-4a64-85d9-145b5c6afe7d', '2026-12-02 05:54:00.238', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', 'Demo QL kỹ thuật', 'in_bien_ban', 'mau', 'ae65f5b0-32ba-4e2e-9be2-802df15b742d', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('269bf4ab-fd2d-471c-ae4e-0a319b947839', '2026-12-02 05:54:00.474', 'oUKFJQeL4bL1fybkQK39QJhZHqFoiUAQ', 'Demo Quản trị', 'dang_nhap', 'tai_khoan', 'oUKFJQeL4bL1fybkQK39QJhZHqFoiUAQ', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('a5dab0f4-9474-4bf5-bc68-b11b0f6ac33b', '2026-12-02 05:54:04.846', 'oUKFJQeL4bL1fybkQK39QJhZHqFoiUAQ', 'Demo Quản trị', 'xuat_nhat_ky', 'nhat_ky', NULL, NULL, '{"q": null, "tu": null, "den": null, "dong": 395, "doiTuong": null}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('cce94f08-144a-49e7-adfd-96e4ad454a1f', '2026-12-02 05:54:05.36', 'oUKFJQeL4bL1fybkQK39QJhZHqFoiUAQ', 'Demo Quản trị', 'xuat_nhat_ky', 'nhat_ky', NULL, NULL, '{"q": "Oo9VKHqoTa7VDuRl2c1Qlmm11LRk09A6", "tu": null, "den": null, "dong": 0, "doiTuong": null}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('b788fe77-7e3a-460d-a8d1-3d5013ace636', '2026-12-02 05:54:05.385', 'oUKFJQeL4bL1fybkQK39QJhZHqFoiUAQ', 'Demo Quản trị', 'xuat_nhat_ky', 'nhat_ky', NULL, NULL, '{"q": "GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x", "tu": null, "den": null, "dong": 11, "doiTuong": null}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('fbb5b49e-9c97-4ade-b679-78876b6d4ee1', '2026-12-02 05:54:05.406', 'oUKFJQeL4bL1fybkQK39QJhZHqFoiUAQ', 'Demo Quản trị', 'xuat_nhat_ky', 'nhat_ky', NULL, NULL, '{"q": "gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk", "tu": null, "den": null, "dong": 3, "doiTuong": null}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('c79e2f06-d7a3-4d1e-8f9b-cdda0085d457', '2026-12-02 05:54:05.428', 'oUKFJQeL4bL1fybkQK39QJhZHqFoiUAQ', 'Demo Quản trị', 'xuat_nhat_ky', 'nhat_ky', NULL, NULL, '{"q": "0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G", "tu": null, "den": null, "dong": 5, "doiTuong": null}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('ab7173c5-6f96-47ee-95f8-88fd31adea65', '2026-12-02 05:54:05.452', 'oUKFJQeL4bL1fybkQK39QJhZHqFoiUAQ', 'Demo Quản trị', 'xuat_nhat_ky', 'nhat_ky', NULL, NULL, '{"q": "oUKFJQeL4bL1fybkQK39QJhZHqFoiUAQ", "tu": null, "den": null, "dong": 1, "doiTuong": null}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('4251e29e-6c6c-4ff7-bf2f-74ef0f699a08', '2026-12-02 05:54:05.479', 'oUKFJQeL4bL1fybkQK39QJhZHqFoiUAQ', 'Demo Quản trị', 'xuat_nhat_ky', 'nhat_ky', NULL, NULL, '{"q": "aSgp0gAqJElgta8xOMwhvB3nydUzOFhk", "tu": null, "den": null, "dong": 8, "doiTuong": null}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('e5b4bef0-cea7-4e5e-b152-53d5fa6f636c', '2026-12-02 05:54:05.505', 'oUKFJQeL4bL1fybkQK39QJhZHqFoiUAQ', 'Demo Quản trị', 'xuat_nhat_ky', 'nhat_ky', NULL, NULL, '{"q": "0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF", "tu": null, "den": null, "dong": 6, "doiTuong": null}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('26f06c0c-f0a1-426c-b4d1-c4c965661f04', '2026-12-02 05:54:05.675', 'Oo9VKHqoTa7VDuRl2c1Qlmm11LRk09A6', 'Demo Chỉ xem', 'dang_nhap', 'tai_khoan', 'Oo9VKHqoTa7VDuRl2c1Qlmm11LRk09A6', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('47e4d6a0-e542-43c1-bbba-45a2e6e8ac8f', '2026-12-02 05:58:11.377', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('91719e12-917e-49cb-a786-c11bb62e435a', '2026-12-02 06:03:12.544', 'Oo9VKHqoTa7VDuRl2c1Qlmm11LRk09A6', 'Demo Chỉ xem', 'dang_nhap', 'tai_khoan', 'Oo9VKHqoTa7VDuRl2c1Qlmm11LRk09A6', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('c3ab042b-75f6-4cec-ad2d-1d218f2af4a1', '2026-12-02 06:03:14.269', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'dang_nhap', 'tai_khoan', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('736fb8dc-fe8b-4d59-9256-f1f0b4edf738', '2026-12-02 06:18:18.983', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'dang_nhap', 'tai_khoan', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('5b3413c4-0285-41aa-9569-28b405da97b0', '2026-12-02 06:18:38.858', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('b5bf2a42-c43e-4e93-b73c-d28e3e1935f4', '2026-12-02 06:18:51.205', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'ghi_chu', 'phieu_yc', 'a74733aa-aa80-40a8-aeeb-f281204b0d91', NULL, '{"noiDung": "Ghi chú thử khi nghiệm thu 02/12"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('eb5c81b9-94b7-47f9-977a-a54f118c6ec3', '2026-12-03 03:12:52.035', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'dang_nhap', 'tai_khoan', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('77685ce6-e082-4492-83ff-2718c6a53abe', '2026-12-03 03:13:01.925', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('71b7d761-3eda-4875-bf18-f3a32f814f3c', '2026-12-03 03:13:08.932', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'ghi_chu', 'phieu_yc', 'a74733aa-aa80-40a8-aeeb-f281204b0d91', NULL, '{"noiDung": "Ghi chú thử khi nghiệm thu 02/12"}', NULL, NULL);
INSERT INTO public.audit_log VALUES ('319b857e-bef9-4bf4-a2e3-ec231a23ad64', '2026-12-03 03:14:31.44', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'dang_nhap', 'tai_khoan', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('123818bf-43ba-4ce2-a0cb-02b33fd36d1c', '2026-12-03 03:14:34.652', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'dang_nhap', 'tai_khoan', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('31a9a118-0473-4c6e-93b0-fb6d56b12699', '2026-12-03 03:14:36.904', 'gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', 'Demo Kế toán', 'dang_nhap', 'tai_khoan', 'gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('75556835-2de5-40ae-9346-bfd064b497af', '2026-12-03 03:14:39.161', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('a65e0b39-aa87-4637-a4aa-39d141ef67d6', '2026-12-03 03:19:46.151', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('bee2c1b6-0257-4c06-aa8b-71013fe7ca75', '2026-12-03 03:24:45.323', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('1e6a136f-769d-4b96-9f24-727624416c9f', '2026-12-03 03:26:59.119', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);
INSERT INTO public.audit_log VALUES ('ad17bbf4-73e0-4f84-b92c-324aa298bbee', '2026-12-03 03:31:42.579', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'dang_nhap', 'tai_khoan', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, NULL, NULL, NULL);


--
-- Data for Name: calibration; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.calibration VALUES ('8eb8e2e1-1b1a-4654-8541-2490e5b0f388', '1805a460-436f-47c3-83c2-fd0bca6fa873', 'hieu_chuan', '2025-12-10', '2026-12-10', 'Trung tâm Kỹ thuật TCĐLCL 1', 'V01.2025.1234', 'dat', NULL, '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', '2026-11-26 12:38:03.12');
INSERT INTO public.calibration VALUES ('46ada331-a908-4298-8aad-eb924d69ee1e', 'be502e2b-37cd-4ba8-a02a-5cfeed396f92', 'hieu_chuan', '2025-12-22', '2026-12-22', 'Đơn vị hiệu chuẩn ví dụ', 'VD-VD-TS01', 'dat', NULL, '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', '2026-12-02 05:51:25.739');
INSERT INTO public.calibration VALUES ('8ab1af2e-937b-45cc-8222-f6a87f1a88e9', '77a14f2e-1686-472b-b1d5-0b6fad16c3fc', 'hieu_chuan', '2025-11-27', '2026-11-27', 'Đơn vị hiệu chuẩn ví dụ', 'VD-VD-CAN01', 'dat', NULL, '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', '2026-12-02 05:51:25.757');
INSERT INTO public.calibration VALUES ('01e09dd8-45e3-4fde-93f9-880f28564c79', '6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde', 'hieu_chuan', '2026-05-01', '2027-05-01', 'Đơn vị hiệu chuẩn ví dụ', 'VD-VD-MN01', 'dat', NULL, '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', '2026-12-02 05:51:25.774');
INSERT INTO public.calibration VALUES ('accbcaaf-fe36-49b8-91af-d2203039a363', '7fc52922-1408-47de-8713-ea21aa6be993', 'hieu_chuan', '2026-06-20', '2027-06-20', 'Đơn vị hiệu chuẩn ví dụ', 'VD-VD-MK01', 'dat', NULL, '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', '2026-12-02 05:51:25.786');
INSERT INTO public.calibration VALUES ('9651e184-bc57-4620-b54c-4ca9d30d3566', '1ff8a801-fa73-4a88-a2e3-0b7e8f3b180f', 'hieu_chuan', '2026-03-02', '2027-03-02', 'Đơn vị hiệu chuẩn ví dụ', 'VD-VD-SANG', 'dat', NULL, '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', '2026-12-02 05:51:25.798');


--
-- Data for Name: config_version; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.config_version VALUES ('412f5a45-9ccb-4881-ba8a-4c901db159d3', 'bieu_mau', 'BM-GACH-HUT-NUOC', 1, 'Gạch xây – độ hút nước', 'nhap', '{"code": "BM-GACH-HUT-NUOC", "name": "Gạch xây – độ hút nước", "rows": {"count": 5, "label": "Viên"}, "cases": [{"name": "Ca tính tay – trung bình 10,4 %", "expect": {"X_tb": 10.4, "pass": true}, "inputs": {"m0": [2000, 2010, 1990, 2005, 1995], "m1": [2210, 2215, 2200, 2210, 2205]}, "sample": {}, "source": "Ca tự tạo (thay bằng số liệu thật của ASIA ở bước B4)"}, {"name": "Vượt 16 % → không đạt", "expect": {"X_tb": 17, "pass": false}, "inputs": {"m0": [2000, 2000, 2000, 2000, 2000], "m1": [2340, 2350, 2330, 2345, 2335]}, "sample": {}, "source": "Ca tự tạo"}], "notes": "Độ hút nước tính trên khối lượng khô (m0) theo TCVN 6355-4:2009 – theo xác nhận của ASIA chỉ làm độ hút nước, không làm hệ số bão hòa.", "inputs": [{"key": "m0", "unit": "g", "label": "Khối lượng viên khô (sấy đến khối lượng không đổi)", "range": [100, 20000], "perRow": true}, {"key": "m1", "unit": "g", "label": "Khối lượng viên bão hòa nước", "range": [100, 25000], "perRow": true}], "stages": [{"name": "Sấy khô", "hours": 24}, {"name": "Ngâm nước", "hours": 24}], "results": [{"key": "X_tb", "expr": "TRUNG_BINH(X)", "step": 0.1, "unit": "%", "label": "Độ hút nước trung bình"}], "version": 1, "formulas": [{"key": "X", "expr": "(m1 - m0) / m0 * 100", "unit": "%", "label": "Độ hút nước từng viên", "perRow": true}], "standard": "TCVN 6355-4:2009", "verification": ["V01", "V05"], "parameterCodes": ["CT-07-04"], "requirementSet": "YC-GACH-DAT-SET"}', 'cc0899a4a18b8df2', 'Nạp từ tệp cau-hinh/bieu-mau/gach-dat-set-hut-nuoc.json', NULL, NULL, '2026-11-26 13:01:36.05', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('69ab87f7-5968-4332-8e64-3ae0b6ec50f4', 'bieu_mau', 'BM-GACH-NEN', 1, 'Gạch xây – cường độ bền nén', 'phat_hanh', '{"code": "BM-GACH-NEN", "name": "Gạch xây – cường độ bền nén", "rows": {"count": 5, "label": "Viên"}, "cases": [{"name": "Mẫu 67 – gạch đất sét nung mác 7,5", "expect": {"R_tb": 8.2, "pass": true, "R_min": 7.6, "rejected": ""}, "inputs": {"P": [78.96, 83.21, 74.02, 89.88, 74.81], "a1": [105, 106, 103, 103, 105], "a2": [105, 106, 103, 103, 105], "b1": [95, 94, 94, 95, 93], "b2": [95, 94, 94, 95, 93]}, "sample": {"mac": 7.5}, "source": "Bảng thử nghiệm Excel của ASIA (nhóm Gạch xây), mẫu số 67"}, {"name": "Một viên lệch nhiều → loại viên đó", "expect": {"R_tb": 8, "pass": true, "R_min": 7.8, "rejected": "5"}, "inputs": {"P": [80, 82, 78, 81, 200], "a1": [100, 100, 100, 100, 100], "a2": [100, 100, 100, 100, 100], "b1": [100, 100, 100, 100, 100], "b2": [100, 100, 100, 100, 100]}, "sample": {"mac": 7.5}, "source": "Ca tự tạo kiểm tra quy tắc loại mẫu"}, {"name": "Hai viên lệch nhiều → phải thử lại", "expect": {"retest": true}, "inputs": {"P": [80, 82, 30, 81, 200], "a1": [100, 100, 100, 100, 100], "a2": [100, 100, 100, 100, 100], "b1": [100, 100, 100, 100, 100], "b2": [100, 100, 100, 100, 100]}, "sample": {"mac": 7.5}, "source": "Ca tự tạo kiểm tra quy tắc loại mẫu"}, {"name": "Không đạt mác 10", "expect": {"R_tb": 8.2, "pass": false}, "inputs": {"P": [78.96, 83.21, 74.02, 89.88, 74.81], "a1": [105, 106, 103, 103, 105], "a2": [105, 106, 103, 103, 105], "b1": [95, 94, 94, 95, 93], "b2": [95, 94, 94, 95, 93]}, "sample": {"mac": 10}, "source": "Ca tự tạo dùng số liệu mẫu 67 nhưng khai mác 10"}], "notes": "Tính trên giá trị đầy đủ của từng viên, chỉ làm tròn ở kết quả công bố (0,1 MPa). Excel cũ hiển thị từng viên 2 chữ số (7,65) – nếu làm tròn từng viên trước thì R_min = 7,7; phần mềm không làm tròn trung gian để tránh làm tròn hai lần.", "inputs": [{"key": "a1", "unit": "mm", "label": "Mặt trên – dài", "range": [40, 400], "perRow": true}, {"key": "b1", "unit": "mm", "label": "Mặt trên – rộng", "range": [40, 400], "perRow": true}, {"key": "a2", "unit": "mm", "label": "Mặt dưới – dài", "range": [40, 400], "perRow": true}, {"key": "b2", "unit": "mm", "label": "Mặt dưới – rộng", "range": [40, 400], "perRow": true}, {"key": "P", "unit": "kN", "label": "Lực phá hủy", "range": [1, 2000], "perRow": true}], "stages": [{"days": 3, "name": "Ngâm/dưỡng mẫu, trát mặt"}, {"name": "Nén mẫu", "hours": 1}], "outlier": {"var": "R", "basis": "TCVN 6355-2:2009 – cần đối chiếu bản gốc (V02)", "minKeep": 4, "maxReject": 1, "thresholdPct": 35}, "results": [{"key": "R_tb", "expr": "TRUNG_BINH(R_hop_le)", "step": 0.1, "unit": "MPa", "label": "Cường độ nén trung bình"}, {"key": "R_min", "expr": "NHO_NHAT(R_hop_le)", "step": 0.1, "unit": "MPa", "label": "Cường độ nén nhỏ nhất của một viên"}], "version": 1, "formulas": [{"key": "S", "expr": "(a1 * b1 + a2 * b2) / 2", "unit": "mm²", "label": "Diện tích chịu nén", "perRow": true}, {"key": "R", "expr": "P * 1000 / S", "unit": "MPa", "label": "Cường độ nén từng viên", "perRow": true}], "standard": "TCVN 6355-2:2009", "sampleParams": [{"key": "mac", "unit": "MPa", "label": "Mác gạch công bố"}], "verification": ["V02", "V03", "V05"], "parameterCodes": ["CT-07-02"], "requirementSet": "YC-GACH-DAT-SET"}', '51589defe30385f6', 'Nạp từ tệp cau-hinh/bieu-mau/gach-dat-set-nen.json', '{"at": "2026-11-26T13:02:23.780Z", "total": 4, "passed": 4}', NULL, '2026-11-26 13:01:36.057', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', '2026-11-26 13:02:23.78', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', '2026-11-26 13:43:08.604', NULL, NULL);
INSERT INTO public.config_version VALUES ('89f04142-2847-4046-a181-faef41ebae14', 'muc_yeu_cau', 'YC-GACH-DAT-SET', 1, 'Gạch đất sét nung – mức yêu cầu', 'cho_duyet', '{"code": "YC-GACH-DAT-SET", "name": "Gạch đất sét nung – mức yêu cầu", "rules": [{"by": "mac", "op": ">=", "key": "nen_tb", "label": "Cường độ nén trung bình", "print": "≥ {v} MPa", "table": {"5": 5, "10": 10, "15": 15, "20": 20, "7.5": 7.5, "12.5": 12.5}, "result": "R_tb"}, {"by": "mac", "op": ">=", "key": "nen_min", "label": "Cường độ nén nhỏ nhất một viên", "print": "≥ {v} MPa", "table": {"5": 3.5, "10": 7.5, "15": 12.5, "20": 15, "7.5": 5, "12.5": 10}, "result": "R_min"}, {"op": "<=", "key": "hut_nuoc", "label": "Độ hút nước", "print": "≤ {v} %", "value": 16, "result": "X_tb"}], "version": 1, "document": "TCVN 1450/1451 hiện hành, QCVN 16:2023/BXD – cần QLKT đối chiếu bản gốc", "verification": ["V05"]}', '0d06bdaca504daa9', 'Trả về 16 % theo QCVN 16:2023', '{"at": "2026-11-26T13:04:36.528Z", "total": 6, "passed": 6}', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', '2026-11-26 13:01:36.06', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', '2026-11-26 13:04:36.528', NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('e897c1bb-7d12-491e-9ed5-f65647d9d14c', 'bang_tra', 'MAC_DA_XAM_NHAP', 1, 'Mác đá dăm – đá phún xuất xâm nhập, biến chất (TCVN 7570 Bảng 6)', 'nhap', '{"code": "MAC_DA_XAM_NHAP", "kind": "khoang", "name": "Mác đá dăm – đá phún xuất xâm nhập, biến chất (TCVN 7570 Bảng 6)", "bands": [{"to": 12, "value": 140}, {"to": 16, "from": 12, "value": 120}, {"to": 20, "from": 16, "value": 100}, {"to": 25, "from": 20, "value": 80}, {"to": 34, "from": 25, "value": 60}], "closed": "upper", "xLabel": "Độ nén dập bão hòa (%)", "version": 1, "verification": ["V13"]}', 'c106e59d9c8d81aa', 'Nạp từ tệp cau-hinh/bang-tra/mac-da-xam-nhap.json', NULL, NULL, '2026-11-26 13:41:25.167', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('e47bba7b-dd40-4ad0-83f1-29a1c5c6870f', 'bieu_mau', 'BM-CLL-BUN', 1, 'Cốt liệu lớn – hàm lượng bùn, bụi, sét', 'nhap', '{"code": "BM-CLL-BUN", "name": "Cốt liệu lớn – hàm lượng bùn, bụi, sét", "rows": {"count": 2, "label": "Lần", "labels": ["1", "2"]}, "cases": [{"name": "Đá 5-10, cấp BT trên B30", "expect": {"pass": true, "bbs_tb": 0.9}, "inputs": {"m1": [642, 708], "m2": [636.29, 701.27]}, "sample": {"cap_bt": "tren_B30"}, "source": "Excel STT 62: M1 642 → 636,29 g; M2 708 → 701,27 g (Excel 0,89 / 0,95 → TB 0,92)"}, {"name": "Chưa khai cấp bê tông → in đủ các mức, không kết luận", "expect": {"bbs_tb": 0.9}, "inputs": {"m1": [642, 708], "m2": [636.29, 701.27]}, "sample": {}, "source": "Ca tự tạo"}], "notes": "Excel hiện gõ thẳng % bùn bụi sét rồi tính ngược khối lượng sau rửa – phần mềm bắt buộc nhập khối lượng cân thực tế (quy tắc số đo gốc bắt buộc).", "inputs": [{"key": "m1", "unit": "g", "label": "Khối lượng mẫu trước khi rửa", "range": [100, 50000], "perRow": true}, {"key": "m2", "unit": "g", "label": "Khối lượng mẫu sau khi rửa, sấy", "range": [100, 50000], "perRow": true}], "stages": [{"name": "Sấy mẫu", "hours": 24}, {"name": "Ngâm, rửa đến nước trong", "hours": 2}, {"name": "Sấy lại, cân", "hours": 24}], "results": [{"key": "bbs_tb", "expr": "TRUNG_BINH(bbs)", "step": 0.1, "unit": "%", "label": "Hàm lượng bùn, bụi, sét"}], "version": 1, "formulas": [{"key": "bbs", "expr": "(m1 - m2) / m1 * 100", "unit": "%", "label": "Bùn bụi sét từng lần", "perRow": true}], "standard": "TCVN 7572-8:2006", "warnings": [{"code": "K02", "when": "LON_NHAT(bbs) - NHO_NHAT(bbs) > 0.5", "level": "canh_bao", "message": "Hai lần thử chênh nhau > 0,5 % – kiểm tra lại thao tác rửa/sấy"}], "sampleParams": [{"key": "cap_bt", "label": "Cấp bê tông dự kiến", "options": [{"label": "Trên B30", "value": "tren_B30"}, {"label": "Trên B25 đến B30", "value": "B25_B30"}, {"label": "B15 đến B25", "value": "B15_B25"}, {"label": "Dưới B15", "value": "duoi_B15"}]}], "verification": ["V10", "V18"], "parameterCodes": ["CT-03-06"], "requirementSet": "YC-CLL"}', 'b14d45150ae7bcd1', 'Nạp từ tệp cau-hinh/bieu-mau/cll-bun-bui-set.json', NULL, NULL, '2026-11-26 13:41:25.119', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('f2889c1b-2d90-46f9-88b8-74ed44325c2b', 'bieu_mau', 'BM-CLL-LA', 1, 'Cốt liệu lớn – độ hao mòn Los Angeles', 'nhap', '{"code": "BM-CLL-LA", "name": "Cốt liệu lớn – độ hao mòn Los Angeles", "rows": {"count": 0, "label": "Lần", "labels": []}, "cases": [{"name": "Đá 5-10 – cấp phối D", "expect": {"LA": 11.1, "pass": true}, "inputs": {"m0": 5040, "m1": 4483, "cap_phoi": "D"}, "sample": {}, "source": "Excel STT 62: 5040 → 4483 g (Excel 11,05)"}, {"name": "Đá 10-40 – cấp phối D", "expect": {"LA": 9.2, "pass": true}, "inputs": {"m0": 5274, "m1": 4788, "cap_phoi": "D"}, "sample": {}, "source": "Excel BB ĐÁ 10-40 (7.10): 5274 → 4788 g (Excel 9,22)"}], "notes": "Số bi theo cấp phối: A 12, B 11, C 8, D 6; 500 vòng (V10).", "inputs": [{"key": "cap_phoi", "kind": "chon", "label": "Cấp phối thử", "perRow": false, "options": ["A", "B", "C", "D"]}, {"key": "m0", "unit": "g", "label": "Khối lượng mẫu ban đầu", "range": [1000, 20000], "perRow": false}, {"key": "m1", "unit": "g", "label": "Khối lượng còn lại trên sàng 1,7 mm", "range": [0, 20000], "perRow": false}], "results": [{"key": "LA", "expr": "(m0 - m1) / m0 * 100", "step": 0.1, "unit": "%", "label": "Độ hao mòn Los Angeles"}], "version": 1, "formulas": [], "standard": "TCVN 7572-12:2006", "warnings": [{"code": "K01", "when": "m1 > m0", "level": "canh_bao", "message": "Khối lượng sau thử lớn hơn ban đầu – kiểm tra số cân"}], "verification": ["V10", "V18"], "parameterCodes": ["CT-03-12"], "requirementSet": "YC-CLL"}', '981f63aead024ecd', 'Nạp từ tệp cau-hinh/bieu-mau/cll-los-angeles.json', NULL, NULL, '2026-11-26 13:41:25.131', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('a7b1a2ca-3e8d-4cba-abd1-8729e4f17be6', 'bieu_mau', 'BM-CLL-NEN-DAP', 1, 'Cốt liệu lớn – độ nén dập trạng thái bão hòa & mác đá', 'nhap', '{"code": "BM-CLL-NEN-DAP", "name": "Cốt liệu lớn – độ nén dập trạng thái bão hòa & mác đá", "rows": {"count": 0, "label": "Lần", "labels": []}, "cases": [{"name": "Đá 5-10, đá gốc trầm tích", "expect": {"Nd_kq": 12.6, "mac_da": 100}, "inputs": {"D": "75", "m1": 429, "m2": 375}, "sample": {"loai": "da_dam", "loai_da_goc": "tram_tich"}, "source": "Excel STT 62: 429 → 375 g (Excel 12,59; mác ghi tay 100)"}, {"name": "Đá 10-40, xi lanh 150", "expect": {"Nd_kq": 12.7, "mac_da": 100}, "inputs": {"D": "150", "m1": 3119, "m2": 2722}, "sample": {"loai": "da_dam", "loai_da_goc": "tram_tich"}, "source": "Excel BB ĐÁ 10-40 (7.10): 3119 → 2722 g (Excel 12,73; mác 100)"}, {"name": "Sỏi, cấp BT B15–B25: nén dập 12,7 % ≥ 12 → không đạt", "expect": {"pass": false, "mac_da": "Không áp dụng (sỏi)"}, "inputs": {"D": "150", "m1": 3119, "m2": 2722}, "sample": {"loai": "soi", "cap_bt": "B15_B25"}, "source": "Ca tự tạo"}], "notes": "Mác đá tra Bảng 6 TCVN 7570:2006 theo loại đá gốc (bảng tra MAC_DA_*). Excel hiện GÕ TAY mác đá – phần mềm tự tra.", "inputs": [{"key": "D", "kind": "chon", "unit": "mm", "label": "Đường kính xi lanh", "perRow": false, "options": ["75", "150"]}, {"key": "m1", "unit": "g", "label": "Khối lượng mẫu thử", "range": [100, 10000], "perRow": false}, {"key": "m2", "unit": "g", "label": "Khối lượng còn lại trên sàng kiểm tra", "range": [0, 10000], "perRow": false}], "results": [{"key": "Nd_kq", "expr": "Nd", "step": 0.1, "unit": "%", "label": "Độ nén dập ở trạng thái bão hòa nước"}, {"key": "mac_da", "expr": "NEU(loai == \"da_dam\", NEU(loai_da_goc == \"tram_tich\", TRA_KHOANG(MAC_DA_TRAM_TICH, LAM_TRON(Nd, 0.1)), NEU(loai_da_goc == \"xam_nhap\", TRA_KHOANG(MAC_DA_XAM_NHAP, LAM_TRON(Nd, 0.1)), TRA_KHOANG(MAC_DA_PHUN_TRAO, LAM_TRON(Nd, 0.1)))), 0)", "step": 1, "text": {"0": "Không áp dụng (sỏi)"}, "unit": "MPa", "label": "Mác đá dăm (theo độ nén dập bão hòa)"}], "version": 1, "formulas": [{"key": "Nd", "expr": "(m1 - m2) / m1 * 100", "unit": "%", "label": "Độ nén dập", "perRow": false}], "standard": "TCVN 7572-11:2006", "sampleParams": [{"key": "loai", "label": "Loại cốt liệu", "options": [{"label": "Đá dăm", "value": "da_dam"}, {"label": "Sỏi", "value": "soi"}, {"label": "Sỏi dăm", "value": "soi_dam"}]}, {"key": "loai_da_goc", "label": "Loại đá gốc", "options": [{"label": "Trầm tích", "value": "tram_tich"}, {"label": "Phún xuất xâm nhập, biến chất", "value": "xam_nhap"}, {"label": "Phún xuất phun trào", "value": "phun_trao"}]}, {"key": "cap_bt", "label": "Cấp bê tông dự kiến", "options": [{"label": "Trên B30", "value": "tren_B30"}, {"label": "Trên B25 đến B30", "value": "B25_B30"}, {"label": "B15 đến B25", "value": "B15_B25"}, {"label": "Dưới B15", "value": "duoi_B15"}]}], "verification": ["V10", "V13", "V23"], "parameterCodes": ["CT-03-11"], "requirementSet": "YC-CLL"}', '435a1766cd0b77cc', 'Nạp từ tệp cau-hinh/bieu-mau/cll-nen-dap.json', NULL, NULL, '2026-11-26 13:41:25.135', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('65f1a6f4-1c5a-4aaf-a1f9-7a06d2f6ab17', 'bieu_mau', 'BM-CLL-TPH', 1, 'Cốt liệu lớn – thành phần hạt', 'nhap', '{"code": "BM-CLL-TPH", "name": "Cốt liệu lớn – thành phần hạt", "rows": {"by": "co_hat", "sets": {"5-10": ["10", "5", "<5"], "5-20": ["20", "10", "5", "<5"], "5-40": ["40", "20", "5", "<5"], "5-70": ["70", "40", "5", "<5"], "10-40": ["40", "20", "10", "<10"], "10-70": ["70", "40", "10", "<10"], "20-70": ["70", "40", "20", "<20"]}, "count": 0, "label": "Sàng"}, "cases": [{"name": "Đá 5-10", "expect": {"pass": true, "tich_luy_kq": [6.5, 95.3, 100]}, "inputs": {"sot_g": [216, 2957, 158]}, "sample": {"co_hat": "5-10"}, "source": "Excel cốt liệu lớn, sheet ĐÁ 5-10 (10.10) STT 62 (Excel 2 số lẻ: 6,48 / 95,26 / 100)"}, {"name": "Đá 5-20", "expect": {"pass": true, "tich_luy_kq": [4, 50.9, 96.8, 100]}, "inputs": {"sot_g": [251, 2941, 2882, 201]}, "sample": {"co_hat": "5-20"}, "source": "Excel sheet ĐÁ 5-20 (10.10) – 4,00 / 50,87 / 96,80 / 100"}, {"name": "Đá 10-40", "expect": {"pass": true, "tich_luy_kq": [7.4, 53.9, 95.2, 100]}, "inputs": {"sot_g": [473, 2983, 2644, 310]}, "sample": {"co_hat": "10-40"}, "source": "Excel sheet ĐÁ 10-40 (7.10) – 7,38 / 53,92 / 95,16 / 100"}, {"name": "Đá 20-70", "expect": {"pass": true, "tich_luy_kq": [9, 55.6, 93.7, 100]}, "inputs": {"sot_g": [1089, 5628, 4591, 766]}, "sample": {"co_hat": "20-70"}, "source": "Excel sheet ĐÁ 20-70 (7.10) – 9,02 / 55,63 / 93,66 / 100"}, {"name": "Sót trên Dmax 15 % → ngoài bao cấp phối", "expect": {"pass": false}, "inputs": {"sot_g": [900, 2500, 2500, 100]}, "sample": {"co_hat": "5-20"}, "source": "Ca tự tạo"}], "notes": "Bộ sàng và bao cấp phối theo TCVN 7570:2006 (Bảng 3) như trong Excel ASIA; hàng cuối là phần lọt sàng Dmin. Báo cáo 0,1 % (Tài liệu 03 mục 5.3) – Excel đang in 2 số lẻ.", "inputs": [{"key": "sot_g", "unit": "g", "label": "Lượng sót trên sàng", "range": [0, 100000], "perRow": true}], "stages": [{"name": "Sấy mẫu đến khối lượng không đổi", "hours": 24}, {"name": "Sàng, cân"}], "results": [{"key": "sot_rieng", "expr": "sot_pt", "step": 0.1, "unit": "%", "label": "Lượng sót riêng trên sàng", "perRow": true}, {"key": "tich_luy_kq", "expr": "tich_luy", "step": 0.1, "unit": "%", "label": "Lượng sót tích lũy trên sàng", "perRow": true}], "version": 1, "formulas": [{"key": "tong", "expr": "TONG(sot_g)", "unit": "g", "label": "Tổng khối lượng", "perRow": false}, {"key": "sot_pt", "expr": "sot_g * 100 / tong", "unit": "%", "label": "Sót riêng", "perRow": true}, {"key": "tich_luy", "expr": "CONG_DON(sot_pt)", "unit": "%", "label": "Sót tích lũy", "perRow": false, "series": true}], "standard": "TCVN 7572-2:2006", "sampleParams": [{"key": "co_hat", "unit": "mm", "label": "Cỡ hạt", "options": [{"label": "5-10 mm", "value": "5-10"}, {"label": "5-20 mm", "value": "5-20"}, {"label": "5-40 mm", "value": "5-40"}, {"label": "5-70 mm", "value": "5-70"}, {"label": "10-40 mm", "value": "10-40"}, {"label": "10-70 mm", "value": "10-70"}, {"label": "20-70 mm", "value": "20-70"}]}], "verification": ["V10", "V13", "V18"], "parameterCodes": ["CT-03-01"], "requirementSet": "YC-CLL"}', 'a9ff6ad8193f01e1', 'Nạp từ tệp cau-hinh/bieu-mau/cll-thanh-phan-hat.json', NULL, NULL, '2026-11-26 13:41:25.137', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('3c7495c5-fe4a-4e29-bbb0-2b46bac0b7a9', 'bieu_mau', 'BM-CLL-THOI-DET', 1, 'Cốt liệu lớn – hàm lượng hạt thoi dẹt', 'nhap', '{"code": "BM-CLL-THOI-DET", "name": "Cốt liệu lớn – hàm lượng hạt thoi dẹt", "rows": {"by": "co_hat", "sets": {"5-10": ["5-10"], "5-20": ["10-20", "5-10"], "5-40": ["20-40", "10-20", "5-10"], "5-70": ["40-70", "20-40", "10-20", "5-10"], "10-40": ["20-40", "10-20"], "10-70": ["40-70", "20-40", "10-20"], "20-70": ["40-70", "20-40"]}, "count": 0, "label": "Cỡ hạt"}, "cases": [{"name": "Đá 5-10", "expect": {"pass": true, "td_tong": 12.8}, "inputs": {"G": [304], "H": [39], "a": [88.77]}, "sample": {"cap_bt": "tren_B30", "co_hat": "5-10"}, "source": "Excel STT 62: G 304, H 39 (Excel 12,83)"}, {"name": "Đá 10-40 – trung bình có trọng số theo % sót riêng", "expect": {"pass": true, "td_tong": 6.5}, "inputs": {"G": [692, 544], "H": [47, 34], "a": [46.54, 41.25]}, "sample": {"cap_bt": "B15_B25", "co_hat": "10-40"}, "source": "Excel BB ĐÁ 10-40 (7.10): 692/47 và 544/34; Excel CỘNG THẲNG 6,79 + 6,25 = 13,04 % (khác TCVN 7572-13)"}], "notes": "Chỉ thử các cỡ hạt có sót riêng ≥ 5 % (để trống các cỡ còn lại). Kết quả = Σ(thoi dẹt từng cỡ × % sót riêng) / Σ(% sót riêng). Excel ASIA cộng thẳng tỷ lệ các cỡ – cần QLKT xác nhận (L18).", "inputs": [{"key": "G", "unit": "g", "label": "Khối lượng mẫu thử", "range": [50, 50000], "perRow": true, "required": false}, {"key": "H", "unit": "g", "label": "Khối lượng hạt thoi dẹt", "range": [0, 50000], "perRow": true, "required": false}, {"key": "a", "unit": "%", "label": "Sót riêng của cỡ hạt (từ thành phần hạt)", "range": [0, 100], "perRow": true, "required": false}], "results": [{"key": "td_tong", "expr": "TONG(tda) / TONG(a_dung)", "step": 0.1, "unit": "%", "label": "Hàm lượng hạt thoi dẹt"}], "version": 1, "formulas": [{"key": "td", "expr": "H / G * 100", "unit": "%", "label": "Thoi dẹt từng cỡ", "perRow": true}, {"key": "a_dung", "expr": "NEU(td >= 0, a, 0)", "unit": "%", "label": "Trọng số dùng", "perRow": true}, {"key": "tda", "expr": "td * a_dung", "perRow": true}], "standard": "TCVN 7572-13:2006", "sampleParams": [{"key": "co_hat", "unit": "mm", "label": "Cỡ hạt", "options": [{"label": "5-10 mm", "value": "5-10"}, {"label": "5-20 mm", "value": "5-20"}, {"label": "5-40 mm", "value": "5-40"}, {"label": "5-70 mm", "value": "5-70"}, {"label": "10-40 mm", "value": "10-40"}, {"label": "10-70 mm", "value": "10-70"}, {"label": "20-70 mm", "value": "20-70"}]}, {"key": "cap_bt", "label": "Cấp bê tông dự kiến", "options": [{"label": "Trên B30", "value": "tren_B30"}, {"label": "Trên B25 đến B30", "value": "B25_B30"}, {"label": "B15 đến B25", "value": "B15_B25"}, {"label": "Dưới B15", "value": "duoi_B15"}]}], "verification": ["V10", "V18", "V22"], "parameterCodes": ["CT-03-02"], "requirementSet": "YC-CLL"}', 'f5a4e729c196768b', 'Nạp từ tệp cau-hinh/bieu-mau/cll-thoi-det.json', NULL, NULL, '2026-11-26 13:41:25.147', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('feb8cfdf-61fc-416f-902c-52852d5f9cc5', 'bieu_mau', 'BM-CLL-KIEM', 1, 'Cốt liệu lớn – khả năng phản ứng kiềm-silic (phương pháp hóa)', 'nhap', '{"code": "BM-CLL-KIEM", "name": "Cốt liệu lớn – khả năng phản ứng kiềm-silic (phương pháp hóa)", "rows": {"count": 3, "label": "Lần", "labels": ["1", "2", "3"]}, "cases": [{"name": "Đá 10-40", "expect": {"pass": true, "vung": "Trong vùng cốt liệu vô hại", "Rc_kq": 267.3, "Sc_kq": 42}, "inputs": {"C": 0.05, "V2": [13.25, 14.25, 13.354], "V3": [18.25, 19.32, 19.32], "g1": [30.1052, 30.3152, 31.0122], "g2": [30.0916, 30.3032, 31]}, "sample": {}, "source": "Excel BB ĐÁ 10-40 (7.10): Sc 45,29 / 39,96 / 40,63; Rc 250 / 253,5 / 298,3 (Excel GÕ TAY ''Trong vùng CL vô hại'')"}, {"name": "Sc lớn hơn Rc → ngoài vùng vô hại", "expect": {"pass": false, "vung": "Ngoài vùng vô hại – cần thử bổ sung bằng phương pháp thanh vữa"}, "inputs": {"C": 0.05, "V2": [18, 18, 18], "V3": [19, 19, 19], "g1": [30.2, 30.2, 30.2], "g2": [30, 30, 30]}, "sample": {}, "source": "Ca tự tạo"}], "notes": "Ranh giới vùng vô hại theo biểu đồ Sc–Rc (Rc ≥ 70: Sc ≤ Rc; Rc < 70: Sc ≤ 35 + Rc/2) – soạn theo thông lệ, BẮT BUỘC QLKT đối chiếu TCVN 7572-14 (V12). Mã CT-03-20 bổ sung ở B9 – ASIA điền giá.", "inputs": [{"key": "g1", "unit": "g", "label": "Chén + SiO₂", "range": [1, 200], "perRow": true}, {"key": "g2", "unit": "g", "label": "Chén + tạp chất", "range": [1, 200], "perRow": true}, {"key": "V2", "unit": "ml", "label": "Thể tích HCl mẫu thử (V2)", "range": [0, 100], "perRow": true}, {"key": "V3", "unit": "ml", "label": "Thể tích HCl mẫu trắng (V3)", "range": [0, 100], "perRow": true}, {"key": "C", "unit": "N", "label": "Nồng độ HCl", "range": [0.001, 1], "perRow": false}], "results": [{"key": "Sc_kq", "expr": "Sc_tb", "step": 0.1, "unit": "mmol/L", "label": "Hàm lượng SiO₂ hòa tan (Sc)"}, {"key": "Rc_kq", "expr": "Rc_tb", "step": 0.1, "unit": "mmol/L", "label": "Độ giảm kiềm (Rc)"}, {"key": "vung", "expr": "NEU(Rc_tb >= 70, NEU(Sc_tb <= Rc_tb, 1, 0), NEU(Sc_tb <= 35 + Rc_tb / 2, 1, 0))", "step": 1, "text": {"0": "Ngoài vùng vô hại – cần thử bổ sung bằng phương pháp thanh vữa", "1": "Trong vùng cốt liệu vô hại"}, "label": "Khả năng phản ứng kiềm"}], "version": 1, "formulas": [{"key": "Sc", "expr": "3330 * (g1 - g2)", "unit": "mmol/L", "label": "SiO₂ hòa tan Sc", "perRow": true}, {"key": "Rc", "expr": "(20 * C / V_mau) * (V3 - V2) * 1000", "unit": "mmol/L", "label": "Độ giảm kiềm Rc", "perRow": true}, {"key": "Sc_tb", "expr": "TRUNG_BINH(Sc)", "perRow": false}, {"key": "Rc_tb", "expr": "TRUNG_BINH(Rc)", "perRow": false}], "standard": "TCVN 7572-14:2006", "constants": {"V_mau": 20}, "verification": ["V12"], "parameterCodes": ["CT-03-20"], "requirementSet": "YC-CLL"}', '153706a5d68c49bf', 'Nạp từ tệp cau-hinh/bieu-mau/cll-kiem-silic.json', NULL, NULL, '2026-11-26 13:41:25.127', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('8cdd7b2b-d11f-4c4a-8a94-30b2aa198150', 'bang_tra', 'BANG_K_6477', 1, 'Hệ số hình dạng K – gạch bê tông (TCVN 6477 Phụ lục A)', 'nhap', '{"xs": [40, 50, 65, 100, 150, 200, 250], "ys": [50, 100, 150, 200, 250], "code": "BANG_K_6477", "kind": "2d", "name": "Hệ số hình dạng K – gạch bê tông (TCVN 6477 Phụ lục A)", "values": [[0.8, 0.7, null, null, null], [0.85, 0.75, 0.7, null, null], [0.95, 0.85, 0.75, 0.7, 0.65], [1.15, 1, 0.9, 0.8, 0.75], [1.3, 1.2, 1.1, 1, 0.95], [1.45, 1.35, 1.25, 1.15, 1.1], [1.55, 1.45, 1.35, 1.25, 1.15]], "xLabel": "Chiều cao mẫu (mm)", "yLabel": "Chiều rộng mẫu (mm)", "version": 1, "verification": ["V07"]}', '3088cd199ecc50d8', 'Nạp từ tệp cau-hinh/bang-tra/he-so-hinh-dang-k.json', NULL, NULL, '2026-11-26 15:00:43.925', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('19d965c5-8a85-40a9-ae85-05edf495fbdc', 'bieu_mau', 'BM-ONG-HUT', 1, 'Ống nhựa – độ hấp thụ nước (60 °C/5 h)', 'nhap', '{"code": "BM-ONG-HUT", "name": "Ống nhựa – độ hấp thụ nước (60 °C/5 h)", "rows": {"count": 0, "label": "Lần", "labels": []}, "cases": [{"name": "Lô 240470.01", "expect": {"hut": 0.054, "pass": true}, "inputs": {"m0": 100, "m1": 100.054}, "sample": {}, "source": "Excel ống HDPEx sheet 25 (lô 240470.01, HDPEx/195): kết quả 0,054 % – khối lượng DỰNG LẠI"}], "inputs": [{"key": "m0", "unit": "g", "label": "Khối lượng trước ngâm", "range": [0.1, 10000], "perRow": false}, {"key": "m1", "unit": "g", "label": "Khối lượng sau ngâm", "range": [0.1, 10000], "perRow": false}], "stages": [{"name": "Ngâm nước 60 °C", "hours": 5}, {"name": "Lau khô, cân"}], "results": [{"key": "hut", "expr": "(m1 - m0) / m0 * 100", "step": 0.001, "unit": "%", "label": "Độ hấp thụ nước"}], "version": 1, "formulas": [], "standard": "TCVN 8699:2011", "verification": ["V17"], "parameterCodes": ["CT-19-06"], "requirementSet": "YC-ONG"}', 'cf617db25d0048bb', 'Nạp từ tệp cau-hinh/bieu-mau/ong-hut.json', NULL, NULL, '2026-11-26 15:06:03.182', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('30f92570-d350-4a63-8167-12a7c31dd77d', 'bieu_mau', 'BM-GACH-HUT-NUOC', 2, 'Gạch xây – độ hút nước', 'nhap', '{"code": "BM-GACH-HUT-NUOC", "name": "Gạch xây – độ hút nước", "rows": {"count": 5, "label": "Viên"}, "cases": [{"name": "Mẫu 67 – theo TCVN 6355-4 (chia khối lượng khô)", "expect": {"X_tb": 10.4, "pass": true}, "inputs": {"m0": [1903, 1912, 1899, 1926, 1926], "m1": [2100, 2115, 2088, 2130, 2132]}, "sample": {}, "source": "Excel gạch xây, sheet 67 (18901.26) – Excel cũ ra 9,5 % do chia khối lượng sau ngâm (L1)"}, {"name": "Vượt 16 % → không đạt", "expect": {"X_tb": 17, "pass": false}, "inputs": {"m0": [2000, 2000, 2000, 2000, 2000], "m1": [2340, 2350, 2330, 2345, 2335]}, "sample": {}, "source": "Ca tự tạo"}], "notes": "Độ hút nước tính trên khối lượng khô (m0) theo TCVN 6355-4:2009 – theo xác nhận của ASIA chỉ làm độ hút nước, không làm hệ số bão hòa.", "inputs": [{"key": "m0", "unit": "g", "label": "Khối lượng viên khô (sấy đến khối lượng không đổi)", "range": [100, 20000], "perRow": true}, {"key": "m1", "unit": "g", "label": "Khối lượng viên sau khi ngâm nước", "range": [100, 25000], "perRow": true}], "stages": [{"name": "Sấy 105–110 °C đến khối lượng không đổi (2 lần cân cách ≥ 3 h, chênh ≤ 0,2 %)", "hours": 24}, {"name": "Để nguội", "hours": 2}, {"name": "Ngâm nước 27 ± 2 °C, mực nước cao hơn mẫu ≥ 20 mm", "hours": 24}, {"name": "Lau mặt, cân trong ≤ 3 phút sau khi vớt"}], "results": [{"key": "X_tb", "expr": "TRUNG_BINH(X)", "step": 0.1, "unit": "%", "label": "Độ hút nước trung bình"}], "version": 2, "formulas": [{"key": "X", "expr": "(m1 - m0) / m0 * 100", "unit": "%", "label": "Độ hút nước từng viên", "perRow": true}], "standard": "TCVN 6355-4:2009", "verification": ["V01", "V05"], "parameterCodes": ["CT-07-04"], "requirementSet": "YC-GACH-DAT-SET"}', '7e09a4d16852abf2', 'Nạp từ tệp cau-hinh/bieu-mau/gach-dat-set-hut-nuoc.json', NULL, NULL, '2026-11-26 13:41:25.151', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('5b46ebed-5161-46d4-968a-f713d31fe665', 'bieu_mau', 'BM-GACH-UON', 1, 'Gạch xây – cường độ bền uốn', 'nhap', '{"code": "BM-GACH-UON", "name": "Gạch xây – cường độ bền uốn", "rows": {"count": 5, "label": "Viên"}, "cases": [{"name": "Mẫu 67 – gạch mác 10", "expect": {"pass": true, "Ru_tb": 2.2, "Ru_min": 1.7}, "inputs": {"L": 150, "P": [2.88, 2.74, 2.06, 3.18, 3.33], "b": [95, 94, 96, 94, 94], "h": [55, 55, 54, 56, 55]}, "sample": {"mac": 10}, "source": "Excel gạch xây, sheet 67 (Excel làm tròn 0,01: TB 2,23)"}, {"name": "Khoảng gối 120 mm → cảnh báo sai lệch phương pháp", "expect": {"flags": "SAI_LECH_PP"}, "inputs": {"L": 120, "P": [2.88, 2.74, 2.06, 3.18, 3.33], "b": [95, 94, 96, 94, 94], "h": [55, 55, 54, 56, 55]}, "sample": {"mac": 10}, "source": "Ca tự tạo"}], "notes": "Công thức 3PL/(2bh²), làm tròn 0,1 MPa theo thông lệ – chờ QLKT đối chiếu TCVN 6355-3 bản gốc (V04): khoảng gối, có loại viên lệch hay không, độ chính xác báo cáo.", "inputs": [{"key": "b", "unit": "mm", "label": "Chiều rộng", "range": [40, 300], "perRow": true}, {"key": "h", "unit": "mm", "label": "Chiều cao", "range": [20, 300], "perRow": true}, {"key": "P", "unit": "kN", "label": "Lực phá hủy", "range": [0.1, 200], "perRow": true}, {"key": "L", "unit": "mm", "label": "Khoảng cách gối", "range": [50, 400], "perRow": false}], "stages": [{"days": 3, "name": "Ngâm/dưỡng mẫu, trát gối"}, {"name": "Uốn mẫu", "hours": 1}], "results": [{"key": "Ru_tb", "expr": "TRUNG_BINH(Ru)", "step": 0.1, "unit": "MPa", "label": "Cường độ uốn trung bình"}, {"key": "Ru_min", "expr": "NHO_NHAT(Ru)", "step": 0.1, "unit": "MPa", "label": "Cường độ uốn nhỏ nhất của một viên"}], "version": 1, "formulas": [{"key": "Ru", "expr": "3 * P * L / (2 * b * h ^ 2) * 1000", "unit": "MPa", "label": "Cường độ uốn từng viên", "perRow": true}], "standard": "TCVN 6355-3:2009", "warnings": [{"code": "SAI_LECH_PP", "when": "L < 150 or L > 200", "level": "canh_bao", "message": "Khoảng cách gối ngoài 150–200 mm – chiều dài mẫu không phù hợp để thử theo TCVN 6355-3; nếu vẫn thử phải ghi sai lệch phương pháp trên phiếu"}], "sampleParams": [{"key": "mac", "unit": "MPa", "label": "Mác gạch công bố"}], "verification": ["V04", "V05"], "parameterCodes": ["CT-07-03"], "requirementSet": "YC-GACH-DAT-SET"}', '82bf1204a2a27d88', 'Nạp từ tệp cau-hinh/bieu-mau/gach-dat-set-uon.json', NULL, NULL, '2026-11-26 13:41:25.155', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('eae70f8f-f7af-4ff3-a6c8-ad9940c510ad', 'muc_yeu_cau', 'YC-CLL', 1, 'Cốt liệu lớn cho bê tông và vữa – mức yêu cầu', 'nhap', '{"code": "YC-CLL", "name": "Cốt liệu lớn cho bê tông và vữa – mức yêu cầu", "rules": [{"by": "co_hat", "op": "envelope", "key": "cap_phoi", "label": "Thành phần hạt", "print": "Bao cấp phối cỡ hạt {v} mm", "result": "tich_luy_kq", "envelope": {"5-10": {"5": [90, 100], "10": [0, 10]}, "5-20": {"5": [90, 100], "10": [40, 70], "20": [0, 10]}, "5-40": {"5": [90, 100], "20": [40, 70], "40": [0, 10]}, "5-70": {"5": [90, 100], "40": [40, 70], "70": [0, 10]}, "10-40": {"10": [90, 100], "20": [40, 70], "40": [0, 10]}, "10-70": {"10": [90, 100], "40": [40, 70], "70": [0, 10]}, "20-70": {"20": [90, 100], "40": [40, 70], "70": [0, 10]}}}, {"by": "cap_bt", "op": "<=", "key": "bun", "label": "Hàm lượng bùn, bụi, sét", "print": "≤ {v} %", "table": {"B15_B25": 2, "B25_B30": 2, "duoi_B15": 3, "tren_B30": 1}, "result": "bbs_tb", "printAll": true}, {"by": "cap_bt", "op": "<=", "key": "thoi_det", "label": "Hàm lượng hạt thoi dẹt", "print": "≤ {v} %", "table": {"B15_B25": 35, "B25_B30": 35, "duoi_B15": 35, "tren_B30": 15}, "result": "td_tong", "printAll": true}, {"op": "<=", "key": "la", "label": "Độ hao mòn Los Angeles", "print": "≤ {v} %", "value": 50, "result": "LA"}, {"by": "muc_dich", "op": "<=", "key": "cl", "label": "Hàm lượng ion Cl⁻", "print": "≤ {v} %", "table": {"thong_thuong": 0.05, "ung_suat_truoc": 0.01}, "result": "Cl", "printAll": true}, {"by": "cap_bt", "op": "<", "key": "nen_dap_soi", "label": "Độ nén dập (sỏi)", "print": "< {v} %", "table": {"B15_B25": 12, "B25_B30": 8, "duoi_B15": 16, "tren_B30": 8}, "onlyIf": {"loai": "soi"}, "result": "Nd_kq", "printAll": true}, {"by": "cap_bt", "op": "<", "key": "nen_dap_soi_dam", "label": "Độ nén dập (sỏi dăm)", "print": "< {v} %", "table": {"B15_B25": 14, "B25_B30": 10, "duoi_B15": 18, "tren_B30": 10}, "onlyIf": {"loai": "soi_dam"}, "result": "Nd_kq", "printAll": true}, {"op": "=", "key": "kiem", "label": "Khả năng phản ứng kiềm", "print": "Trong vùng cốt liệu vô hại", "value": 1, "result": "vung"}], "version": 1, "document": "TCVN 7570:2006 (như trong Excel ASIA) – cần QLKT đối chiếu bản gốc và QCVN 16:2023", "verification": ["V10", "V11", "V12", "V13"]}', 'a7458c2e47b9f8c8', 'Nạp từ tệp cau-hinh/muc-yeu-cau/cot-lieu-lon.json', NULL, NULL, '2026-11-26 13:41:25.157', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('8ee4acff-b104-4c67-a132-948111408a3d', 'muc_yeu_cau', 'YC-GACH-DAT-SET', 2, 'Gạch đất sét nung – mức yêu cầu', 'nhap', '{"code": "YC-GACH-DAT-SET", "name": "Gạch đất sét nung – mức yêu cầu", "rules": [{"by": "mac", "op": ">=", "key": "nen_tb", "label": "Cường độ nén trung bình", "print": "≥ {v} MPa", "table": {"5": 5, "10": 10, "15": 15, "20": 20, "7.5": 7.5, "12.5": 12.5}, "result": "R_tb"}, {"by": "mac", "op": ">=", "key": "nen_min", "label": "Cường độ nén nhỏ nhất một viên", "print": "≥ {v} MPa", "table": {"5": 3.5, "10": 7.5, "15": 12.5, "20": 15, "7.5": 5, "12.5": 10}, "result": "R_min"}, {"by": "mac", "op": ">=", "key": "uon_tb", "label": "Cường độ uốn trung bình", "print": "≥ {v} MPa", "table": {"5": 1.6, "10": 2.2, "15": 2.8, "20": 3.4, "7.5": 1.8, "12.5": 2.5}, "result": "Ru_tb"}, {"by": "mac", "op": ">=", "key": "uon_min", "label": "Cường độ uốn nhỏ nhất một viên", "print": "≥ {v} MPa", "table": {"5": 0.8, "10": 1.1, "15": 1.4, "20": 1.7, "7.5": 0.9, "12.5": 1.2}, "result": "Ru_min"}, {"op": "<=", "key": "hut_nuoc", "label": "Độ hút nước", "print": "≤ {v} %", "value": 16, "result": "X_tb"}], "version": 2, "document": "TCVN 1450/1451 hiện hành, QCVN 16:2023/BXD – cần QLKT đối chiếu bản gốc", "verification": ["V05"]}', '2cfec9d2fb1d6be2', 'Nạp từ tệp cau-hinh/muc-yeu-cau/gach-dat-set.json', NULL, NULL, '2026-11-26 13:41:25.16', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('cc930194-cf86-418f-b8f6-97673a1fddb8', 'bang_tra', 'MAC_DA_PHUN_TRAO', 1, 'Mác đá dăm – đá phún xuất phun trào (TCVN 7570 Bảng 6)', 'nhap', '{"code": "MAC_DA_PHUN_TRAO", "kind": "khoang", "name": "Mác đá dăm – đá phún xuất phun trào (TCVN 7570 Bảng 6)", "bands": [{"to": 9, "value": 140}, {"to": 11, "from": 9, "value": 120}, {"to": 13, "from": 11, "value": 100}, {"to": 15, "from": 13, "value": 80}, {"to": 20, "from": 15, "value": 60}, {"to": 28, "from": 20, "value": 40}], "closed": "upper", "xLabel": "Độ nén dập bão hòa (%)", "version": 1, "verification": ["V13"]}', '37444b818f438660', 'Nạp từ tệp cau-hinh/bang-tra/mac-da-phun-trao.json', NULL, NULL, '2026-11-26 13:41:25.162', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('a83fb930-758c-47eb-9794-b5bd37acabaa', 'bang_tra', 'MAC_DA_TRAM_TICH', 1, 'Mác đá dăm – đá trầm tích (TCVN 7570 Bảng 6)', 'nhap', '{"code": "MAC_DA_TRAM_TICH", "kind": "khoang", "name": "Mác đá dăm – đá trầm tích (TCVN 7570 Bảng 6)", "bands": [{"to": 11, "value": 120}, {"to": 13, "from": 11, "value": 100}, {"to": 15, "from": 13, "value": 80}, {"to": 20, "from": 15, "value": 60}, {"to": 28, "from": 20, "value": 40}, {"to": 38, "from": 28, "value": 30}, {"to": 54, "from": 38, "value": 20}], "closed": "upper", "xLabel": "Độ nén dập bão hòa (%)", "version": 1, "verification": ["V13"]}', 'cad6bd7105d4d719', 'Nạp từ tệp cau-hinh/bang-tra/mac-da-tram-tich.json', NULL, NULL, '2026-11-26 13:41:25.164', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('a22cd592-5bde-45c3-b595-cfec4982ea47', 'so_mau', 'SM-CLL', 1, 'Cốt liệu lớn – khối lượng mẫu cần nhận', 'nhap', '{"code": "SM-CLL", "mode": "khoi_luong", "name": "Cốt liệu lớn – khối lượng mẫu cần nhận", "unit": "kg", "bands": ["5-10", "10-20", "20-40", "40-70", ">70"], "cases": [{"name": "Đá 5-20, gói đầy đủ (thành phần hạt, bùn, thoi dẹt, nén dập 75, LA, hóa)", "attrs": {"co_hat": "5-20"}, "expect": {"total": 32.8}, "select": ["CT-03-01", "CT-03-06", "CT-03-02", "CT-03-11-75", "CT-03-12", "hoa"]}, {"name": "Đá 20-70: nén dập 75 mm phải đập xuống cỡ 10-20", "attrs": {"co_hat": "20-70"}, "expect": {"total": 60.8}, "select": ["CT-03-01", "CT-03-11-75"]}], "items": [{"kg": [5, 5, 15, 30, 50], "key": "CT-03-01", "label": "Thành phần cỡ hạt", "parameter": "CT-03-01"}, {"kg": [0.25, 1, 5, 15, 15], "key": "CT-03-06", "label": "Bùn, bụi, sét", "parameter": "CT-03-06"}, {"kg": [10, 10, 10, 20, 30], "key": "CT-03-02", "label": "Hạt thoi dẹt", "parameter": "CT-03-02"}, {"kg": [0.8, 0.8, null, null, null], "key": "CT-03-11-75", "label": "Nén dập (xi lanh 75 mm)", "parameter": "CT-03-11"}, {"kg": [6, 6, 6, null, null], "key": "CT-03-11-150", "label": "Nén dập (xi lanh 150 mm)", "parameter": "CT-03-11"}, {"kg": [10, 10, 20, null, null], "key": "CT-03-12", "label": "Los Angeles", "parameter": "CT-03-12"}, {"kg": [0.5, 1, 2.5, 2.5, 2.5], "key": "CT-03-03", "label": "KLR, KLTT, độ hút nước", "parameter": "CT-03-03"}, {"kg": [6.5, 15.5, 30, 60, 60], "key": "CT-03-04", "label": "KL thể tích xốp, độ hổng", "parameter": "CT-03-04"}, {"kg": [1, 2, 5, 10, 20], "key": "CT-03-05", "label": "Độ ẩm", "parameter": "CT-03-05"}, {"kg": [1, 1, 1, 1, 1], "key": "hoa", "note": "Ước tính – chưa có trong Bảng 3", "label": "Phép thử hóa (Cl⁻, kiềm-silic)"}], "notes": "Khối lượng nhỏ nhất theo TCVN 7572-1 Bảng 3; ô \"+\" = đập xuống cỡ nhỏ hơn liền kề. TCVN 7572-1 mục 4.2.4 yêu cầu mẫu trung bình không nhỏ hơn 4 lần khối lượng Bảng 3 – QLKT chốt hệ số (factor) khi xác minh V09.", "bandOf": {"5-10": "5-10", "5-20": "10-20", "5-40": "20-40", "5-70": "40-70", "10-40": "20-40", "10-70": "40-70", "20-70": "40-70"}, "factor": 1, "retain": {"label": "Mẫu lưu (bằng 1 lần khối lượng thử thành phần hạt)", "sameAs": "CT-03-01"}, "groupNo": 3, "version": 1, "standard": "TCVN 7572-1:2006 Bảng 3", "verification": ["V09", "V19"]}', 'e8cca14554a60697', 'Nạp từ tệp cau-hinh/so-mau/cot-lieu-lon.json', NULL, NULL, '2026-11-26 13:41:25.169', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('3c52d379-34d3-4234-a257-785537b382bf', 'so_mau', 'SM-GACH-DAT-SET', 1, 'Gạch xây đất sét nung – số viên cần nhận', 'nhap', '{"code": "SM-GACH-DAT-SET", "mode": "dem", "name": "Gạch xây đất sét nung – số viên cần nhận", "unit": "viên", "cases": [{"name": "Đủ 4 chỉ tiêu → 20 viên", "expect": {"total": 20, "allocation": {"luu": "18–20", "CT-07-01": "1–5", "CT-07-02": "1–5", "CT-07-03": "6–10", "CT-07-04": "11–15", "du_phong": "16–17"}}, "select": ["CT-07-01", "CT-07-02", "CT-07-03", "CT-07-04"]}, {"name": "Hút nước dùng nửa viên sau nén → 15 viên", "attrs": {"CT-07-02": true}, "expect": {"total": 15, "allocation": {"CT-07-03": "6–10", "CT-07-04": "1–5"}}, "select": ["CT-07-01", "CT-07-02", "CT-07-03", "CT-07-04"]}, {"name": "Chỉ nén → 10 viên", "expect": {"total": 10}, "select": ["CT-07-02"]}], "items": [{"key": "CT-07-01", "note": "Đo xong dùng tiếp cho nén", "count": 5, "label": "Kích thước & khuyết tật ngoại quan", "reuse": "CT-07-02", "parameter": "CT-07-01"}, {"key": "CT-07-02", "count": 5, "label": "Cường độ nén", "parameter": "CT-07-02"}, {"key": "CT-07-03", "count": 5, "label": "Cường độ uốn", "parameter": "CT-07-03"}, {"key": "CT-07-04", "count": 5, "label": "Độ hút nước", "parameter": "CT-07-04", "reuseOption": {"of": "CT-07-02", "label": "Dùng 5 nửa viên còn lại sau nén (TCVN 6355-4 cho phép)"}}], "notes": "Số dự phòng và số mẫu lưu là đề xuất thiết kế – Giám đốc duyệt (V19). ASIA hiện nhận tối thiểu 15 viên (M1–M15).", "spare": {"count": 2, "label": "Dự phòng thử lại (khi 2 viên lệch > 35 %)"}, "retain": {"count": 3, "label": "Mẫu lưu"}, "groupNo": 7, "version": 1, "standard": "TCVN 6355-1…4:2009", "verification": ["V19"]}', '9d3908e4922e563a', 'Nạp từ tệp cau-hinh/so-mau/gach-dat-set.json', NULL, NULL, '2026-11-26 13:41:25.172', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('d6efeb09-23ef-4ff7-93ff-aae0f4ccc7f8', 'muc_yeu_cau', 'YC-KEO', 1, 'Keo dán gạch – mức yêu cầu', 'nhap', '{"code": "YC-KEO", "name": "Keo dán gạch – mức yêu cầu", "rules": [{"by": "loai_keo", "op": ">=", "key": "bam_dinh", "label": "Cường độ bám dính khi kéo", "print": "≥ {v} N/mm²", "table": {"C1": 0.5, "C2": 1}, "result": "sigma_tb", "printAll": true}, {"by": "dac_tinh", "op": ">=", "key": "t_mo", "label": "Thời gian mở", "print": "≥ {v} phút", "table": {"E": 30, "F": 10, "thuong": 20}, "result": "t_mo", "printAll": true}], "version": 1, "document": "TCVN 7899-1:2008 – như Excel ASIA, cần QLKT đối chiếu bản gốc", "verification": ["V15", "V16"]}', '93bf5a1272febede', 'Nạp từ tệp cau-hinh/muc-yeu-cau/keo-dan-gach.json', NULL, NULL, '2026-11-26 15:03:37.535', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('1f046a63-0171-4f05-bd8c-68965cbf9948', 'muc_yeu_cau', 'YC-GACH-DAT-SET', 3, 'Gạch đất sét nung – mức yêu cầu', 'nhap', '{"code": "YC-GACH-DAT-SET", "name": "Gạch đất sét nung – mức yêu cầu", "rules": [{"by": "mac", "op": ">=", "key": "nen_tb", "label": "Cường độ nén trung bình", "print": "≥ {v} MPa", "table": {"5": 5, "10": 10, "15": 15, "20": 20, "7.5": 7.5, "12.5": 12.5}, "result": "R_tb"}, {"by": "mac", "op": ">=", "key": "nen_min", "label": "Cường độ nén nhỏ nhất một viên", "print": "≥ {v} MPa", "table": {"5": 3.5, "10": 7.5, "15": 12.5, "20": 15, "7.5": 5, "12.5": 10}, "result": "R_min"}, {"by": "mac", "op": ">=", "key": "uon_tb", "label": "Cường độ uốn trung bình", "print": "≥ {v} MPa", "table": {"5": 1.6, "10": 2.2, "15": 2.8, "20": 3.4, "7.5": 1.8, "12.5": 2.5}, "result": "Ru_tb"}, {"by": "mac", "op": ">=", "key": "uon_min", "label": "Cường độ uốn nhỏ nhất một viên", "print": "≥ {v} MPa", "table": {"5": 0.8, "10": 1.1, "15": 1.4, "20": 1.7, "7.5": 0.9, "12.5": 1.2}, "result": "Ru_min"}, {"op": "<=", "key": "hut_nuoc", "label": "Độ hút nước", "print": "≤ {v} %", "value": 16, "result": "X_tb"}], "version": 3, "document": "TCVN 1450/1451 hiện hành, QCVN 16:2023/BXD – cần QLKT đối chiếu bản gốc", "verification": ["V05"]}', 'e6f7cb59c64b54ce', 'Nạp từ tệp cau-hinh/muc-yeu-cau/gach-dat-set.json', NULL, NULL, '2026-11-26 14:22:08.523', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('b3a652fd-8aed-42ff-9c3b-c6ebcfc9207a', 'bieu_mau', 'BM-CLL-CL', 1, 'Cốt liệu lớn – hàm lượng ion Cl⁻ tan trong axit', 'nhap', '{"code": "BM-CLL-CL", "name": "Cốt liệu lớn – hàm lượng ion Cl⁻ tan trong axit", "rows": {"count": 0, "label": "Lần", "labels": []}, "cases": [{"name": "Đá 5-10", "expect": {"Cl": 0.01, "pass": true}, "inputs": {"m": 5, "N1": 0.1, "N2": 0.1, "V1": 20, "V2": 19.86}, "sample": {"muc_dich": "ung_suat_truoc"}, "source": "Excel STT 62: m 5; V1 20; N 0,1; V2 19,86 (Excel 0,00994)"}, {"name": "Đá 10-40", "expect": {"Cl": 0.007, "pass": true}, "inputs": {"m": 5, "N1": 0.1, "N2": 0.1, "V1": 20, "V2": 19.9}, "sample": {"muc_dich": "ung_suat_truoc"}, "source": "Excel BB ĐÁ 10-40 (7.10): V2 19,9 (Excel 0,0071)"}], "notes": "Mã CT-03-19 bổ sung ở B9 – ASIA điền giá. Mức yêu cầu trong Excel ghi chồng lấn (BTCT có ở cả hai dòng) – cần QLKT đối chiếu TCVN 7570 (V11).", "inputs": [{"key": "m", "unit": "g", "label": "Khối lượng mẫu thử", "range": [1, 100], "perRow": false}, {"key": "V1", "unit": "ml", "label": "Thể tích AgNO₃ cho vào", "range": [1, 100], "perRow": false}, {"key": "N1", "unit": "N", "label": "Nồng độ AgNO₃", "range": [0.001, 1], "perRow": false}, {"key": "V2", "unit": "ml", "label": "Thể tích NH₄SCN chuẩn độ", "range": [0, 100], "perRow": false}, {"key": "N2", "unit": "N", "label": "Nồng độ NH₄SCN", "range": [0.001, 1], "perRow": false}], "results": [{"key": "Cl", "expr": "0.0355 * (V1 * N1 - V2 * N2) / m * 100", "step": 0.001, "unit": "%", "label": "Hàm lượng ion Cl⁻ tan trong axit"}], "version": 1, "formulas": [], "standard": "TCVN 7572-15:2006", "sampleParams": [{"key": "muc_dich", "label": "Dùng cho", "options": [{"label": "BT ứng suất trước / BTCT (theo Excel)", "value": "ung_suat_truoc"}, {"label": "BT, vữa thông thường", "value": "thong_thuong"}]}], "verification": ["V11"], "parameterCodes": ["CT-03-19"], "requirementSet": "YC-CLL"}', '7efd331f21406e34', 'Nạp từ tệp cau-hinh/bieu-mau/cll-clo.json', NULL, NULL, '2026-11-26 13:41:25.124', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('3cca6341-66bf-4a34-97ab-f50f25f2cfb6', 'bieu_mau', 'BM-CLM-BUN', 1, 'Cốt liệu mịn – hàm lượng bùn, bụi, sét', 'nhap', '{"code": "BM-CLM-BUN", "name": "Cốt liệu mịn – hàm lượng bùn, bụi, sét", "rows": {"count": 2, "label": "Lần", "labels": ["1", "2"]}, "cases": [{"name": "Cát dùng cho bê tông ≤ B30", "expect": {"pass": true, "bbs_tb": 1.4}, "inputs": {"m1": [500, 500], "m2": [493.5, 492.9]}, "sample": {"muc_dich_cat": "bt_den_B30"}, "source": "Ca tự tạo – thay bằng số liệu thật của ASIA"}, {"name": "Cùng số liệu, bê tông > B30 → không đạt (≤ 1,5 %)", "expect": {"pass": false, "bbs_tb": 1.7}, "inputs": {"m1": [500, 500], "m2": [492, 491.5]}, "sample": {"muc_dich_cat": "bt_tren_B30"}, "source": "Ca tự tạo"}], "inputs": [{"key": "m1", "unit": "g", "label": "Khối lượng mẫu trước khi rửa", "range": [50, 20000], "perRow": true}, {"key": "m2", "unit": "g", "label": "Khối lượng mẫu sau khi rửa, sấy", "range": [50, 20000], "perRow": true}], "results": [{"key": "bbs_tb", "expr": "TRUNG_BINH(bbs)", "step": 0.1, "unit": "%", "label": "Hàm lượng bùn, bụi, sét"}], "version": 1, "formulas": [{"key": "bbs", "expr": "(m1 - m2) / m1 * 100", "unit": "%", "label": "Bùn bụi sét từng lần", "perRow": true}], "standard": "TCVN 7572-8:2006", "warnings": [{"code": "K02", "when": "LON_NHAT(bbs) - NHO_NHAT(bbs) > 0.5", "level": "canh_bao", "message": "Hai lần thử chênh nhau > 0,5 % – kiểm tra lại thao tác rửa/sấy"}], "sampleParams": [{"key": "muc_dich_cat", "label": "Dùng cho", "options": [{"label": "Bê tông cấp > B30", "value": "bt_tren_B30"}, {"label": "Bê tông cấp ≤ B30", "value": "bt_den_B30"}, {"label": "Vữa", "value": "vua"}]}], "verification": ["V14", "V18"], "parameterCodes": ["CT-02-04"], "requirementSet": "YC-CLM"}', '185d182fba7df2fe', 'Nạp từ tệp cau-hinh/bieu-mau/clm-bun-bui-set.json', NULL, NULL, '2026-11-26 14:57:17.182', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('1b6c8cba-60ad-4d37-92c6-6e8201423a64', 'bieu_mau', 'BM-CLM-CL', 1, 'Cốt liệu mịn – hàm lượng ion Cl⁻ tan trong axit', 'nhap', '{"code": "BM-CLM-CL", "name": "Cốt liệu mịn – hàm lượng ion Cl⁻ tan trong axit", "rows": {"count": 0, "label": "Lần", "labels": []}, "cases": [{"name": "Cát nghiền thô STT 5 – Cl⁻ 0,014 %", "expect": {"Cl": 0.014, "pass": true}, "inputs": {"m": 5, "N1": 0.1, "N2": 0.1, "V1": 20, "V2": 19.8}, "sample": {"muc_dich": "thong_thuong"}, "source": "Excel sheet THÔ (10.10): kết quả 0,014 (số đo gốc DỰNG LẠI cho khớp – Excel không lưu số đo)"}], "inputs": [{"key": "m", "unit": "g", "label": "Khối lượng mẫu thử", "range": [1, 100], "perRow": false}, {"key": "V1", "unit": "ml", "label": "Thể tích AgNO₃ cho vào", "range": [1, 100], "perRow": false}, {"key": "N1", "unit": "N", "label": "Nồng độ AgNO₃", "range": [0.001, 1], "perRow": false}, {"key": "V2", "unit": "ml", "label": "Thể tích NH₄SCN chuẩn độ", "range": [0, 100], "perRow": false}, {"key": "N2", "unit": "N", "label": "Nồng độ NH₄SCN", "range": [0.001, 1], "perRow": false}], "results": [{"key": "Cl", "expr": "0.0355 * (V1 * N1 - V2 * N2) / m * 100", "step": 0.001, "unit": "%", "label": "Hàm lượng ion Cl⁻ tan trong axit"}], "version": 1, "formulas": [], "standard": "TCVN 7572-15:2006", "sampleParams": [{"key": "muc_dich", "label": "Dùng cho", "options": [{"label": "BT cốt thép ứng suất trước", "value": "ung_suat_truoc"}, {"label": "BT, BTCT và vữa thông thường", "value": "thong_thuong"}]}], "verification": ["V11"], "parameterCodes": ["CT-02-14"], "requirementSet": "YC-CLM"}', 'bcca06ca5ea0ef7b', 'Nạp từ tệp cau-hinh/bieu-mau/clm-clo.json', NULL, NULL, '2026-11-26 14:57:17.184', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('653e8882-99a5-4edc-8085-0545798e43fd', 'bieu_mau', 'BM-ONG-DIEN-AP', 1, 'Ống nhựa – độ bền điện áp đánh thủng (10 kV/mm, 1 phút)', 'nhap', '{"code": "BM-ONG-DIEN-AP", "name": "Ống nhựa – độ bền điện áp đánh thủng (10 kV/mm, 1 phút)", "rows": {"count": 0, "label": "Lần", "labels": []}, "cases": [{"name": "Lô 240470.01", "expect": {"pass": true, "dien_ap": "Không bị đánh thủng"}, "inputs": {"kq": "Không bị đánh thủng"}, "sample": {}, "source": "Excel ống HDPEx sheet 25 (lô 240470.01, HDPEx/195)"}], "inputs": [{"key": "kq", "kind": "chon", "label": "Kết quả", "perRow": false, "options": ["Không bị đánh thủng", "Bị đánh thủng"]}], "results": [{"key": "dien_ap", "expr": "NEU(kq == \"Không bị đánh thủng\", 1, 2)", "step": 1, "text": {"1": "Không bị đánh thủng", "2": "Bị đánh thủng"}, "label": "Điện áp đánh thủng 10 kV/mm trong 1 phút"}], "version": 1, "formulas": [], "standard": "TCVN 8699:2011", "verification": ["V17"], "parameterCodes": ["CT-19-05"], "requirementSet": "YC-ONG"}', '45b8312bd06dd20d', 'Nạp từ tệp cau-hinh/bieu-mau/ong-ap.json', NULL, NULL, '2026-11-26 15:06:03.167', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('8dd83f4d-d6fd-47b9-a677-595db3186e45', 'bieu_mau', 'BM-CLM-HUU-CO', 1, 'Cốt liệu mịn – tạp chất hữu cơ (so màu)', 'nhap', '{"code": "BM-CLM-HUU-CO", "name": "Cốt liệu mịn – tạp chất hữu cơ (so màu)", "rows": {"count": 0, "label": "Lần", "labels": []}, "cases": [{"name": "Nhạt hơn màu chuẩn → đạt", "expect": {"pass": true, "huu_co": "Nhạt hơn màu chuẩn"}, "inputs": {"mau": "Nhạt hơn màu chuẩn"}, "sample": {}, "source": "Excel CÁT mịn: kết quả ''Nhạt hơn màu chuẩn''"}, {"name": "Thẫm hơn màu chuẩn → không đạt", "expect": {"pass": false}, "inputs": {"mau": "Thẫm hơn màu chuẩn"}, "sample": {}, "source": "Ca tự tạo"}], "inputs": [{"key": "mau", "kind": "chon", "label": "Màu dung dịch so với màu chuẩn", "perRow": false, "options": ["Nhạt hơn màu chuẩn", "Bằng màu chuẩn", "Thẫm hơn màu chuẩn"]}], "stages": [{"name": "Ngâm mẫu trong dung dịch NaOH", "hours": 24}, {"name": "So màu"}], "results": [{"key": "huu_co", "expr": "NEU(mau == \"Nhạt hơn màu chuẩn\", 1, NEU(mau == \"Bằng màu chuẩn\", 2, 3))", "step": 1, "text": {"1": "Nhạt hơn màu chuẩn", "2": "Bằng màu chuẩn", "3": "Thẫm hơn màu chuẩn"}, "label": "Tạp chất hữu cơ"}], "version": 1, "formulas": [], "standard": "TCVN 7572-9:2006", "verification": ["V14"], "parameterCodes": ["CT-02-05"], "requirementSet": "YC-CLM"}', '23b3023893966c8a', 'Nạp từ tệp cau-hinh/bieu-mau/clm-huu-co.json', NULL, NULL, '2026-11-26 14:57:17.187', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('bfb6fd54-af2a-4d5c-a87c-60be66cff6cf', 'bieu_mau', 'BM-CLM-KIEM', 1, 'Cốt liệu mịn – khả năng phản ứng kiềm-silic (phương pháp hóa)', 'nhap', '{"code": "BM-CLM-KIEM", "name": "Cốt liệu mịn – khả năng phản ứng kiềm-silic (phương pháp hóa)", "rows": {"count": 3, "label": "Lần", "labels": ["1", "2", "3"]}, "cases": [{"name": "Số liệu mẫu đá 10-40 (cùng phương pháp)", "expect": {"pass": true, "vung": "Trong vùng cốt liệu vô hại", "Rc_kq": 267.3, "Sc_kq": 42}, "inputs": {"C": 0.05, "V2": [13.25, 14.25, 13.354], "V3": [18.25, 19.32, 19.32], "g1": [30.1052, 30.3152, 31.0122], "g2": [30.0916, 30.3032, 31]}, "sample": {}, "source": "Excel BB ĐÁ 10-40 (7.10): Sc 45,29 / 39,96 / 40,63; Rc 250 / 253,5 / 298,3 (Excel GÕ TAY ''Trong vùng CL vô hại'')"}, {"name": "Sc lớn hơn Rc → ngoài vùng vô hại", "expect": {"pass": false, "vung": "Ngoài vùng vô hại – cần thử bổ sung bằng phương pháp thanh vữa"}, "inputs": {"C": 0.05, "V2": [18, 18, 18], "V3": [19, 19, 19], "g1": [30.2, 30.2, 30.2], "g2": [30, 30, 30]}, "sample": {}, "source": "Ca tự tạo"}], "notes": "Ranh giới vùng vô hại theo biểu đồ Sc–Rc (Rc ≥ 70: Sc ≤ Rc; Rc < 70: Sc ≤ 35 + Rc/2) – soạn theo thông lệ, BẮT BUỘC QLKT đối chiếu TCVN 7572-14 (V12). Mã CT-03-20 bổ sung ở B9 – ASIA điền giá.", "inputs": [{"key": "g1", "unit": "g", "label": "Chén + SiO₂", "range": [1, 200], "perRow": true}, {"key": "g2", "unit": "g", "label": "Chén + tạp chất", "range": [1, 200], "perRow": true}, {"key": "V2", "unit": "ml", "label": "Thể tích HCl mẫu thử (V2)", "range": [0, 100], "perRow": true}, {"key": "V3", "unit": "ml", "label": "Thể tích HCl mẫu trắng (V3)", "range": [0, 100], "perRow": true}, {"key": "C", "unit": "N", "label": "Nồng độ HCl", "range": [0.001, 1], "perRow": false}], "results": [{"key": "Sc_kq", "expr": "Sc_tb", "step": 0.1, "unit": "mmol/L", "label": "Hàm lượng SiO₂ hòa tan (Sc)"}, {"key": "Rc_kq", "expr": "Rc_tb", "step": 0.1, "unit": "mmol/L", "label": "Độ giảm kiềm (Rc)"}, {"key": "vung", "expr": "NEU(Rc_tb >= 70, NEU(Sc_tb <= Rc_tb, 1, 0), NEU(Sc_tb <= 35 + Rc_tb / 2, 1, 0))", "step": 1, "text": {"0": "Ngoài vùng vô hại – cần thử bổ sung bằng phương pháp thanh vữa", "1": "Trong vùng cốt liệu vô hại"}, "label": "Khả năng phản ứng kiềm"}], "version": 1, "formulas": [{"key": "Sc", "expr": "3330 * (g1 - g2)", "unit": "mmol/L", "label": "SiO₂ hòa tan Sc", "perRow": true}, {"key": "Rc", "expr": "(20 * C / V_mau) * (V3 - V2) * 1000", "unit": "mmol/L", "label": "Độ giảm kiềm Rc", "perRow": true}, {"key": "Sc_tb", "expr": "TRUNG_BINH(Sc)", "perRow": false}, {"key": "Rc_tb", "expr": "TRUNG_BINH(Rc)", "perRow": false}], "standard": "TCVN 7572-14:2006", "constants": {"V_mau": 20}, "verification": ["V12"], "parameterCodes": ["CT-02-15"], "requirementSet": "YC-CLM"}', '1f4b10339262f12a', 'Nạp từ tệp cau-hinh/bieu-mau/clm-kiem-silic.json', NULL, NULL, '2026-11-26 14:57:17.189', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('d74febd8-7a63-4e6a-9f08-7b844b33f130', 'bieu_mau', 'BM-CLM-TPH', 1, 'Cốt liệu mịn – thành phần hạt & mô đun độ lớn', 'nhap', '{"code": "BM-CLM-TPH", "name": "Cốt liệu mịn – thành phần hạt & mô đun độ lớn", "rows": {"count": 7, "label": "Sàng (mm)", "labels": ["5", "2,5", "1,25", "0,63", "0,315", "0,14", "<0,14"]}, "cases": [{"name": "Cát nghiền mịn (STT 3, 12953.26)", "expect": {"Mk": 1.44, "pass": true, "lot_140": 22.6}, "inputs": {"sot_g": [0, 0, 12.25, 187.25, 255.84, 315.25, 225.25]}, "sample": {"loai_cat": "nghien_min"}, "source": "Excel cốt liệu mịn – lọt 140 µm 22,62 %; Mk 1,44"}, {"name": "Cát nghiền thô (STT 5, 18012.26)", "expect": {"Mk": 2.46, "pass": true, "lot_140": 6.5, "tich_luy_kq": [0, 2.3, 17.9, 48.9, 83, 93.5, 100]}, "inputs": {"sot_g": [0, 218, 1497, 2969, 3270, 1007, 620]}, "sample": {"loai_cat": "nghien_tho"}, "source": "Excel sheet THÔ (10.10) – sót tích lũy 2,28 / 17,90 / 48,89 / 83,02 / 93,53; lọt 140 µm 6,47 %; Mk 2,46"}, {"name": "Cát nghiền thô nhiều hạt mịn → lọt 140 µm vượt 16 %", "expect": {"pass": false}, "inputs": {"sot_g": [0, 200, 1400, 2800, 3000, 800, 1800]}, "sample": {"loai_cat": "nghien_tho"}, "source": "Ca tự tạo"}], "notes": "Mk = (A2,5 + A1,25 + A0,63 + A0,315 + A0,14)/100 (A: sót tích lũy %, TCVN 7572-2). Báo cáo sót 0,1 %, Mk 0,01 (Tài liệu 03 mục 5.3) – Excel in 2 số lẻ.", "inputs": [{"key": "sot_g", "unit": "g", "label": "Lượng sót trên sàng", "range": [0, 50000], "perRow": true}], "stages": [{"name": "Sấy mẫu đến khối lượng không đổi", "hours": 24}, {"name": "Sàng, cân"}], "results": [{"key": "sot_rieng", "expr": "sot_pt", "step": 0.1, "unit": "%", "label": "Lượng sót riêng trên sàng", "perRow": true}, {"key": "tich_luy_kq", "expr": "tich_luy", "step": 0.1, "unit": "%", "label": "Lượng sót tích lũy trên sàng", "perRow": true}, {"key": "Mk", "expr": "(tich_luy[2] + tich_luy[3] + tich_luy[4] + tich_luy[5] + tich_luy[6]) / 100", "step": 0.01, "label": "Mô đun độ lớn"}, {"key": "lot_140", "expr": "sot_pt[7]", "step": 0.1, "unit": "%", "label": "Hàm lượng hạt lọt qua sàng 140 µm"}], "version": 1, "formulas": [{"key": "tong", "expr": "TONG(sot_g)", "unit": "g", "label": "Tổng khối lượng", "perRow": false}, {"key": "sot_pt", "expr": "sot_g * 100 / tong", "unit": "%", "label": "Sót riêng", "perRow": true}, {"key": "tich_luy", "expr": "CONG_DON(sot_pt)", "unit": "%", "label": "Sót tích lũy", "perRow": false, "series": true}], "standard": "TCVN 7572-2:2006", "sampleParams": [{"key": "loai_cat", "label": "Loại cát", "options": [{"label": "Cát tự nhiên – thô", "value": "tu_nhien_tho"}, {"label": "Cát tự nhiên – mịn", "value": "tu_nhien_min"}, {"label": "Cát nghiền – thô", "value": "nghien_tho"}, {"label": "Cát nghiền – mịn", "value": "nghien_min"}]}], "verification": ["V14", "V18"], "parameterCodes": ["CT-02-01"], "requirementSet": "YC-CLM"}', 'd437fa19090ca892', 'Nạp từ tệp cau-hinh/bieu-mau/clm-thanh-phan-hat.json', NULL, NULL, '2026-11-26 14:57:17.191', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('e88ed93d-c8ab-4623-8554-b58c663e7cb1', 'muc_yeu_cau', 'YC-CLM', 1, 'Cốt liệu mịn cho bê tông và vữa – mức yêu cầu', 'nhap', '{"code": "YC-CLM", "name": "Cốt liệu mịn cho bê tông và vữa – mức yêu cầu", "rules": [{"by": "loai_cat", "op": "envelope", "key": "cap_phoi", "label": "Thành phần hạt", "print": "Bao cấp phối {v}", "result": "tich_luy_kq", "envelope": {"nghien_min": {"2,5": [0, 0], "0,14": [65, 85], "0,63": [5, 35], "1,25": [0, 15], "0,315": [10, 65]}, "nghien_tho": {"2,5": [0, 25], "0,14": [80, 95], "0,63": [35, 70], "1,25": [15, 50], "0,315": [65, 90]}, "tu_nhien_min": {"2,5": [0, 0], "0,14": [65, 90], "0,63": [0, 35], "1,25": [0, 15], "0,315": [5, 65]}, "tu_nhien_tho": {"2,5": [0, 20], "0,14": [90, 100], "0,63": [35, 70], "1,25": [15, 45], "0,315": [65, 90]}}}, {"by": "loai_cat", "op": "<=", "key": "lot_140", "label": "Hàm lượng hạt lọt sàng 140 µm", "print": "≤ {v} %", "table": {"nghien_min": 25, "nghien_tho": 16, "tu_nhien_min": 35, "tu_nhien_tho": 10}, "result": "lot_140", "printAll": true}, {"by": "loai_cat", "op": "between", "key": "mk", "label": "Mô đun độ lớn", "print": "{min} – {max}", "table": {"tu_nhien_min": [0.7, 2], "tu_nhien_tho": [2, 3.3]}, "onlyIf": {"loai_cat": "tu_nhien_tho|tu_nhien_min"}, "result": "Mk"}, {"by": "muc_dich_cat", "op": "<=", "key": "bun", "label": "Hàm lượng bùn, bụi, sét", "print": "≤ {v} %", "table": {"vua": 10, "bt_den_B30": 3, "bt_tren_B30": 1.5}, "result": "bbs_tb", "printAll": true}, {"op": "<=", "key": "huu_co", "label": "Tạp chất hữu cơ", "print": "Không thẫm hơn màu chuẩn", "value": 2, "result": "huu_co"}, {"by": "muc_dich", "op": "<=", "key": "cl", "label": "Hàm lượng ion Cl⁻", "print": "≤ {v} %", "table": {"thong_thuong": 0.05, "ung_suat_truoc": 0.01}, "result": "Cl", "printAll": true}, {"op": "=", "key": "kiem", "label": "Khả năng phản ứng kiềm", "print": "Trong vùng cốt liệu vô hại", "value": 1, "result": "vung"}], "version": 1, "document": "QCVN 16:2023/BXD; TCVN 9205:2012 (cát nghiền); TCVN 7570:2006 (cát tự nhiên) – như Excel ASIA, cần QLKT đối chiếu bản gốc", "verification": ["V11", "V12", "V14"]}', '4bbae1a0766e7e3b', 'Nạp từ tệp cau-hinh/muc-yeu-cau/cot-lieu-min.json', NULL, NULL, '2026-11-26 14:57:17.201', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('72836c7e-69aa-482f-ac5a-be5537f6ffcf', 'bieu_mau', 'BM-GBT-RONG', 1, 'Gạch bê tông – độ rỗng', 'nhap', '{"code": "BM-GBT-RONG", "name": "Gạch bê tông – độ rỗng", "rows": {"count": 3, "label": "Viên"}, "cases": [{"name": "Sheet 10 – thể tích từ kích thước đo (L15)", "expect": {"pass": true, "rong_tb": 11.6}, "inputs": {"C": [95, 95, 95], "D": [199, 198, 195], "R": [134, 135, 132], "mc": [498, 385, 374], "rho": 1.434}, "sample": {}, "source": "Excel: ρ 1,434; cát 498 / 385 / 374 g; Excel gõ cứng V = 2394 cm³ → TB 12,21 %. Phần mềm tính V từ kích thước đo của chính 3 viên (199×134×95, 198×135×95, 195×132×95)"}], "notes": "Đo độ rỗng TRƯỚC khi nén trên chính 3 viên nén (viên 1–3).", "inputs": [{"key": "D", "unit": "mm", "label": "Chiều dài đo", "range": [50, 600], "perRow": true}, {"key": "R", "unit": "mm", "label": "Chiều rộng đo", "range": [40, 400], "perRow": true}, {"key": "C", "unit": "mm", "label": "Chiều cao đo", "range": [30, 400], "perRow": true}, {"key": "mc", "unit": "g", "label": "Khối lượng cát lấp lỗ rỗng", "range": [1, 20000], "perRow": true}, {"key": "rho", "unit": "g/cm³", "label": "Khối lượng thể tích xốp của cát", "range": [1, 2], "perRow": false}], "results": [{"key": "rong_tb", "expr": "TRUNG_BINH(rong)", "step": 0.1, "unit": "%", "label": "Độ rỗng"}], "version": 1, "formulas": [{"key": "V", "expr": "D * R * C / 1000", "unit": "cm³", "label": "Thể tích viên", "perRow": true}, {"key": "rong", "expr": "mc / rho / V * 100", "unit": "%", "label": "Độ rỗng từng viên", "perRow": true}], "standard": "TCVN 6477:2016", "verification": ["V08"], "parameterCodes": ["CT-09-05"], "requirementSet": "YC-GBT"}', 'd0ead028fa0dc567', 'Nạp từ tệp cau-hinh/bieu-mau/gach-bt-do-rong.json', NULL, NULL, '2026-11-26 15:00:43.885', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('8c601c73-56e2-45dc-8cf2-f782e00f88cc', 'bieu_mau', 'BM-GBT-HUT-NUOC', 1, 'Gạch bê tông – độ hút nước', 'nhap', '{"code": "BM-GBT-HUT-NUOC", "name": "Gạch bê tông – độ hút nước", "rows": {"count": 3, "label": "Viên"}, "cases": [{"name": "Sheet 10 – mác 5", "expect": {"X_tb": 9.8, "pass": true}, "inputs": {"m0": [4303, 4288, 4365], "m1": [4710, 4685, 4832]}, "sample": {"mac": 5}, "source": "Excel: 4710/4303; 4685/4288; 4832/4365 → 9,46 / 9,26 / 10,70 → TB 9,81"}], "inputs": [{"key": "m0", "unit": "g", "label": "Khối lượng viên khô", "range": [100, 30000], "perRow": true}, {"key": "m1", "unit": "g", "label": "Khối lượng viên sau khi ngâm nước", "range": [100, 35000], "perRow": true}], "stages": [{"name": "Sấy 105–110 °C đến khối lượng không đổi", "hours": 24}, {"name": "Ngâm nước", "hours": 24}, {"name": "Cân"}], "results": [{"key": "X_tb", "expr": "TRUNG_BINH(X)", "step": 0.1, "unit": "%", "label": "Độ hút nước trung bình"}], "version": 1, "formulas": [{"key": "X", "expr": "(m1 - m0) / m0 * 100", "unit": "%", "label": "Độ hút nước từng viên", "perRow": true}], "standard": "TCVN 6355-4:2009 (theo TCVN 6477)", "sampleParams": [{"key": "mac", "unit": "MPa", "label": "Mác gạch bê tông"}], "verification": ["V01", "V06"], "parameterCodes": ["CT-09-03"], "requirementSet": "YC-GBT"}', '388bf75878a9e021', 'Nạp từ tệp cau-hinh/bieu-mau/gach-bt-hut-nuoc.json', NULL, NULL, '2026-11-26 15:00:43.896', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('e72f3f1f-e648-49c6-b8cd-b2a075488594', 'bieu_mau', 'BM-GBT-KT', 1, 'Gạch bê tông – khuyết tật ngoại quan', 'nhap', '{"code": "BM-GBT-KT", "name": "Gạch bê tông – khuyết tật ngoại quan", "rows": {"count": 5, "label": "Viên"}, "cases": [{"name": "5 viên đạt", "expect": {"pass": true, "cong_max": 2.5, "sut_lon_max": "Không có"}, "inputs": {"cong": [1, 2, 1.5, 0, 2.5], "nut_lon": [0, 0, 0, 0, 0], "nut_nho": [0, 0, 1, 0, 0], "sut_lon": [0, 0, 0, 0, 0], "sut_nho": [0, 1, 2, 0, 0]}, "sample": {}, "source": "Ca tự tạo – thay bằng số liệu thật"}, {"name": "Một viên nứt > 20 mm → không đạt", "expect": {"pass": false}, "inputs": {"cong": [1, 1, 1, 1, 1], "nut_lon": [0, 0, 1, 0, 0], "nut_nho": [0, 0, 0, 0, 0], "sut_lon": [0, 0, 0, 0, 0], "sut_nho": [0, 0, 0, 0, 0]}, "sample": {}, "source": "Ca tự tạo"}], "inputs": [{"key": "cong", "unit": "mm", "label": "Độ cong vênh", "range": [0, 50], "perRow": true}, {"key": "sut_nho", "label": "Số vết sứt góc 5–10 mm", "range": [0, 50], "perRow": true}, {"key": "sut_lon", "label": "Số vết sứt > 10 mm", "range": [0, 50], "perRow": true}, {"key": "nut_nho", "label": "Số vết nứt ≤ 20 mm", "range": [0, 50], "perRow": true}, {"key": "nut_lon", "label": "Số vết nứt > 20 mm", "range": [0, 50], "perRow": true}], "results": [{"key": "cong_max", "expr": "LON_NHAT(cong)", "step": 0.1, "unit": "mm", "label": "Độ cong vênh lớn nhất"}, {"key": "sut_nho_max", "expr": "LON_NHAT(sut_nho)", "step": 1, "text": {"0": "Không có"}, "label": "Vết sứt góc 5–10 mm (nhiều nhất trên một viên)"}, {"key": "sut_lon_max", "expr": "LON_NHAT(sut_lon)", "step": 1, "text": {"0": "Không có"}, "label": "Vết sứt > 10 mm"}, {"key": "nut_nho_max", "expr": "LON_NHAT(nut_nho)", "step": 1, "text": {"0": "Không có"}, "label": "Vết nứt ≤ 20 mm (nhiều nhất trên một viên)"}, {"key": "nut_lon_max", "expr": "LON_NHAT(nut_lon)", "step": 1, "text": {"0": "Không có"}, "label": "Vết nứt > 20 mm"}], "version": 1, "formulas": [], "standard": "TCVN 6477:2016", "verification": ["V06"], "parameterCodes": ["CT-09-01"], "requirementSet": "YC-GBT"}', '27a5c93c98bd4d5e', 'Nạp từ tệp cau-hinh/bieu-mau/gach-bt-khuyet-tat.json', NULL, NULL, '2026-11-26 15:00:43.9', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('189d97cf-39b7-4419-b4d7-e6f4c1aa49d3', 'bieu_mau', 'BM-GBT-NEN', 1, 'Gạch bê tông – cường độ chịu nén (có hệ số hình dạng)', 'nhap', '{"code": "BM-GBT-NEN", "name": "Gạch bê tông – cường độ chịu nén (có hệ số hình dạng)", "rows": {"count": 3, "label": "Viên"}, "cases": [{"name": "Sheet 10 (11075.26) – gạch rỗng 6 lỗ 200×135×95, mác 5", "expect": {"K_kq": 0.91, "R_tb": 7, "pass": true, "R_min": 6.3}, "inputs": {"P": [184, 210, 215], "a": [199, 198, 195], "b": [134, 135, 132]}, "sample": {"mac": 5, "cao_dn": 95, "rong_dn": 135}, "source": "Excel KQTN gạch BT: Excel dùng K = 0,78 (chỉ nội suy theo rộng ở hàng cao 65) → TB 6,01; nội suy cả 2 chiều theo TCVN 6477 Phụ lục A K = 0,91 → TB 7,0 (L14 – chờ ASIA xác nhận)"}, {"name": "Cùng số liệu, khai mác 7,5 → không đạt (min 6,3 < 6,7)", "expect": {"pass": false}, "inputs": {"P": [184, 210, 215], "a": [199, 198, 195], "b": [134, 135, 132]}, "sample": {"mac": 7.5, "cao_dn": 95, "rong_dn": 135}, "source": "Ca tự tạo"}], "notes": "K nội suy tuyến tính theo cả chiều cao và chiều rộng danh nghĩa (bảng BANG_K_6477). Excel cũ dùng K = 0,78 – sai khác L14/V07.", "inputs": [{"key": "a", "unit": "mm", "label": "Chiều dài mặt nén", "range": [50, 600], "perRow": true}, {"key": "b", "unit": "mm", "label": "Chiều rộng mặt nén", "range": [40, 400], "perRow": true}, {"key": "P", "unit": "kN", "label": "Lực phá hủy", "range": [1, 3000], "perRow": true}], "stages": [{"days": 1, "name": "Dưỡng ẩm, làm phẳng mặt nén"}, {"name": "Nén mẫu", "hours": 1}], "results": [{"key": "R_tb", "expr": "TRUNG_BINH(R)", "step": 0.1, "unit": "MPa", "label": "Cường độ nén trung bình"}, {"key": "R_min", "expr": "NHO_NHAT(R)", "step": 0.1, "unit": "MPa", "label": "Cường độ nén nhỏ nhất của một viên"}, {"key": "K_kq", "expr": "K", "step": 0.01, "label": "Hệ số hình dạng K đã dùng"}], "version": 1, "formulas": [{"key": "K", "expr": "NOI_SUY_2D(BANG_K_6477, cao_dn, NEU(rong_dn > 250, 250, rong_dn))", "label": "Hệ số hình dạng", "perRow": false}, {"key": "R", "expr": "P * 1000 / (a * b) * K", "unit": "MPa", "label": "Cường độ nén từng viên", "perRow": true}], "standard": "TCVN 6477:2016", "sampleParams": [{"key": "mac", "unit": "MPa", "label": "Mác gạch bê tông"}, {"key": "cao_dn", "unit": "mm", "label": "Chiều cao danh nghĩa"}, {"key": "rong_dn", "unit": "mm", "label": "Chiều rộng danh nghĩa"}], "verification": ["V06", "V07"], "parameterCodes": ["CT-09-02"], "requirementSet": "YC-GBT"}', 'c20d89bbeff3631e', 'Nạp từ tệp cau-hinh/bieu-mau/gach-bt-nen.json', NULL, NULL, '2026-11-26 15:00:43.903', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('bfd9086f-0724-400d-bffa-5d4bd0bcfdff', 'bieu_mau', 'BM-GBT-THAM', 1, 'Gạch bê tông – độ thấm nước', 'nhap', '{"code": "BM-GBT-THAM", "name": "Gạch bê tông – độ thấm nước", "rows": {"count": 3, "label": "Viên"}, "cases": [{"name": "Sheet 10 – khối xây có trát", "expect": {"T_tb": 10.8, "pass": true}, "inputs": {"A": 0.0045, "V": [89, 102, 100], "t": 2}, "sample": {"xay_trat": "co_trat"}, "source": "Excel: V 89 / 102 / 100 ml; A 0,0045; t 2 → 9,89 / 11,33 / 11,11 → TB 10,78"}], "inputs": [{"key": "V", "unit": "ml", "label": "Thể tích nước thấm", "range": [0, 5000], "perRow": true}, {"key": "A", "unit": "m²", "label": "Diện tích mặt thấm (0,0045 hoặc 0,018)", "range": [0.004, 0.02], "perRow": false}, {"key": "t", "unit": "h", "label": "Thời gian thấm", "range": [0.5, 24], "perRow": false}], "stages": [{"name": "Gắn ống thấm, chờ ổn định", "hours": 1}, {"name": "Đo lượng nước thấm", "hours": 2}], "results": [{"key": "T_tb", "expr": "TRUNG_BINH(T)", "step": 0.1, "unit": "L/m².h", "label": "Độ thấm nước"}], "version": 1, "formulas": [{"key": "T", "expr": "V / (A * t) / 1000", "unit": "L/m².h", "label": "Độ thấm từng viên", "perRow": true}], "standard": "TCVN 6477:2016", "sampleParams": [{"key": "xay_trat", "label": "Khối xây", "options": [{"label": "Có trát", "value": "co_trat"}, {"label": "Không trát", "value": "khong_trat"}]}], "verification": ["V08"], "parameterCodes": ["CT-09-04"], "requirementSet": "YC-GBT"}', '8c436e6a64b1dff0', 'Nạp từ tệp cau-hinh/bieu-mau/gach-bt-tham.json', NULL, NULL, '2026-11-26 15:00:43.907', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('8c172731-5f60-4913-8d2a-e232ea121afb', 'muc_yeu_cau', 'YC-GBT', 1, 'Gạch bê tông – mức yêu cầu', 'nhap', '{"code": "YC-GBT", "name": "Gạch bê tông – mức yêu cầu", "rules": [{"by": "mac", "op": ">=", "key": "nen_tb", "label": "Cường độ nén trung bình", "print": "≥ {v} MPa", "table": {"5": 5, "10": 10, "15": 15, "20": 20, "3.5": 3.5, "7.5": 7.5, "12.5": 12.5}, "result": "R_tb"}, {"by": "mac", "op": ">=", "key": "nen_min", "label": "Cường độ nén nhỏ nhất một viên", "print": "≥ {v} MPa", "table": {"5": 4.5, "10": 9, "15": 13.5, "20": 18, "3.5": 3.1, "7.5": 6.7, "12.5": 11.2}, "result": "R_min"}, {"by": "mac", "op": "<=", "key": "hut", "label": "Độ hút nước", "print": "≤ {v} %", "table": {"5": 14, "10": 12, "15": 12, "3.5": 14, "7.5": 12, "12.5": 12}, "result": "X_tb"}, {"by": "xay_trat", "op": "<=", "key": "tham", "label": "Độ thấm nước (khối xây có trát)", "print": "≤ {v} L/m².h", "table": {"co_trat": 16}, "onlyIf": {"xay_trat": "co_trat"}, "result": "T_tb"}, {"op": "<=", "key": "rong", "label": "Độ rỗng", "print": "≤ {v} %", "value": 65, "result": "rong_tb"}, {"op": "<=", "key": "cong", "label": "Độ cong vênh", "print": "≤ {v} mm", "value": 3, "result": "cong_max"}, {"op": "<=", "key": "sut_nho", "label": "Vết sứt góc 5–10 mm", "print": "≤ {v} vết", "value": 2, "result": "sut_nho_max"}, {"op": "<=", "key": "sut_lon", "label": "Vết sứt > 10 mm", "print": "Không cho phép", "value": 0, "result": "sut_lon_max"}, {"op": "<=", "key": "nut_nho", "label": "Vết nứt ≤ 20 mm", "print": "≤ {v} vết", "value": 1, "result": "nut_nho_max"}, {"op": "<=", "key": "nut_lon", "label": "Vết nứt > 20 mm", "print": "Không cho phép", "value": 0, "result": "nut_lon_max"}], "version": 1, "document": "TCVN 6477:2016; QCVN 16:2023/BXD – như Excel ASIA, cần QLKT đối chiếu bản gốc", "verification": ["V06", "V08"]}', 'ee10462a562938c4', 'Nạp từ tệp cau-hinh/muc-yeu-cau/gach-be-tong.json', NULL, NULL, '2026-11-26 15:00:43.92', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('6e645545-c194-4856-ae57-a2ee478dcd14', 'so_mau', 'SM-GBT', 1, 'Gạch bê tông – số viên cần nhận', 'nhap', '{"code": "SM-GBT", "mode": "dem", "name": "Gạch bê tông – số viên cần nhận", "unit": "viên", "cases": [{"name": "Đủ 5 chỉ tiêu → 13 viên", "expect": {"total": 13, "allocation": {"luu": "11–13", "CT-09-02": "1–3", "CT-09-03": "7–9", "CT-09-04": "4–6", "du_phong": "10"}}, "select": ["CT-09-01", "CT-09-05", "CT-09-02", "CT-09-04", "CT-09-03"]}], "items": [{"key": "CT-09-01", "note": "Đo trên viên 1–5, dùng tiếp cho nén/thấm", "count": 5, "label": "Kích thước & khuyết tật ngoại quan", "reuse": "CT-09-02", "parameter": "CT-09-01"}, {"key": "CT-09-05", "note": "Đo trên chính viên nén, trước khi nén", "count": 3, "label": "Độ rỗng", "reuse": "CT-09-02", "parameter": "CT-09-05"}, {"key": "CT-09-02", "count": 3, "label": "Cường độ nén", "parameter": "CT-09-02"}, {"key": "CT-09-04", "count": 3, "label": "Độ thấm nước", "parameter": "CT-09-04"}, {"key": "CT-09-03", "count": 3, "label": "Độ hút nước", "parameter": "CT-09-03"}], "notes": "Tiêu chuẩn lấy 10 viên/lô; đề nghị nhận 13 (thêm dự phòng 1 + lưu 3) – Giám đốc duyệt (V19).", "spare": {"count": 1, "label": "Dự phòng thử lại"}, "retain": {"count": 3, "label": "Mẫu lưu"}, "groupNo": 9, "version": 1, "standard": "TCVN 6477:2016", "verification": ["V19"]}', '7dc32ffbd9505dd9', 'Nạp từ tệp cau-hinh/so-mau/gach-be-tong.json', NULL, NULL, '2026-11-26 15:00:43.932', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('5ba22ffc-68e0-4bc3-ad6d-104b46f6acc6', 'bieu_mau', 'BM-KEO-F3', 1, 'Keo dán gạch – cường độ bám dính khi kéo, sau lão hóa nhiệt', 'nhap', '{"env": {"hMax": 55, "hMin": 45, "note": "TCVN 7899-2: (23 ± 2) °C; (50 ± 5) %", "tMax": 25, "tMin": 21}, "code": "BM-KEO-F3", "name": "Keo dán gạch – cường độ bám dính khi kéo, sau lão hóa nhiệt", "rows": {"count": 10, "label": "Mẫu"}, "cases": [{"name": "10515.26 – keo C2 (F3)", "expect": {"pass": true, "rejected": "", "sigma_tb": 1.3}, "inputs": {"Fk": [2519.2, 2782.3, 2269.8, 2688, 2403.3, 2823.5, 2605.6, 2340.5, 2764.6, 2466.2]}, "sample": {"loai_keo": "C2"}, "source": "Excel VỮA KEO sheet input – Excel nhập thẳng ứng suất (TB 1.307 N/mm²); ca này dựng lại lực kéo đứt = ứng suất × 1963,5 mm²"}], "notes": "Diện tích đầu kéo D = 50 mm (L4). Kiểu phá hoại (AF-S, AF-T, CF-A, CF-S, CF-T, BT) ghi ở ghi chú phiên thử – bổ sung ô chọn theo mẫu khi ASIA cần in.", "inputs": [{"key": "Fk", "unit": "N", "label": "Lực kéo đứt", "range": [50, 20000], "perRow": true}], "stages": [{"days": 14, "name": "Dưỡng hộ tiêu chuẩn"}, {"days": 14, "name": "Sấy 70 °C"}, {"name": "Để nguội, kéo đứt", "hours": 24}], "outlier": {"var": "sig", "basis": "TCVN 7899-2:2008 – loại giá trị ngoài ±20 % trung bình; còn < 5 giá trị thì thử lại", "minKeep": 5, "maxReject": 5, "thresholdPct": 20}, "results": [{"key": "sigma_tb", "expr": "TRUNG_BINH(sig_hop_le)", "step": 0.1, "unit": "N/mm²", "label": "Cường độ bám dính khi kéo – sau lão hóa nhiệt"}], "version": 1, "formulas": [{"key": "sig", "expr": "Fk / (PI * D ^ 2 / 4)", "unit": "N/mm²", "label": "Cường độ bám dính từng mẫu", "perRow": true}], "standard": "TCVN 7899-2:2008", "constants": {"D": 50}, "sampleParams": [{"key": "loai_keo", "label": "Loại keo", "options": [{"label": "C1 – thông thường", "value": "C1"}, {"label": "C2 – cải tiến", "value": "C2"}]}], "verification": ["V15", "V16"], "parameterCodes": ["CT-18-03"], "requirementSet": "YC-KEO"}', 'fb68f07dd9143b81', 'Nạp từ tệp cau-hinh/bieu-mau/keo-bam-dinh-f3.json', NULL, NULL, '2026-11-26 15:03:37.519', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('beb52eb8-288c-4ebf-bed0-f6734765f6f0', 'bieu_mau', 'BM-KEO-F4', 1, 'Keo dán gạch – cường độ bám dính khi kéo, sau chu kỳ đóng băng – tan băng', 'nhap', '{"env": {"hMax": 55, "hMin": 45, "note": "TCVN 7899-2: (23 ± 2) °C; (50 ± 5) %", "tMax": 25, "tMin": 21}, "code": "BM-KEO-F4", "name": "Keo dán gạch – cường độ bám dính khi kéo, sau chu kỳ đóng băng – tan băng", "rows": {"count": 10, "label": "Mẫu"}, "cases": [{"name": "10515.26 – keo C2 (F4)", "expect": {"pass": true, "rejected": "", "sigma_tb": 1.1}, "inputs": {"Fk": [2212.9, 2324.8, 2087.2, 2261.9, 2155.9, 2309.1, 2044, 2236.4, 2134.3, 2342.5]}, "sample": {"loai_keo": "C2"}, "source": "Excel VỮA KEO sheet input – Excel nhập thẳng ứng suất (TB 1.126 N/mm²); ca này dựng lại lực kéo đứt = ứng suất × 1963,5 mm²"}], "notes": "Diện tích đầu kéo D = 50 mm (L4). Kiểu phá hoại (AF-S, AF-T, CF-A, CF-S, CF-T, BT) ghi ở ghi chú phiên thử – bổ sung ô chọn theo mẫu khi ASIA cần in.", "inputs": [{"key": "Fk", "unit": "N", "label": "Lực kéo đứt", "range": [50, 20000], "perRow": true}], "stages": [{"days": 7, "name": "Dưỡng hộ tiêu chuẩn"}, {"days": 21, "name": "Ngâm nước"}, {"days": 2, "name": "25 chu kỳ đóng băng – tan băng (QLKT khai thời gian theo bản gốc)"}, {"name": "Kéo đứt"}], "outlier": {"var": "sig", "basis": "TCVN 7899-2:2008 – loại giá trị ngoài ±20 % trung bình; còn < 5 giá trị thì thử lại", "minKeep": 5, "maxReject": 5, "thresholdPct": 20}, "results": [{"key": "sigma_tb", "expr": "TRUNG_BINH(sig_hop_le)", "step": 0.1, "unit": "N/mm²", "label": "Cường độ bám dính khi kéo – sau chu kỳ đóng băng – tan băng"}], "version": 1, "formulas": [{"key": "sig", "expr": "Fk / (PI * D ^ 2 / 4)", "unit": "N/mm²", "label": "Cường độ bám dính từng mẫu", "perRow": true}], "standard": "TCVN 7899-2:2008", "constants": {"D": 50}, "sampleParams": [{"key": "loai_keo", "label": "Loại keo", "options": [{"label": "C1 – thông thường", "value": "C1"}, {"label": "C2 – cải tiến", "value": "C2"}]}], "verification": ["V15", "V16"], "parameterCodes": ["CT-18-04"], "requirementSet": "YC-KEO"}', '2e80242c4a8f2205', 'Nạp từ tệp cau-hinh/bieu-mau/keo-bam-dinh-f4.json', NULL, NULL, '2026-11-26 15:03:37.521', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('f45ed152-555a-48eb-9d9f-3c96dfaea1f2', 'bieu_mau', 'BM-ONG-HOA-CHAT', 1, 'Ống nhựa – độ bền chịu ăn mòn hóa học (60 °C/5 h)', 'nhap', '{"code": "BM-ONG-HOA-CHAT", "name": "Ống nhựa – độ bền chịu ăn mòn hóa học (60 °C/5 h)", "rows": {"count": 5, "label": "Dung dịch", "labels": ["NaCl 0,1 %", "H₂SO₄ 0,3 %", "HNO₃ 0,4 %", "NaOH 0,4 %", "Ethyl alcohol 95 %"]}, "cases": [{"name": "Lô 240470.01", "expect": {"pass": true, "hoa_chat": 0.05}, "inputs": {"m0": [100, 100, 100, 100, 100], "m1": [100.05, 100.03, 100.04, 100.02, 100.05]}, "sample": {}, "source": "Excel ống HDPEx sheet 25 (lô 240470.01, HDPEx/195): Δm 0,05 / 0,03 / 0,04 / 0,02 / 0,05 % – khối lượng DỰNG LẠI"}], "inputs": [{"key": "m0", "unit": "g", "label": "Khối lượng trước", "range": [0.1, 10000], "perRow": true}, {"key": "m1", "unit": "g", "label": "Khối lượng sau", "range": [0.1, 10000], "perRow": true}], "results": [{"key": "hoa_chat", "expr": "LON_NHAT(dm_abs)", "step": 0.01, "unit": "%", "label": "Thay đổi khối lượng lớn nhất"}], "version": 1, "formulas": [{"key": "dm", "expr": "(m1 - m0) / m0 * 100", "unit": "%", "label": "Thay đổi khối lượng", "perRow": true}, {"key": "dm_abs", "expr": "TRI_TUYET_DOI(dm)", "perRow": true}], "standard": "TCVN 8699:2011", "verification": ["V17"], "parameterCodes": ["CT-19-10"], "requirementSet": "YC-ONG"}', 'a8ccbf82a28bc2d4', 'Nạp từ tệp cau-hinh/bieu-mau/ong-chat.json', NULL, NULL, '2026-11-26 15:06:03.178', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('84d576af-44b4-4c05-a484-db9b9cab9fe3', 'bieu_mau', 'BM-ONG-CHAY', 1, 'Ống nhựa – thử cháy', 'nhap', '{"code": "BM-ONG-CHAY", "name": "Ống nhựa – thử cháy", "rows": {"count": 0, "label": "Lần", "labels": []}, "cases": [{"name": "Lô 240470.01", "expect": {"chay": 7, "pass": true}, "inputs": {"t_moi": 55, "t_tat": 7}, "sample": {}, "source": "Excel ống HDPEx sheet 25 (lô 240470.01, HDPEx/195): mồi 55 s, tắt sau 7 s"}, {"name": "Mồi 40 s → cảnh báo sai lệch phương pháp", "expect": {"flags": "SAI_LECH_PP"}, "inputs": {"t_moi": 40, "t_tat": 7}, "sample": {}, "source": "Ca tự tạo"}], "inputs": [{"key": "t_moi", "unit": "s", "label": "Thời gian mồi cháy", "range": [1, 600], "perRow": false}, {"key": "t_tat", "unit": "s", "label": "Thời gian tự tắt sau khi bỏ mồi", "range": [0, 600], "perRow": false}], "results": [{"key": "chay", "expr": "t_tat", "step": 1, "unit": "s", "label": "Thời gian tự tắt"}], "version": 1, "formulas": [], "standard": "TCVN 8699:2011", "warnings": [{"code": "SAI_LECH_PP", "when": "t_moi != 55", "level": "canh_bao", "message": "Thời gian mồi khác 55 s – ghi sai lệch phương pháp"}], "verification": ["V17"], "parameterCodes": ["CT-19-08"], "requirementSet": "YC-ONG"}', 'd87a0225c1e5f7a7', 'Nạp từ tệp cau-hinh/bieu-mau/ong-chay.json', NULL, NULL, '2026-11-26 15:06:03.18', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('2027f9a9-6fe1-4515-abf0-9a947377f5b7', 'bieu_mau', 'BM-ONG-KT', 1, 'Ống nhựa – kích thước', 'nhap', '{"code": "BM-ONG-KT", "name": "Ống nhựa – kích thước", "rows": {"count": 4, "label": "Vị trí đo", "labels": ["1", "2", "3", "4"]}, "cases": [{"name": "HDPEx/195 – lô 240470.01", "expect": {"e_tb": 3.05, "h_tb": 21.87, "p_tb": 45.8, "pass": true, "de_tb": 192.57}, "inputs": {"e": [3, 3.1, 3.05, 3.05], "h": [21.85, 21.89, 21.87, 21.87], "p": [45.8, 45.8, 45.8, 45.8], "de": [192.5, 192.6, 192.6, 192.58]}, "sample": {"dn": 195}, "source": "Excel ống HDPEx sheet 25 (lô 240470.01, HDPEx/195) – Excel chỉ lưu giá trị TB 192,57 / 3,05 / 45,8 / 21,87; số đo từng vị trí DỰNG LẠI cho khớp TB"}], "notes": "Dung sai theo DN lấy từ Excel (DN195: Ø 195 ± 4; thành ≥ 2,8; bước ren 45 ± 1,5; cao ren 22 ± 0,5) – QLKT đối chiếu TCVN 8699 (V17).", "inputs": [{"key": "de", "unit": "mm", "label": "Đường kính ngoài", "range": [10, 1000], "perRow": true}, {"key": "e", "unit": "mm", "label": "Độ dày thành", "range": [0.5, 50], "perRow": true}, {"key": "p", "unit": "mm", "label": "Bước ren", "range": [1, 200], "perRow": true}, {"key": "h", "unit": "mm", "label": "Độ cao bước ren", "range": [1, 100], "perRow": true}], "results": [{"key": "de_tb", "expr": "TRUNG_BINH(de)", "step": 0.01, "unit": "mm", "label": "Đường kính ngoài"}, {"key": "e_tb", "expr": "TRUNG_BINH(e)", "step": 0.01, "unit": "mm", "label": "Độ dày thành ống"}, {"key": "p_tb", "expr": "TRUNG_BINH(p)", "step": 0.01, "unit": "mm", "label": "Bước ren"}, {"key": "h_tb", "expr": "TRUNG_BINH(h)", "step": 0.01, "unit": "mm", "label": "Độ cao bước ren"}], "version": 1, "formulas": [], "standard": "TCVN 6145:2007", "sampleParams": [{"key": "dn", "unit": "mm", "label": "Đường kính danh nghĩa"}], "verification": ["V17"], "parameterCodes": ["CT-19-02"], "requirementSet": "YC-ONG"}', '8baa95675888fea1', 'Nạp từ tệp cau-hinh/bieu-mau/ong-kt.json', NULL, NULL, '2026-11-26 15:06:03.184', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('0eaa22e9-7878-4a67-8758-1be002c783dc', 'bieu_mau', 'BM-ONG-BEN-MAU', 1, 'Ống nhựa – độ bền màu trong dung dịch (60 °C/5 h)', 'nhap', '{"code": "BM-ONG-BEN-MAU", "name": "Ống nhựa – độ bền màu trong dung dịch (60 °C/5 h)", "rows": {"count": 4, "label": "Dung dịch", "labels": ["HNO₃ 0,3 %", "NaOH 0,4 %", "NaCl 0,1 %", "H₂SO₄ 0,3 %"]}, "cases": [{"name": "Lô 240470.01", "expect": {"pass": true, "ben_mau": "Không đổi màu"}, "inputs": {"doi": [0, 0, 0, 0]}, "sample": {}, "source": "Excel ống HDPEx sheet 25 (lô 240470.01, HDPEx/195): cả 4 dung dịch không đổi màu"}], "inputs": [{"key": "doi", "label": "Đổi màu (0 = không, 1 = có)", "range": [0, 1], "perRow": true}], "results": [{"key": "ben_mau", "expr": "LON_NHAT(doi)", "step": 1, "text": {"0": "Không đổi màu", "1": "Có dung dịch làm đổi màu"}, "label": "Độ bền màu trong dung dịch"}], "version": 1, "formulas": [], "standard": "TCVN 8699:2011", "verification": ["V17"], "parameterCodes": ["CT-19-09"], "requirementSet": "YC-ONG"}', '14dffb271a8bd425', 'Nạp từ tệp cau-hinh/bieu-mau/ong-mau.json', NULL, NULL, '2026-11-26 15:06:03.187', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('ff7d9bc6-497b-4544-b226-0674b89582fb', 'bieu_mau', 'BM-ONG-NEN', 1, 'Ống nhựa – độ bền nén', 'nhap', '{"code": "BM-ONG-NEN", "name": "Ống nhựa – độ bền nén", "rows": {"count": 0, "label": "Lần", "labels": []}, "cases": [{"name": "Lô 240470.01", "expect": {"bd": 2.99, "pass": true}, "inputs": {"Fn": 1466.25, "d0": 193.25, "d1": 187.47}, "sample": {}, "source": "Excel ống HDPEx sheet 25 (lô 240470.01, HDPEx/195): lực 1466,25 N; 193,25 → 187,47 mm → 2,99 %"}], "inputs": [{"key": "Fn", "unit": "N", "label": "Lực nén", "range": [10, 100000], "perRow": false}, {"key": "d0", "unit": "mm", "label": "Đường kính ngoài trước khi nén", "range": [10, 1000], "perRow": false}, {"key": "d1", "unit": "mm", "label": "Đường kính ngoài sau khi nén", "range": [10, 1000], "perRow": false}], "results": [{"key": "bd", "expr": "(d0 - d1) / d0 * 100", "step": 0.01, "unit": "%", "label": "Độ biến dạng đường kính ngoài"}], "version": 1, "formulas": [], "standard": "TCVN 8699:2011", "verification": ["V17"], "parameterCodes": ["CT-19-03"], "requirementSet": "YC-ONG"}', '594b649c5ace3573', 'Nạp từ tệp cau-hinh/bieu-mau/ong-nen.json', NULL, NULL, '2026-11-26 15:06:03.189', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('3ae5a014-dfa3-4512-8ed8-937c7af611a3', 'bieu_mau', 'BM-ONG-HOI-PHUC', 1, 'Ống nhựa – nén biến dạng 60 % và độ hồi phục sau 10 h', 'nhap', '{"code": "BM-ONG-HOI-PHUC", "name": "Ống nhựa – nén biến dạng 60 % và độ hồi phục sau 10 h", "rows": {"count": 0, "label": "Lần", "labels": []}, "cases": [{"name": "Lô 240470.01", "expect": {"hp": 94.44, "pass": true}, "inputs": {"d0": 193.25, "d2": 182.5}, "sample": {}, "source": "Excel ống HDPEx sheet 25 (lô 240470.01, HDPEx/195): 193,25 → 182,5 mm → 94,44 %"}], "inputs": [{"key": "d0", "unit": "mm", "label": "Đường kính ngoài trước khi nén", "range": [10, 1000], "perRow": false}, {"key": "d2", "unit": "mm", "label": "Đường kính ngoài sau 10 h hồi phục", "range": [10, 1000], "perRow": false}], "stages": [{"name": "Nén biến dạng 60 % đường kính", "hours": 1}, {"name": "Hồi phục", "hours": 10}, {"name": "Đo lại"}], "results": [{"key": "hp", "expr": "d2 / d0 * 100", "step": 0.01, "unit": "%", "label": "Độ hồi phục đường kính sau 10 h"}], "version": 1, "formulas": [], "standard": "TCVN 8699:2011", "verification": ["V17"], "parameterCodes": ["CT-19-07"], "requirementSet": "YC-ONG"}', '295e144eb452c493', 'Nạp từ tệp cau-hinh/bieu-mau/ong-phuc.json', NULL, NULL, '2026-11-26 15:06:03.191', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('9268c4e6-42ff-40a5-a696-43b6ddcad218', 'bieu_mau', 'BM-ONG-THUY-TINH', 1, 'Ống nhựa – độ bền áp suất thủy tĩnh (80 °C)', 'nhap', '{"code": "BM-ONG-THUY-TINH", "name": "Ống nhựa – độ bền áp suất thủy tĩnh (80 °C)", "rows": {"count": 0, "label": "Lần", "labels": []}, "cases": [{"name": "Ca mẫu", "expect": {"pass": true}, "inputs": {"kq": "Đạt – không rò rỉ, không vỡ", "gio": 165}, "sample": {}, "source": "Ca tự tạo – Excel không có số liệu"}], "inputs": [{"key": "gio", "unit": "h", "label": "Thời gian thử", "range": [1, 1000], "perRow": false}, {"key": "kq", "kind": "chon", "label": "Kết quả", "perRow": false, "options": ["Đạt – không rò rỉ, không vỡ", "Không đạt"]}], "results": [{"key": "thuy_tinh", "expr": "NEU(kq == \"Đạt – không rò rỉ, không vỡ\", 1, 2)", "step": 1, "text": {"1": "Đạt – không rò rỉ, không vỡ", "2": "Không đạt"}, "label": "Độ bền áp suất thủy tĩnh"}], "version": 1, "formulas": [], "standard": "TCVN 6149", "verification": ["V17"], "parameterCodes": ["CT-19-11"], "requirementSet": "YC-ONG"}', 'b8f82ce2de065cd1', 'Nạp từ tệp cau-hinh/bieu-mau/ong-tinh.json', NULL, NULL, '2026-11-26 15:06:03.193', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('5a2c2369-a4ef-42ea-8ba3-4ea5d875355f', 'bieu_mau', 'BM-ONG-UON', 1, 'Ống nhựa – tính uốn cong', 'nhap', '{"code": "BM-ONG-UON", "name": "Ống nhựa – tính uốn cong", "rows": {"count": 0, "label": "Lần", "labels": []}, "cases": [{"name": "Lô 240470.01", "expect": {"uon": 42, "pass": true}, "inputs": {"L": 1950, "f": 150, "goc": 42}, "sample": {}, "source": "Excel ống HDPEx sheet 25 (lô 240470.01, HDPEx/195): dây cung 1950, cao cung 150, góc 42°"}], "notes": "Excel ghi góc 42° cùng dây cung/độ cao cung – chưa rõ công thức suy góc; phần mềm nhập góc đo trực tiếp (V17).", "inputs": [{"key": "L", "unit": "mm", "label": "Độ dài dây cung", "range": [10, 10000], "perRow": false, "required": false}, {"key": "f", "unit": "mm", "label": "Độ cao cung", "range": [1, 5000], "perRow": false, "required": false}, {"key": "goc", "unit": "°", "label": "Độ cong góc uốn (đo)", "range": [0, 180], "perRow": false}], "results": [{"key": "uon", "expr": "goc", "step": 1, "unit": "°", "label": "Độ cong góc uốn"}], "version": 1, "formulas": [], "standard": "TCVN 8699:2011", "verification": ["V17"], "parameterCodes": ["CT-19-12"], "requirementSet": "YC-ONG"}', '856d876a7e07c584', 'Nạp từ tệp cau-hinh/bieu-mau/ong-uon.json', NULL, NULL, '2026-11-26 15:06:03.195', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('63af9f35-759e-4df7-ae80-d7b3c3b9b8e2', 'bieu_mau', 'BM-ONG-VICAT', 1, 'Ống nhựa – nhiệt độ hóa mềm Vicat', 'nhap', '{"code": "BM-ONG-VICAT", "name": "Ống nhựa – nhiệt độ hóa mềm Vicat", "rows": {"count": 0, "label": "Lần", "labels": []}, "cases": [{"name": "Lô 240470.01", "expect": {"pass": true, "vicat": 92}, "inputs": {"tv": 92}, "sample": {}, "source": "Excel ống HDPEx sheet 25 (lô 240470.01, HDPEx/195): 92 °C"}], "inputs": [{"key": "tv", "unit": "°C", "label": "Nhiệt độ khi kim lún 3 mm (đọc trên máy)", "range": [20, 300], "perRow": false}], "results": [{"key": "vicat", "expr": "tv", "step": 1, "unit": "°C", "label": "Nhiệt độ hóa mềm Vicat"}], "version": 1, "formulas": [], "standard": "TCVN 6147-1:2003", "verification": ["V17"], "parameterCodes": ["CT-19-04"], "requirementSet": "YC-ONG"}', 'fd254afb4f37bd78', 'Nạp từ tệp cau-hinh/bieu-mau/ong-vicat.json', NULL, NULL, '2026-11-26 15:06:03.198', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('a2c7d90d-0a07-4438-b49b-20c5633b351f', 'muc_yeu_cau', 'YC-ONG', 1, 'Ống nhựa gân xoắn HDPE luồn cáp – mức yêu cầu', 'nhap', '{"code": "YC-ONG", "name": "Ống nhựa gân xoắn HDPE luồn cáp – mức yêu cầu", "rules": [{"op": "<=", "key": "mau", "label": "Màu sắc", "print": "Màu cam hoặc trắng", "value": 2, "result": "mau_kq"}, {"op": "=", "key": "nq", "label": "Ngoại quan", "print": "Bề mặt trong và ngoài nhẵn, không có vết xước", "value": 1, "result": "nq_kq"}, {"by": "dn", "op": "between", "key": "de", "label": "Đường kính ngoài", "print": "{min} – {max} mm", "table": {"195": [191, 199]}, "result": "de_tb", "printAll": true}, {"by": "dn", "op": ">=", "key": "e", "label": "Độ dày thành ống", "print": "≥ {v} mm", "table": {"195": 2.8}, "result": "e_tb", "printAll": true}, {"by": "dn", "op": "between", "key": "p", "label": "Bước ren", "print": "{min} – {max} mm", "table": {"195": [43.5, 46.5]}, "result": "p_tb", "printAll": true}, {"by": "dn", "op": "between", "key": "h", "label": "Độ cao bước ren", "print": "{min} – {max} mm", "table": {"195": [21.5, 22.5]}, "result": "h_tb", "printAll": true}, {"op": "<=", "key": "nen", "label": "Độ biến dạng khi nén", "print": "≤ {v} %", "value": 3.5, "result": "bd"}, {"op": ">=", "key": "vicat", "label": "Nhiệt độ hóa mềm Vicat", "print": "≥ {v} °C", "value": 76, "result": "vicat"}, {"op": "=", "key": "dien_ap", "label": "Điện áp đánh thủng", "print": "Không bị đánh thủng", "value": 1, "result": "dien_ap"}, {"op": "<=", "key": "hut", "label": "Độ hấp thụ nước", "print": "≤ {v} %", "value": 5, "result": "hut"}, {"op": ">=", "key": "hp", "label": "Độ hồi phục sau nén 60 %", "print": "≥ {v} %", "value": 90, "result": "hp"}, {"op": "<=", "key": "chay", "label": "Thời gian tự tắt khi thử cháy", "print": "≤ {v} s (mồi 55 s)", "value": 30, "result": "chay"}, {"op": "=", "key": "ben_mau", "label": "Độ bền màu", "print": "Không đổi màu", "value": 0, "result": "ben_mau"}, {"op": "<=", "key": "hoa_chat", "label": "Độ bền hóa chất", "print": "± 0,5 %", "value": 0.5, "result": "hoa_chat"}, {"op": "=", "key": "thuy_tinh", "label": "Độ bền áp suất thủy tĩnh", "print": "Không rò rỉ, không vỡ", "value": 1, "result": "thuy_tinh"}, {"op": ">=", "key": "uon", "label": "Độ cong góc uốn", "print": "≥ {v}°", "value": 30, "result": "uon"}], "version": 1, "document": "TCVN 8699:2011 – như Excel ASIA, cần QLKT đối chiếu bản gốc", "verification": ["V17"]}', '482c99638eab379c', 'Nạp từ tệp cau-hinh/muc-yeu-cau/ong-nhua.json', NULL, NULL, '2026-11-26 15:06:03.205', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('61a22a66-66fb-4264-b71f-ad97126cb1f1', 'bieu_mau', 'BM-KEO-F1', 1, 'Keo dán gạch – cường độ bám dính khi kéo, điều kiện tiêu chuẩn', 'nhap', '{"env": {"hMax": 55, "hMin": 45, "note": "TCVN 7899-2: (23 ± 2) °C; (50 ± 5) %", "tMax": 25, "tMin": 21}, "code": "BM-KEO-F1", "name": "Keo dán gạch – cường độ bám dính khi kéo, điều kiện tiêu chuẩn", "rows": {"count": 10, "label": "Mẫu"}, "cases": [{"name": "10515.26 – keo C2 (F1)", "expect": {"pass": true, "rejected": "", "sigma_tb": 1.8}, "inputs": {"Fk": [3039.5, 3304.6, 3779.7, 3037.5, 3557.9, 3879.9, 3404.7, 3654.1, 3824.9, 3347.8]}, "sample": {"loai_keo": "C2"}, "source": "Excel VỮA KEO sheet input – Excel nhập thẳng ứng suất (TB 1.774 N/mm²); ca này dựng lại lực kéo đứt = ứng suất × 1963,5 mm²"}, {"name": "1 mẫu lệch > 20 % → loại, TB các mẫu còn lại", "expect": {"pass": true, "rejected": "10", "sigma_tb": 1.8}, "inputs": {"Fk": [3534.3, 3534.3, 3534.3, 3534.3, 3534.3, 3534.3, 3534.3, 3534.3, 3534.3, 1767.1]}, "sample": {"loai_keo": "C2"}, "source": "Ca tự tạo"}, {"name": "6 mẫu lệch → còn < 5 giá trị → thử lại", "expect": {"retest": true}, "inputs": {"Fk": [1963.5, 1963.5, 1963.5, 1963.5, 3927, 3927, 785.4, 785.4, 4319.7, 4319.7]}, "sample": {"loai_keo": "C2"}, "source": "Ca tự tạo"}], "notes": "Diện tích đầu kéo D = 50 mm (L4). Kiểu phá hoại (AF-S, AF-T, CF-A, CF-S, CF-T, BT) ghi ở ghi chú phiên thử – bổ sung ô chọn theo mẫu khi ASIA cần in.", "inputs": [{"key": "Fk", "unit": "N", "label": "Lực kéo đứt", "range": [50, 20000], "perRow": true}], "stages": [{"days": 28, "name": "Dưỡng hộ điều kiện tiêu chuẩn (23 ± 2 °C; 50 ± 5 %)"}, {"name": "Kéo đứt"}], "outlier": {"var": "sig", "basis": "TCVN 7899-2:2008 – loại giá trị ngoài ±20 % trung bình; còn < 5 giá trị thì thử lại", "minKeep": 5, "maxReject": 5, "thresholdPct": 20}, "results": [{"key": "sigma_tb", "expr": "TRUNG_BINH(sig_hop_le)", "step": 0.1, "unit": "N/mm²", "label": "Cường độ bám dính khi kéo – điều kiện tiêu chuẩn"}], "version": 1, "formulas": [{"key": "sig", "expr": "Fk / (PI * D ^ 2 / 4)", "unit": "N/mm²", "label": "Cường độ bám dính từng mẫu", "perRow": true}], "standard": "TCVN 7899-2:2008", "constants": {"D": 50}, "sampleParams": [{"key": "loai_keo", "label": "Loại keo", "options": [{"label": "C1 – thông thường", "value": "C1"}, {"label": "C2 – cải tiến", "value": "C2"}]}], "verification": ["V15", "V16"], "parameterCodes": ["CT-18-01"], "requirementSet": "YC-KEO"}', '053f1b5e74c60938', 'Nạp từ tệp cau-hinh/bieu-mau/keo-bam-dinh-f1.json', NULL, NULL, '2026-11-26 15:03:37.51', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('02142cf6-e2df-49b5-a5ab-a43edafa5b20', 'bieu_mau', 'BM-KEO-F2', 1, 'Keo dán gạch – cường độ bám dính khi kéo, sau ngâm nước', 'nhap', '{"env": {"hMax": 55, "hMin": 45, "note": "TCVN 7899-2: (23 ± 2) °C; (50 ± 5) %", "tMax": 25, "tMin": 21}, "code": "BM-KEO-F2", "name": "Keo dán gạch – cường độ bám dính khi kéo, sau ngâm nước", "rows": {"count": 10, "label": "Mẫu"}, "cases": [{"name": "10515.26 – keo C2 (F2)", "expect": {"pass": true, "rejected": "", "sigma_tb": 1.5}, "inputs": {"Fk": [2713.6, 2982.5, 2872.6, 3090.5, 2603.6, 2921.7, 3051.3, 2762.6, 3133.7, 2640.9]}, "sample": {"loai_keo": "C2"}, "source": "Excel VỮA KEO sheet input – Excel nhập thẳng ứng suất (TB 1.465 N/mm²); ca này dựng lại lực kéo đứt = ứng suất × 1963,5 mm²"}], "notes": "Diện tích đầu kéo D = 50 mm (L4). Kiểu phá hoại (AF-S, AF-T, CF-A, CF-S, CF-T, BT) ghi ở ghi chú phiên thử – bổ sung ô chọn theo mẫu khi ASIA cần in.", "inputs": [{"key": "Fk", "unit": "N", "label": "Lực kéo đứt", "range": [50, 20000], "perRow": true}], "stages": [{"days": 7, "name": "Dưỡng hộ tiêu chuẩn"}, {"days": 20, "name": "Ngâm nước 23 °C"}, {"name": "Kéo đứt ngay sau khi vớt"}], "outlier": {"var": "sig", "basis": "TCVN 7899-2:2008 – loại giá trị ngoài ±20 % trung bình; còn < 5 giá trị thì thử lại", "minKeep": 5, "maxReject": 5, "thresholdPct": 20}, "results": [{"key": "sigma_tb", "expr": "TRUNG_BINH(sig_hop_le)", "step": 0.1, "unit": "N/mm²", "label": "Cường độ bám dính khi kéo – sau ngâm nước"}], "version": 1, "formulas": [{"key": "sig", "expr": "Fk / (PI * D ^ 2 / 4)", "unit": "N/mm²", "label": "Cường độ bám dính từng mẫu", "perRow": true}], "standard": "TCVN 7899-2:2008", "constants": {"D": 50}, "sampleParams": [{"key": "loai_keo", "label": "Loại keo", "options": [{"label": "C1 – thông thường", "value": "C1"}, {"label": "C2 – cải tiến", "value": "C2"}]}], "verification": ["V15", "V16"], "parameterCodes": ["CT-18-02"], "requirementSet": "YC-KEO"}', 'a8ea3b5e671fe8a3', 'Nạp từ tệp cau-hinh/bieu-mau/keo-bam-dinh-f2.json', NULL, NULL, '2026-11-26 15:03:37.516', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('d2ca8177-1d05-4a6c-84b4-f3242b42cf40', 'bieu_mau', 'BM-KEO-TGM', 1, 'Keo dán gạch – thời gian mở', 'nhap', '{"env": {"hMax": 55, "hMin": 45, "note": "TCVN 7899-2: (23 ± 2) °C; (50 ± 5) %", "tMax": 25, "tMin": 21}, "code": "BM-KEO-TGM", "name": "Keo dán gạch – thời gian mở", "rows": {"count": 5, "label": "Mốc"}, "cases": [{"name": "10515.26 – mốc 30 phút vẫn đạt 0,912 N/mm² → ghi ≥ 30 phút", "expect": {"pass": true, "t_mo": "≥ 30"}, "inputs": {"t": [10, 15, 20, 25, 30], "Fk": [3440, 3033.6, 2448.5, 2157.9, 1790.7]}, "sample": {"dac_tinh": "thuong", "loai_keo": "C2"}, "source": "Excel VỮA KEO: Excel cũ ghi 25 phút (L16 – đã chốt theo TCVN 7899)"}, {"name": "Mốc 25 phút tụt dưới 0,5 → thời gian mở 20 phút", "expect": {"pass": true, "t_mo": 20}, "inputs": {"t": [10, 15, 20, 25, 30], "Fk": [2356.2, 1767.1, 1178.1, 883.6, 589]}, "sample": {"dac_tinh": "thuong", "loai_keo": "C1"}, "source": "Ca tự tạo"}], "notes": "Thời gian mở = khoảng thời gian lớn nhất mà cường độ bám dính ≥ 0,5 N/mm² (TCVN 7899-1/-2). Mốc lớn nhất đã thử vẫn đạt → in “≥ mốc đó”.", "inputs": [{"key": "t", "unit": "phút", "label": "Thời điểm đặt gạch", "range": [1, 120], "perRow": true}, {"key": "Fk", "unit": "N", "label": "Lực kéo đứt", "range": [0, 20000], "perRow": true}], "results": [{"key": "t_mo", "expr": "LON_NHAT(dat)", "step": 1, "unit": "phút", "label": "Thời gian mở", "prefix": {"text": "≥ ", "when": "LON_NHAT(dat) == LON_NHAT(t)"}}], "version": 1, "formulas": [{"key": "sig", "expr": "Fk / (PI * D ^ 2 / 4)", "unit": "N/mm²", "label": "Cường độ bám dính", "perRow": true}, {"key": "dat", "expr": "NEU(sig >= nguong, t, 0)", "label": "Mốc đạt (phút)", "perRow": true}], "standard": "TCVN 7899-2:2008", "constants": {"D": 50, "nguong": 0.5}, "sampleParams": [{"key": "loai_keo", "label": "Loại keo", "options": [{"label": "C1 – thông thường", "value": "C1"}, {"label": "C2 – cải tiến", "value": "C2"}]}, {"key": "dac_tinh", "label": "Đặc tính bổ sung", "options": [{"label": "Thường", "value": "thuong"}, {"label": "F – đóng rắn nhanh", "value": "F"}, {"label": "E – thời gian mở kéo dài", "value": "E"}]}], "verification": ["V15"], "parameterCodes": ["CT-18-05"], "requirementSet": "YC-KEO"}', 'a021fd172d19b7f8', 'Nạp từ tệp cau-hinh/bieu-mau/keo-thoi-gian-mo.json', NULL, NULL, '2026-11-26 15:03:37.523', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.config_version VALUES ('e305ab47-f8dd-4baf-b11a-4ca69d3842c2', 'bieu_mau', 'BM-GACH-HUT-NUOC', 3, 'Gạch xây – độ hút nước', 'phat_hanh', '{"code": "BM-GACH-HUT-NUOC", "name": "Gạch xây – độ hút nước", "rows": {"count": 5, "label": "Viên"}, "cases": [{"name": "Mẫu 67 – theo TCVN 6355-4 (chia khối lượng khô)", "expect": {"X_tb": 10.4, "pass": true}, "inputs": {"m0": [1903, 1912, 1899, 1926, 1926], "m1": [2100, 2115, 2088, 2130, 2132]}, "sample": {}, "source": "Excel gạch xây, sheet 67 (18901.26) – Excel cũ ra 9,5 % do chia khối lượng sau ngâm (L1)"}, {"name": "Vượt 16 % → không đạt", "expect": {"X_tb": 17, "pass": false}, "inputs": {"m0": [2000, 2000, 2000, 2000, 2000], "m1": [2340, 2350, 2330, 2345, 2335]}, "sample": {}, "source": "Ca tự tạo"}], "notes": "Độ hút nước tính trên khối lượng khô (m0) theo TCVN 6355-4:2009 – theo xác nhận của ASIA chỉ làm độ hút nước, không làm hệ số bão hòa.", "inputs": [{"key": "m0", "unit": "g", "label": "Khối lượng viên khô (sấy đến khối lượng không đổi)", "range": [100, 20000], "perRow": true}, {"key": "m1", "unit": "g", "label": "Khối lượng viên sau khi ngâm nước", "range": [100, 25000], "perRow": true}], "stages": [{"name": "Sấy 105–110 °C đến khối lượng không đổi (2 lần cân cách ≥ 3 h, chênh ≤ 0,2 %)", "hours": 24}, {"name": "Để nguội", "hours": 2}, {"name": "Ngâm nước 27 ± 2 °C, mực nước cao hơn mẫu ≥ 20 mm", "hours": 24}, {"name": "Lau mặt, cân trong ≤ 3 phút sau khi vớt"}], "results": [{"key": "X_tb", "expr": "TRUNG_BINH(X)", "step": 0.1, "unit": "%", "label": "Độ hút nước trung bình"}], "version": 3, "formulas": [{"key": "X", "expr": "(m1 - m0) / m0 * 100", "unit": "%", "label": "Độ hút nước từng viên", "perRow": true}], "standard": "TCVN 6355-4:2009", "verification": ["V01", "V05"], "parameterCodes": ["CT-07-04"], "requirementSet": "YC-GACH-DAT-SET"}', '41f9904e271535c8', 'Nạp từ tệp cau-hinh/bieu-mau/gach-dat-set-hut-nuoc.json', '{"at": "2026-12-02T05:51:25.534Z", "total": 2, "passed": 2}', NULL, '2026-11-26 14:22:08.509', '0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', '2026-12-02 05:51:25.535', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', '2026-12-02 05:51:25.694', 'Dữ liệu trình diễn – duyệt bằng tài khoản demo, KHÔNG thay cho xác minh của QLKT', '2026-12-02');


--
-- Data for Name: contact; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.contact VALUES ('175253d3-8ccb-43a3-b619-3fe81b891a2b', '46d59d04-a7d4-4753-9ad0-111298e5c16f', 'Anh Tùng (thử)', NULL, '0988 111 222', NULL, true);


--
-- Data for Name: counter; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.counter VALUES ('dot_nhan:2026', 2);
INSERT INTO public.counter VALUES ('phieu_yc:2026', 27);
INSERT INTO public.counter VALUES ('mau:2026', 35);
INSERT INTO public.counter VALUES ('phieu_kq:2026', 9);
INSERT INTO public.counter VALUES ('phien_thu:2026', 56);


--
-- Data for Name: customer; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.customer VALUES ('46d59d04-a7d4-4753-9ad0-111298e5c16f', 'CNMT', 'Công ty CP Chứng nhận Chất lượng Miền Trung (ví dụ)', NULL, '', NULL, 'ketqua@cnmt.example', NULL, true, false, 'gia_tri_cong_bo', NULL, '(Được đối chiếu ráp mã sau khi có kết quả thử nghiệm)', 30, '2026-11-26 12:38:36.242', '2026-11-26 12:38:36.242');
INSERT INTO public.customer VALUES ('3f76f058-aa61-4f80-a55b-f290d33e8892', 'VDXD', 'Công ty TNHH Xây dựng Bình Minh (ví dụ)', NULL, 'Địa chỉ ví dụ, Hà Nội', NULL, NULL, NULL, true, true, 'gia_tri_cong_bo', NULL, NULL, 30, '2026-12-02 05:51:25.803', '2026-12-02 05:51:25.803');
INSERT INTO public.customer VALUES ('545c23b8-a840-40f1-a0f7-40dcaa166ada', 'VDBT', 'Công ty CP Bê tông Sông Xanh (ví dụ)', NULL, 'Địa chỉ ví dụ, Hà Nội', NULL, NULL, NULL, true, false, 'gia_tri_cong_bo', NULL, NULL, 30, '2026-12-02 05:51:25.832', '2026-12-02 05:51:25.832');
INSERT INTO public.customer VALUES ('e0355f66-701e-4dc6-8215-ed2921539f35', 'VDGM', 'Nhà máy Gạch Đồng Tâm Việt (ví dụ)', NULL, 'Địa chỉ ví dụ, Hà Nội', NULL, NULL, NULL, true, true, 'gia_tri_cong_bo', NULL, NULL, 30, '2026-12-02 05:51:25.84', '2026-12-02 05:51:25.84');
INSERT INTO public.customer VALUES ('c20f5c29-3d60-4cfd-99b4-f720be8697fe', 'VDBQ', 'Ban quản lý dự án Cầu Mới (ví dụ)', NULL, 'Địa chỉ ví dụ, Hà Nội', NULL, NULL, NULL, true, false, 'gia_tri_cong_bo', NULL, NULL, 30, '2026-12-02 05:51:25.849', '2026-12-02 05:51:25.849');


--
-- Data for Name: data_revision; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.data_revision VALUES ('9f166659-9894-4e77-9f02-6b61f881d916', '5324992c-b136-48e7-af36-741b173d4c7f', 'hoan_tat', '{"P": [78.96, 83.21, 74.02, 89.88, 74.81], "a1": [105, 106, 103, 103, 105], "a2": [105, 106, 103, 103, 105], "b1": [95, 94, 94, 95, 93], "b2": [95, 94, 94, 95, 93]}', '[{"unit": "MPa", "label": "Cường độ nén trung bình", "published": "8,2"}, {"unit": "MPa", "label": "Cường độ nén nhỏ nhất của một viên", "published": "7,6"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-11-27 04:01:05.102');
INSERT INTO public.data_revision VALUES ('c46f2b94-e796-4be2-84c7-8394bd0b76cf', '5324992c-b136-48e7-af36-741b173d4c7f', 'sua', '{"P": [78.96, 83.21, 74.02, 89.88, 74.81], "a1": [105, 106, 103, 103, 105], "a2": [105, 106, 103, 103, 105], "b1": [95, 94, 94, 95, 93], "b2": [95, 94, 94, 95, 93]}', '[{"unit": "MPa", "label": "Cường độ nén trung bình", "published": "8,2"}, {"unit": "MPa", "label": "Cường độ nén nhỏ nhất của một viên", "published": "7,6"}]', 'Chép nhầm lực phá hủy viên 5', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-11-27 04:01:18.893');
INSERT INTO public.data_revision VALUES ('e01f60f5-e627-4de0-9a7b-1c371435b3ee', '5324992c-b136-48e7-af36-741b173d4c7f', 'hoan_tat', '{"P": [78.96, 83.21, 74.02, 89.88, 75.5], "a1": [105, 106, 103, 103, 105], "a2": [105, 106, 103, 103, 105], "b1": [95, 94, 94, 95, 93], "b2": [95, 94, 94, 95, 93]}', '[{"unit": "MPa", "label": "Cường độ nén trung bình", "published": "8,2"}, {"unit": "MPa", "label": "Cường độ nén nhỏ nhất của một viên", "published": "7,6"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-11-27 04:01:18.919');
INSERT INTO public.data_revision VALUES ('1d6bc1b7-b701-41b6-a4c4-3ce1c64bab7f', '6536f57f-1df2-4728-9332-c1ffd781e1f5', 'hoan_tat', '{}', '[{"unit": "-", "label": "Kết quả", "published": "Không nứt vỡ, đạt"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-11-27 09:12:06.778');
INSERT INTO public.data_revision VALUES ('55b33b67-e652-422f-91f9-8279f759d2c3', 'bb163931-3f4a-44e4-a219-f8a5ee4151bc', 'hoan_tat', '{}', '[{"unit": "-", "label": "Kết quả", "published": "Đạt"}]', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-27 09:12:06.867');
INSERT INTO public.data_revision VALUES ('6a35ed81-3368-44b9-9b5d-f5eccfd35813', 'e2029f56-e4dc-4bca-8c77-2c40d19f4b54', 'hoan_tat', '{}', '[{"unit": "g/cm3", "label": "Kết quả", "published": "1,65"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-11-27 09:13:27.484');
INSERT INTO public.data_revision VALUES ('8e36453d-6c15-4794-99e5-48869eadfd15', '4dfa904e-0303-42e9-bfc7-0092493b0ee7', 'hoan_tat', '{"P": [78.96, 83.21, 74.02, 89.88, 74.81], "a1": [105, 106, 103, 103, 105], "a2": [105, 106, 103, 103, 105], "b1": [95, 94, 94, 95, 93], "b2": [95, 94, 94, 95, 93]}', '[{"unit": "MPa", "label": "Cường độ nén trung bình", "published": "8,2"}, {"unit": "MPa", "label": "Cường độ nén nhỏ nhất của một viên", "published": "7,6"}]', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-28 00:19:10.039');
INSERT INTO public.data_revision VALUES ('c257b7cc-c51f-427b-ae47-09ac5d2e4aa6', '596d0db2-e018-4aaa-bfc4-2fcda4f19b85', 'hoan_tat', '{}', '[{"unit": "Tổ mẫu", "label": "Kết quả", "published": "Đạt"}]', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-28 10:18:11.661');
INSERT INTO public.data_revision VALUES ('adcd3a8a-83d3-4954-ab52-c4046d181c72', '5a427c45-0791-4f51-89fe-fa31d7e2d556', 'hoan_tat', '{}', '[{"unit": "Tổ mẫu", "label": "Kết quả", "published": "Đạt"}]', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-28 10:18:11.751');
INSERT INTO public.data_revision VALUES ('debece02-172c-4cfe-a052-0002cbc3d90a', '90fb8758-0dc5-4721-885c-d5237a1ec3ab', 'hoan_tat', '{}', '[{"unit": "Tổ mẫu", "label": "Kết quả", "published": "Đạt"}]', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-28 10:18:11.841');
INSERT INTO public.data_revision VALUES ('ee81e7c6-7695-439d-9ac0-29e9e3f39235', 'cfeccc78-b431-402b-bfc2-af52488f27a8', 'hoan_tat', '{}', '[{"unit": "Tổ mẫu", "label": "Kết quả", "published": "Đạt"}]', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-28 10:18:19.721');
INSERT INTO public.data_revision VALUES ('5af1e9c1-cbca-4520-a8cb-6ecb36dc14cd', '4c8cb06b-38e4-4587-8a9d-c858ecc0c883', 'hoan_tat', '{}', '[{"unit": "Tổ mẫu", "label": "Kết quả", "published": "Đạt"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-11-28 10:21:35.223');
INSERT INTO public.data_revision VALUES ('679f2bc0-7bf3-49be-afba-53ed18f02234', 'f645bcd9-2a02-4ae3-913f-d7daeddfab46', 'hoan_tat', '{}', '[{"unit": "Tổ mẫu", "label": "Kết quả", "published": "Đạt"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-11-28 10:21:35.325');
INSERT INTO public.data_revision VALUES ('dd222946-879d-4455-bfbe-44b60475d18e', '4cbb661f-0a0b-473f-80c3-9f50c6ad8feb', 'hoan_tat', '{}', '[{"unit": "Tổ mẫu", "label": "Kết quả", "published": "Đạt"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-11-28 10:21:35.43');
INSERT INTO public.data_revision VALUES ('cf5fd53b-edac-4cb8-920b-0b25b99785a6', 'f0eb23ab-05f3-4594-8dcb-fe3a6dfd8ee0', 'hoan_tat', '{"sot_g": [0, 0, 12.25, 187.25, 255.84, 315.25, 225.25]}', '[{"unit": "%", "label": "Lượng sót riêng trên sàng", "published": "0,0 · 0,0 · 1,2 · 18,8 · 25,7 · 31,7 · 22,6"}, {"unit": "%", "label": "Lượng sót tích lũy trên sàng", "published": "0,0 · 0,0 · 1,2 · 20,0 · 45,7 · 77,4 · 100,0"}, {"unit": null, "label": "Mô đun độ lớn", "published": "1,44"}, {"unit": "%", "label": "Hàm lượng hạt lọt qua sàng 140 µm", "published": "22,6"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:27.216');
INSERT INTO public.data_revision VALUES ('ed572177-8c66-494d-9686-d2bea1a23595', '484c4437-d844-4c11-b25e-12f32c220eae', 'hoan_tat', '{"m1": [500, 500], "m2": [493.5, 492.9]}', '[{"unit": "%", "label": "Hàm lượng bùn, bụi, sét", "published": "1,4"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:27.466');
INSERT INTO public.data_revision VALUES ('b362b6b5-fa05-4602-9f35-a949a4ba3f1e', 'f87e7ba6-4e2b-4d96-b20c-ce3d9ade0e5f', 'hoan_tat', '{"mau": "Nhạt hơn màu chuẩn"}', '[{"unit": null, "label": "Tạp chất hữu cơ", "published": "Nhạt hơn màu chuẩn"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:27.779');
INSERT INTO public.data_revision VALUES ('1c969761-5b7e-4784-9e02-3e2cb5cb62a8', 'edd2dd71-7ebd-4249-b617-0fcdc3a91e73', 'hoan_tat', '{"m": 5, "N1": 0.1, "N2": 0.1, "V1": 20, "V2": 19.8}', '[{"unit": "%", "label": "Hàm lượng ion Cl⁻ tan trong axit", "published": "0,014"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:27.94');
INSERT INTO public.data_revision VALUES ('0c83f0a9-5f7c-42e4-9d35-e34e8346a50f', 'b00196c6-9c01-4397-bfa3-49ea94ac52b1', 'hoan_tat', '{"C": 0.05, "V2": [13.25, 14.25, 13.354], "V3": [18.25, 19.32, 19.32], "g1": [30.1052, 30.3152, 31.0122], "g2": [30.0916, 30.3032, 31]}', '[{"unit": "mmol/L", "label": "Hàm lượng SiO₂ hòa tan (Sc)", "published": "42,0"}, {"unit": "mmol/L", "label": "Độ giảm kiềm (Rc)", "published": "267,3"}, {"unit": null, "label": "Khả năng phản ứng kiềm", "published": "Trong vùng cốt liệu vô hại"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:28.079');
INSERT INTO public.data_revision VALUES ('e706c6dc-751f-437b-9a65-97eca1a7e8bc', '9a987add-544a-4b09-b0a6-b6a2cf62bac5', 'hoan_tat', '{"sot_g": [216, 2957, 158]}', '[{"unit": "%", "label": "Lượng sót riêng trên sàng", "published": "6,5 · 88,8 · 4,7"}, {"unit": "%", "label": "Lượng sót tích lũy trên sàng", "published": "6,5 · 95,3 · 100,0"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:28.243');
INSERT INTO public.data_revision VALUES ('9c906981-335c-4114-97b8-c721b5233598', 'eba179db-adef-4ade-8c9e-de48bb5d3e4a', 'hoan_tat', '{"G": [304], "H": [39], "a": [88.77]}', '[{"unit": "%", "label": "Hàm lượng hạt thoi dẹt", "published": "12,8"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:28.382');
INSERT INTO public.data_revision VALUES ('236a613e-04aa-4b62-8e40-793475c9265e', '385e3ff8-22bf-4f26-a5d1-4df1b36c43ca', 'hoan_tat', '{"m1": [642, 708], "m2": [636.29, 701.27]}', '[{"unit": "%", "label": "Hàm lượng bùn, bụi, sét", "published": "0,9"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:28.516');
INSERT INTO public.data_revision VALUES ('74f4de7f-b9be-44e8-842e-f8859d85c0ca', '01a87528-0fca-420d-9241-05ba009bbc94', 'hoan_tat', '{"D": "75", "m1": 429, "m2": 375}', '[{"unit": "%", "label": "Độ nén dập ở trạng thái bão hòa nước", "published": "12,6"}, {"unit": "MPa", "label": "Mác đá dăm (theo độ nén dập bão hòa)", "published": "100"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:28.649');
INSERT INTO public.data_revision VALUES ('cda8f3b8-755c-4771-9d1a-425402d74046', '7aac1c4b-988e-4af9-9484-93178a64f8f7', 'hoan_tat', '{"m0": 5040, "m1": 4483, "cap_phoi": "D"}', '[{"unit": "%", "label": "Độ hao mòn Los Angeles", "published": "11,1"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:28.772');
INSERT INTO public.data_revision VALUES ('41ffd3ce-d4f3-4986-bcc5-51903f950cfb', '7a1f5d25-795a-48b7-82a8-54e56bc0254d', 'hoan_tat', '{"m": 5, "N1": 0.1, "N2": 0.1, "V1": 20, "V2": 19.86}', '[{"unit": "%", "label": "Hàm lượng ion Cl⁻ tan trong axit", "published": "0,010"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:28.947');
INSERT INTO public.data_revision VALUES ('3766a206-54ec-4afb-ab3e-8846c51245c9', '34fcfd95-28ac-4c4f-b789-02c73b636e9f', 'hoan_tat', '{"cong": [1, 2, 1.5, 0, 2.5], "nut_lon": [0, 0, 0, 0, 0], "nut_nho": [0, 0, 1, 0, 0], "sut_lon": [0, 0, 0, 0, 0], "sut_nho": [0, 1, 2, 0, 0]}', '[{"unit": "mm", "label": "Độ cong vênh lớn nhất", "published": "2,5"}, {"unit": null, "label": "Vết sứt góc 5–10 mm (nhiều nhất trên một viên)", "published": "2"}, {"unit": null, "label": "Vết sứt > 10 mm", "published": "Không có"}, {"unit": null, "label": "Vết nứt ≤ 20 mm (nhiều nhất trên một viên)", "published": "1"}, {"unit": null, "label": "Vết nứt > 20 mm", "published": "Không có"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:29.308');
INSERT INTO public.data_revision VALUES ('aae3ae79-10fb-4098-a6fa-2a9cf4476a8a', '568a481a-64d8-4fd1-9994-e31b8ba17ae4', 'hoan_tat', '{"P": [184, 210, 215], "a": [199, 198, 195], "b": [134, 135, 132]}', '[{"unit": "MPa", "label": "Cường độ nén trung bình", "published": "7,0"}, {"unit": "MPa", "label": "Cường độ nén nhỏ nhất của một viên", "published": "6,3"}, {"unit": null, "label": "Hệ số hình dạng K đã dùng", "published": "0,91"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:29.533');
INSERT INTO public.data_revision VALUES ('5485e133-1924-42da-9a35-3f1bddd4d8e8', '2a5ae01d-55d7-4d50-bea7-ba5782bd3db3', 'hoan_tat', '{"m0": [4303, 4288, 4365], "m1": [4710, 4685, 4832]}', '[{"unit": "%", "label": "Độ hút nước trung bình", "published": "9,8"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:29.749');
INSERT INTO public.data_revision VALUES ('da76e855-d8e0-4643-a2af-79030c73646d', '57047b15-0490-4a67-b80c-fcd37f0bd6ab', 'hoan_tat', '{"A": 0.0045, "V": [89, 102, 100], "t": 2}', '[{"unit": "L/m².h", "label": "Độ thấm nước", "published": "10,8"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:29.931');
INSERT INTO public.data_revision VALUES ('6862b598-68fe-44d4-bd8e-c574bb7c5310', 'b63a028a-2259-40af-ad08-4b7bd9a6c120', 'hoan_tat', '{"C": [95, 95, 95], "D": [199, 198, 195], "R": [134, 135, 132], "mc": [498, 385, 374], "rho": 1.434}', '[{"unit": "%", "label": "Độ rỗng", "published": "11,6"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:30.11');
INSERT INTO public.data_revision VALUES ('37543444-3459-4509-b857-9ad8dd309b0d', 'c7031921-4792-4d5f-8d7b-cb50d2e44aa5', 'hoan_tat', '{"Fk": [3039.5, 3304.6, 3779.7, 3037.5, 3557.9, 3879.9, 3404.7, 3654.1, 3824.9, 3347.8]}', '[{"unit": "N/mm²", "label": "Cường độ bám dính khi kéo – điều kiện tiêu chuẩn", "published": "1,8"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:30.586');
INSERT INTO public.data_revision VALUES ('2d5b4875-5d07-4d57-aaa5-c5e9f8b0f79a', 'da4cd5d8-2d56-4bae-b935-595ac401f229', 'hoan_tat', '{"Fk": [2713.6, 2982.5, 2872.6, 3090.5, 2603.6, 2921.7, 3051.3, 2762.6, 3133.7, 2640.9]}', '[{"unit": "N/mm²", "label": "Cường độ bám dính khi kéo – sau ngâm nước", "published": "1,5"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:30.765');
INSERT INTO public.data_revision VALUES ('8e490563-4421-4359-a361-8852501eb63d', 'e7c7bff4-a147-4269-8817-d7cdcf9a1ac6', 'hoan_tat', '{"Fk": [2519.2, 2782.3, 2269.8, 2688, 2403.3, 2823.5, 2605.6, 2340.5, 2764.6, 2466.2]}', '[{"unit": "N/mm²", "label": "Cường độ bám dính khi kéo – sau lão hóa nhiệt", "published": "1,3"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:30.936');
INSERT INTO public.data_revision VALUES ('16ea9608-c8b6-4a7b-b620-2e7586f43285', '49c65cc4-16f5-40f2-afb8-49195a9d9e9f', 'hoan_tat', '{"Fk": [2212.9, 2324.8, 2087.2, 2261.9, 2155.9, 2309.1, 2044, 2236.4, 2134.3, 2342.5]}', '[{"unit": "N/mm²", "label": "Cường độ bám dính khi kéo – sau chu kỳ đóng băng – tan băng", "published": "1,1"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:31.105');
INSERT INTO public.data_revision VALUES ('7448bd9c-6516-4f47-b495-5e69f61d24d1', '67c8323f-c00f-4133-a6b7-a3a162830c29', 'hoan_tat', '{"t": [10, 15, 20, 25, 30], "Fk": [3440, 3033.6, 2448.5, 2157.9, 1790.7]}', '[{"unit": "phút", "label": "Thời gian mở", "published": "≥ 30"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:31.278');
INSERT INTO public.data_revision VALUES ('b485e8fb-083b-4243-9f37-6c080c0e04f7', 'b0a3fd46-cf81-4430-8286-43563ec0ecb5', 'hoan_tat', '{}', '[{"unit": "-", "label": "Kết quả", "published": "Màu đen đồng đều, bề mặt nhẵn"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:31.905');
INSERT INTO public.data_revision VALUES ('7102b2f9-c287-4b96-bacb-3e8f041e7e71', 'c2af1a4c-013e-4b90-9d9e-3d29ffd8d72c', 'hoan_tat', '{"e": [3, 3.1, 3.05, 3.05], "h": [21.85, 21.89, 21.87, 21.87], "p": [45.8, 45.8, 45.8, 45.8], "de": [192.5, 192.6, 192.6, 192.58]}', '[{"unit": "mm", "label": "Đường kính ngoài", "published": "192,57"}, {"unit": "mm", "label": "Độ dày thành ống", "published": "3,05"}, {"unit": "mm", "label": "Bước ren", "published": "45,80"}, {"unit": "mm", "label": "Độ cao bước ren", "published": "21,87"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:32.075');
INSERT INTO public.data_revision VALUES ('8c8e5878-48b7-4a2b-8532-ce0bccb4c0b7', 'b1cb099c-e00e-4b81-91a1-f37b4db7fbde', 'hoan_tat', '{"Fn": 1466.25, "d0": 193.25, "d1": 187.47}', '[{"unit": "%", "label": "Độ biến dạng đường kính ngoài", "published": "2,99"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:32.214');
INSERT INTO public.data_revision VALUES ('a13c5a32-8b03-4384-aa23-456bb9229c6b', 'fddfdb2d-99bd-4c45-9805-21d3072a0ebf', 'hoan_tat', '{"tv": 92}', '[{"unit": "°C", "label": "Nhiệt độ hóa mềm Vicat", "published": "92"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:32.344');
INSERT INTO public.data_revision VALUES ('96cbae15-1ba8-4d83-9053-ac2e67320da3', '6ab49939-21b6-4541-afc6-a2032b22998a', 'hoan_tat', '{"kq": "Không bị đánh thủng"}', '[{"unit": null, "label": "Điện áp đánh thủng 10 kV/mm trong 1 phút", "published": "Không bị đánh thủng"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:32.497');
INSERT INTO public.data_revision VALUES ('40fc13ee-be68-4df8-b3c6-a37cfa1a9661', 'cf6b7a74-d0c2-49eb-9f06-d1c1e3c17b55', 'hoan_tat', '{"m0": 100, "m1": 100.054}', '[{"unit": "%", "label": "Độ hấp thụ nước", "published": "0,054"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:32.651');
INSERT INTO public.data_revision VALUES ('818bb594-f22d-4146-b58a-e675ac7a516e', '5214c7bd-d2ad-4fa0-bf7a-09fd9c8668b0', 'hoan_tat', '{"d0": 193.25, "d2": 182.5}', '[{"unit": "%", "label": "Độ hồi phục đường kính sau 10 h", "published": "94,44"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:32.813');
INSERT INTO public.data_revision VALUES ('8a6f79a4-09aa-41c8-bdaf-4f1693189cdb', 'd120d080-0a99-48a8-b7b1-dd02eba79438', 'hoan_tat', '{"t_moi": 55, "t_tat": 7}', '[{"unit": "s", "label": "Thời gian tự tắt", "published": "7"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:32.973');
INSERT INTO public.data_revision VALUES ('be457801-836f-46a9-9286-1ecdb8279d21', 'ca4b68e0-654a-4f2e-8ca8-6d23bddca3d6', 'hoan_tat', '{"doi": [0, 0, 0, 0]}', '[{"unit": null, "label": "Độ bền màu trong dung dịch", "published": "Không đổi màu"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:33.121');
INSERT INTO public.data_revision VALUES ('3f783d98-e80d-4112-aea7-d73c3b730423', '7f8b4620-19e6-4bef-9287-3052c4914de0', 'hoan_tat', '{"m0": [100, 100, 100, 100, 100], "m1": [100.05, 100.03, 100.04, 100.02, 100.05]}', '[{"unit": "%", "label": "Thay đổi khối lượng lớn nhất", "published": "0,05"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:33.267');
INSERT INTO public.data_revision VALUES ('7669d92c-d886-44ef-97a2-8733e6dcb74c', '187e636a-2c18-4628-abe1-2039ba330663', 'hoan_tat', '{"kq": "Đạt – không rò rỉ, không vỡ", "gio": 165}', '[{"unit": null, "label": "Độ bền áp suất thủy tĩnh", "published": "Đạt – không rò rỉ, không vỡ"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:33.415');
INSERT INTO public.data_revision VALUES ('f3383cfa-399d-4d97-92c6-1bc14e9b2d1f', '132d52e5-3f55-4631-ba13-7cfcc5173b0c', 'hoan_tat', '{"L": 1950, "f": 150, "goc": 42}', '[{"unit": "°", "label": "Độ cong góc uốn", "published": "42"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:33.57');
INSERT INTO public.data_revision VALUES ('46edc717-55f4-47aa-845d-e0aa5de1e729', 'e4259025-5c69-42e0-8b97-bfc890c6954a', 'hoan_tat', '{"Fk": [1963.5, 1963.5, 1963.5, 1963.5, 3927, 3927, 785.4, 785.4, 4319.7, 4319.7]}', '[]', 'Lệch quá giới hạn – phải thử lại', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:34.105');
INSERT INTO public.data_revision VALUES ('0289a7b6-b21c-4627-b4b3-b0cc745872e6', '5310afa1-a101-4e68-b118-04c119fbac37', 'hoan_tat', '{}', '[{"unit": "MPa; %", "label": "Kết quả", "published": "Rm 612; Re 445; A5 18"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:35.08');
INSERT INTO public.data_revision VALUES ('37edbfad-74aa-405f-a975-9df64ff070e8', '5310afa1-a101-4e68-b118-04c119fbac37', 'tra_lai', '{}', '[{"unit": "MPa; %", "label": "Kết quả", "published": "Rm 612; Re 445; A5 18"}]', 'Thiếu đơn vị và đơn trọng – ghi lại theo phiếu máy kéo', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-12-02 05:51:35.125');
INSERT INTO public.data_revision VALUES ('0a89949e-44a8-443a-a427-a1fe6f9a51a3', '8d03ca74-b94a-4df0-ae4c-5c7c56b11621', 'khong_thu_duoc', NULL, '[]', 'Viên mẫu vỡ góc khi tháo khuôn', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:35.329');
INSERT INTO public.data_revision VALUES ('efa0f84b-3e45-4a09-a77c-cc3d28c49c03', '015f5248-a5b4-41db-b64e-209b50bbf022', 'hoan_tat', '{}', '[{"unit": "MPa", "label": "Kết quả", "published": "31,4"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:36.125');
INSERT INTO public.data_revision VALUES ('18122c3b-8f04-4bde-8abe-02b8e455b152', 'e4c0bdfa-3c2e-4474-b736-a162474cf9aa', 'hoan_tat', '{}', '[{"unit": "MPa", "label": "Kết quả", "published": "32,0"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:36.274');
INSERT INTO public.data_revision VALUES ('17af5f5f-ae5d-4408-b53b-f8750510ba65', '1d91d49b-5736-449d-b0d8-304ce16488b5', 'hoan_tat', '{"m0": [1903, 1912, 1899, 1926, 1926], "m1": [2100, 2115, 2088, 2130, 2132]}', '[{"unit": "%", "label": "Độ hút nước trung bình", "published": "10,4"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:36.735');
INSERT INTO public.data_revision VALUES ('ec0925bb-f710-4990-95b1-8ab9c5f21222', '9b3dca95-d029-4032-8149-f25b1d63a517', 'hoan_tat', '{"m0": [2000, 2000, 2000, 2000, 2000], "m1": [2340, 2350, 2330, 2345, 2335]}', '[{"unit": "%", "label": "Độ hút nước trung bình", "published": "17,0"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:36.891');
INSERT INTO public.data_revision VALUES ('f719fdb2-9cad-4739-897d-5d58d89b280c', '66a7da28-43ee-47d5-908d-c67f45f52a72', 'hoan_tat', '{}', '[{"unit": "MPa; %", "label": "Kết quả", "published": "Re 452; Rm 598; A5 19"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:39.977');
INSERT INTO public.data_revision VALUES ('397cf128-1ee3-4db4-a448-6559fc19b42c', '3ccefaed-ed83-4400-8c9f-4e5083a66903', 'hoan_tat', '{}', '[{"unit": "-", "label": "Kết quả", "published": "Không nứt"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:40.08');
INSERT INTO public.data_revision VALUES ('be062afd-3157-4b02-8811-17532d0355bb', 'fdb40f91-58d6-479e-98e9-d58fd072ed6e', 'hoan_tat', '{}', '[{"unit": "MPa", "label": "Kết quả", "published": "33,1"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:41.01');
INSERT INTO public.data_revision VALUES ('c68efcca-6063-4b24-b958-fb50c7632952', '1318e836-12ee-413e-ad93-50c6c6886438', 'hoan_tat', '{}', '[{"unit": "-", "label": "Kết quả", "published": "Đạt B6"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:41.66');
INSERT INTO public.data_revision VALUES ('17eed4d1-d557-4de0-b9f6-2b4d1bfc6f12', 'fad24be7-01d0-44b0-9c92-1336f94fce78', 'hoan_tat', '{}', '[{"unit": "MPa", "label": "Kết quả", "published": "30,2"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:42.643');
INSERT INTO public.data_revision VALUES ('a100ce33-10a9-4498-b7c2-dd3fb6bf6a03', 'c47d018f-0a96-4a1d-b1ef-9bd2819bbb80', 'hoan_tat', '{}', '[{"unit": "MPa", "label": "Kết quả", "published": "29,8"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:43.481');
INSERT INTO public.data_revision VALUES ('04bce549-e4e4-414d-a5c5-c7b7b301f74c', 'c47d018f-0a96-4a1d-b1ef-9bd2819bbb80', 'hoan_tat', '{}', '[{"unit": "MPa", "label": "Kết quả", "published": "28,9"}]', NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:44.157');


--
-- Data for Name: delegation; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: env_log; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.env_log VALUES ('06410d74-0a82-45c9-aa1c-c5f63b56bce1', '04c35d88-f245-4959-933c-21d6abb2b20a', NULL, '2026-11-26 14:24:32.281', 27.4, 66, 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu');
INSERT INTO public.env_log VALUES ('c5092755-d6d6-4757-b176-56dd56388715', '04c35d88-f245-4959-933c-21d6abb2b20a', NULL, '2026-11-27 04:00:50.465', 27.5, 70, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk');
INSERT INTO public.env_log VALUES ('97ee01fa-7a47-4764-a690-7ac06dd6d17e', '04c35d88-f245-4959-933c-21d6abb2b20a', NULL, '2026-11-27 04:26:31.109', 27, 70, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk');
INSERT INTO public.env_log VALUES ('36cca647-586f-4547-8bfa-0cf3274cbb0f', '04c35d88-f245-4959-933c-21d6abb2b20a', NULL, '2026-11-28 00:18:18.774', 27.4, 66, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N');
INSERT INTO public.env_log VALUES ('8a4fb2e0-efa8-4242-b4e3-f4d98a111656', '04c35d88-f245-4959-933c-21d6abb2b20a', NULL, '2026-12-01 05:31:51.211', 27, 70, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N');


--
-- Data for Name: equipment; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.equipment VALUES ('1805a460-436f-47c3-83c2-fd0bca6fa873', 'MN01', 'Máy nén 2000 kN', 'TYA-2000-0417', NULL, NULL, '04c35d88-f245-4959-933c-21d6abb2b20a', 'dang_dung', false, 12, NULL, '2026-11-26 12:37:48.835', '2026-11-28 10:20:23.227');
INSERT INTO public.equipment VALUES ('be502e2b-37cd-4ba8-a02a-5cfeed396f92', 'VD-TS01', 'Tủ sấy 300 °C (ví dụ)', NULL, NULL, NULL, NULL, 'dang_dung', false, 12, NULL, '2026-12-02 05:51:25.715', '2026-12-02 05:51:25.715');
INSERT INTO public.equipment VALUES ('77a14f2e-1686-472b-b1d5-0b6fad16c3fc', 'VD-CAN01', 'Cân kỹ thuật 30 kg (ví dụ)', NULL, NULL, NULL, NULL, 'dang_dung', false, 12, NULL, '2026-12-02 05:51:25.749', '2026-12-02 05:51:25.749');
INSERT INTO public.equipment VALUES ('6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde', 'VD-MN01', 'Máy nén 1500 kN (ví dụ)', NULL, NULL, NULL, NULL, 'dang_dung', false, 12, NULL, '2026-12-02 05:51:25.767', '2026-12-02 05:51:25.767');
INSERT INTO public.equipment VALUES ('7fc52922-1408-47de-8713-ea21aa6be993', 'VD-MK01', 'Máy kéo thép 1000 kN (ví dụ)', NULL, NULL, NULL, NULL, 'dang_dung', false, 12, NULL, '2026-12-02 05:51:25.78', '2026-12-02 05:51:25.78');
INSERT INTO public.equipment VALUES ('1ff8a801-fa73-4a88-a2e3-0b7e8f3b180f', 'VD-SANG', 'Bộ sàng tiêu chuẩn (ví dụ)', NULL, NULL, NULL, NULL, 'tam_ngung', false, 12, NULL, '2026-12-02 05:51:25.792', '2026-12-02 05:51:25.792');


--
-- Data for Name: full_process_grant; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.full_process_grant VALUES ('0eb920fb-028c-4577-b7f6-477811febca4', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', NULL, '2026-11-27', NULL, 'Chieu chi con mot nguoi o phong', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-27 09:14:36.268', NULL, NULL, NULL);


--
-- Data for Name: intake_batch; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.intake_batch VALUES ('e55f82a2-a478-43c0-827d-6d9dc3121132', 'DN26-0001', '46d59d04-a7d4-4753-9ad0-111298e5c16f', 'Nhà ở xã hội Kiến Hưng (thử)', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-28 03:10:01.424');
INSERT INTO public.intake_batch VALUES ('0a117c7e-f8d5-4933-8fce-2f4c4be92ff9', 'DN26-0002', '545c23b8-a840-40f1-a0f7-40dcaa166ada', 'Trạm trộn số 2', NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:26.391');


--
-- Data for Name: market_price; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.market_price VALUES ('de703758-3546-4944-a39e-10ba2a4a2f27', 'Viện IBST (LAS 03)', 146000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('de703758-3546-4944-a39e-10ba2a4a2f27', 'Cty Minh Sơn (Bắc Ninh)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('de703758-3546-4944-a39e-10ba2a4a2f27', 'Cty BTD (Bắc Ninh)', 40000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('ce62917c-e411-4724-9a3e-f3e2cee04673', 'Viện IBST (LAS 03)', 254800, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('ce62917c-e411-4724-9a3e-f3e2cee04673', 'Đơn giá Vingroup', 370000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('ce62917c-e411-4724-9a3e-f3e2cee04673', 'Cty Minh Sơn (Bắc Ninh)', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('ce62917c-e411-4724-9a3e-f3e2cee04673', 'Cty BTD (Bắc Ninh)', 40000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3f77e281-5b18-46fd-85ca-bc7a9434247d', 'Viện VLXD', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3f77e281-5b18-46fd-85ca-bc7a9434247d', 'Cty Minh Sơn (Bắc Ninh)', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3f77e281-5b18-46fd-85ca-bc7a9434247d', 'Cty BTD (Bắc Ninh)', 70000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('efd6e766-dd4a-4a90-b5e4-e3fef8d2ee51', 'Viện VLXD', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('efd6e766-dd4a-4a90-b5e4-e3fef8d2ee51', 'Viện IBST (LAS 03)', 190700, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('efd6e766-dd4a-4a90-b5e4-e3fef8d2ee51', 'Cty Minh Sơn (Bắc Ninh)', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e209d137-81c6-4d7d-bf72-c6bf175714e0', 'Viện IBST (LAS 03)', 528000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e209d137-81c6-4d7d-bf72-c6bf175714e0', 'Đơn giá Vingroup', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e209d137-81c6-4d7d-bf72-c6bf175714e0', 'Cty Minh Sơn (Bắc Ninh)', 350000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e209d137-81c6-4d7d-bf72-c6bf175714e0', 'Cty BTD (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1147dfd5-9d7c-4784-8782-f21a8ed12da5', 'Viện VLXD', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1147dfd5-9d7c-4784-8782-f21a8ed12da5', 'Viện IBST (LAS 03)', 168000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1147dfd5-9d7c-4784-8782-f21a8ed12da5', 'Cty Minh Sơn (Bắc Ninh)', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1147dfd5-9d7c-4784-8782-f21a8ed12da5', 'Cty BTD (Bắc Ninh)', 40000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('169d2052-c3b6-4b89-b9c0-fb72e566d04c', 'Viện VLXD', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('169d2052-c3b6-4b89-b9c0-fb72e566d04c', 'Viện IBST (LAS 03)', 206000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8ccb6600-2367-4a17-b3dc-7b2e9da44948', 'Viện VLXD', 400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8ccb6600-2367-4a17-b3dc-7b2e9da44948', 'Viện IBST (LAS 03)', 221500, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8ccb6600-2367-4a17-b3dc-7b2e9da44948', 'Trọng điểm 1 (ITST)', 400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8ccb6600-2367-4a17-b3dc-7b2e9da44948', 'Đơn giá Vingroup', 160000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8ccb6600-2367-4a17-b3dc-7b2e9da44948', 'Cty Minh Sơn (Bắc Ninh)', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8ccb6600-2367-4a17-b3dc-7b2e9da44948', 'Cty BTD (Bắc Ninh)', 70000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d702efd8-b5da-4fa9-bac5-cdf837677830', 'Viện VLXD', 600000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d702efd8-b5da-4fa9-bac5-cdf837677830', 'Viện IBST (LAS 03)', 402900, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d702efd8-b5da-4fa9-bac5-cdf837677830', 'Trọng điểm 1 (ITST)', 350000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d702efd8-b5da-4fa9-bac5-cdf837677830', 'Đơn giá Vingroup', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d702efd8-b5da-4fa9-bac5-cdf837677830', 'Cty Minh Sơn (Bắc Ninh)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d702efd8-b5da-4fa9-bac5-cdf837677830', 'Cty BTD (Bắc Ninh)', 60000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('447bc433-4028-4cac-817c-77e6f4350ad9', 'Viện VLXD', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('447bc433-4028-4cac-817c-77e6f4350ad9', 'Viện IBST (LAS 03)', 104600, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('447bc433-4028-4cac-817c-77e6f4350ad9', 'Trọng điểm 1 (ITST)', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('447bc433-4028-4cac-817c-77e6f4350ad9', 'Đơn giá Vingroup', 220000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('447bc433-4028-4cac-817c-77e6f4350ad9', 'Cty Minh Sơn (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('447bc433-4028-4cac-817c-77e6f4350ad9', 'Cty BTD (Bắc Ninh)', 40000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('b8472d5e-0ef0-468c-9b24-29b6ace4b37a', 'Viện VLXD', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('b8472d5e-0ef0-468c-9b24-29b6ace4b37a', 'Viện IBST (LAS 03)', 174600, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('b8472d5e-0ef0-468c-9b24-29b6ace4b37a', 'Trọng điểm 1 (ITST)', 350000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('b8472d5e-0ef0-468c-9b24-29b6ace4b37a', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('b8472d5e-0ef0-468c-9b24-29b6ace4b37a', 'Cty Minh Sơn (Bắc Ninh)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('b8472d5e-0ef0-468c-9b24-29b6ace4b37a', 'Cty BTD (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('34e57e34-5241-4098-b3e8-6ee6f65bc43d', 'Viện VLXD', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('34e57e34-5241-4098-b3e8-6ee6f65bc43d', 'Viện IBST (LAS 03)', 123500, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('34e57e34-5241-4098-b3e8-6ee6f65bc43d', 'Trọng điểm 1 (ITST)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('34e57e34-5241-4098-b3e8-6ee6f65bc43d', 'Đơn giá Vingroup', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('34e57e34-5241-4098-b3e8-6ee6f65bc43d', 'Cty Minh Sơn (Bắc Ninh)', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('34e57e34-5241-4098-b3e8-6ee6f65bc43d', 'Cty BTD (Bắc Ninh)', 40000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('0152cd57-140f-4e6e-88d9-5243a063d22e', 'Viện VLXD', 1000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('0152cd57-140f-4e6e-88d9-5243a063d22e', 'Viện IBST (LAS 03)', 1000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('0152cd57-140f-4e6e-88d9-5243a063d22e', 'Trọng điểm 1 (ITST)', 450000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('0152cd57-140f-4e6e-88d9-5243a063d22e', 'Đơn giá Vingroup', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e70272b9-9d26-451c-b711-28da68fbef56', 'Viện VLXD', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e70272b9-9d26-451c-b711-28da68fbef56', 'Viện IBST (LAS 03)', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e70272b9-9d26-451c-b711-28da68fbef56', 'Trọng điểm 1 (ITST)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e70272b9-9d26-451c-b711-28da68fbef56', 'Đơn giá Vingroup', 70000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e70272b9-9d26-451c-b711-28da68fbef56', 'Cty Minh Sơn (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e70272b9-9d26-451c-b711-28da68fbef56', 'Cty BTD (Bắc Ninh)', 50000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('aea03254-8889-42de-bdd9-784fda60ecd9', 'Đơn giá Vingroup', 2000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('79c583b7-3636-4ca4-9a9a-3c21a331f859', 'Trọng điểm 1 (ITST)', 1000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('79c583b7-3636-4ca4-9a9a-3c21a331f859', 'Đơn giá Vingroup', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8e2b809f-2114-49d2-9fe4-9ef6d211631b', 'Trọng điểm 1 (ITST)', 600000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('03867817-58e7-4a06-b097-bff3215f0ad3', 'Đơn giá Vingroup', 1200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('30b30459-0a5f-4cea-9249-2d725df7cf07', 'Viện IBST (LAS 03)', 227000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d8caa041-4b65-4318-a520-9f87a507fb2c', 'Viện VLXD', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d8caa041-4b65-4318-a520-9f87a507fb2c', 'Viện IBST (LAS 03)', 259900, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d8caa041-4b65-4318-a520-9f87a507fb2c', 'Đơn giá Vingroup', 160000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d8caa041-4b65-4318-a520-9f87a507fb2c', 'Cty Minh Sơn (Bắc Ninh)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d8caa041-4b65-4318-a520-9f87a507fb2c', 'Cty BTD (Bắc Ninh)', 70000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a80153c4-caf6-4139-8eeb-0ff162bd96c1', 'Viện VLXD', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a80153c4-caf6-4139-8eeb-0ff162bd96c1', 'Viện IBST (LAS 03)', 226700, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a80153c4-caf6-4139-8eeb-0ff162bd96c1', 'Trọng điểm 1 (ITST)', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a80153c4-caf6-4139-8eeb-0ff162bd96c1', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a80153c4-caf6-4139-8eeb-0ff162bd96c1', 'Cty Minh Sơn (Bắc Ninh)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a80153c4-caf6-4139-8eeb-0ff162bd96c1', 'Cty BTD (Bắc Ninh)', 30000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1feb0ce7-9cbb-424b-b8a4-0a5a266cbf38', 'Viện VLXD', 800000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1feb0ce7-9cbb-424b-b8a4-0a5a266cbf38', 'Viện IBST (LAS 03)', 464600, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1feb0ce7-9cbb-424b-b8a4-0a5a266cbf38', 'Trọng điểm 1 (ITST)', 900000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1feb0ce7-9cbb-424b-b8a4-0a5a266cbf38', 'Đơn giá Vingroup', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1feb0ce7-9cbb-424b-b8a4-0a5a266cbf38', 'Cty Minh Sơn (Bắc Ninh)', 210000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1feb0ce7-9cbb-424b-b8a4-0a5a266cbf38', 'Cty BTD (Bắc Ninh)', 60000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('859df3db-b142-447e-b545-e45160a43141', 'Viện VLXD', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('859df3db-b142-447e-b545-e45160a43141', 'Viện IBST (LAS 03)', 116800, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('859df3db-b142-447e-b545-e45160a43141', 'Trọng điểm 1 (ITST)', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('859df3db-b142-447e-b545-e45160a43141', 'Đơn giá Vingroup', 220000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('859df3db-b142-447e-b545-e45160a43141', 'Cty Minh Sơn (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('859df3db-b142-447e-b545-e45160a43141', 'Cty BTD (Bắc Ninh)', 40000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('dbd3b053-1395-4833-b5c4-f03c71c58b09', 'Viện VLXD', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('dbd3b053-1395-4833-b5c4-f03c71c58b09', 'Viện IBST (LAS 03)', 140000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('dbd3b053-1395-4833-b5c4-f03c71c58b09', 'Trọng điểm 1 (ITST)', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('dbd3b053-1395-4833-b5c4-f03c71c58b09', 'Đơn giá Vingroup', 70000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('dbd3b053-1395-4833-b5c4-f03c71c58b09', 'Cty Minh Sơn (Bắc Ninh)', 80000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4ecc9c8e-f5fe-44c9-b560-75d2dc5428f1', 'Viện VLXD', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4ecc9c8e-f5fe-44c9-b560-75d2dc5428f1', 'Viện IBST (LAS 03)', 164300, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4ecc9c8e-f5fe-44c9-b560-75d2dc5428f1', 'Trọng điểm 1 (ITST)', 350000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4ecc9c8e-f5fe-44c9-b560-75d2dc5428f1', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4ecc9c8e-f5fe-44c9-b560-75d2dc5428f1', 'Cty Minh Sơn (Bắc Ninh)', 110000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4ecc9c8e-f5fe-44c9-b560-75d2dc5428f1', 'Cty BTD (Bắc Ninh)', 70000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9571bda8-df56-4464-ad58-df7211a1da05', 'Viện VLXD', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9571bda8-df56-4464-ad58-df7211a1da05', 'Trọng điểm 1 (ITST)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9571bda8-df56-4464-ad58-df7211a1da05', 'Đơn giá Vingroup', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('402638b6-c7cb-40d7-a367-4f458e544328', 'Viện IBST (LAS 03)', 2400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('402638b6-c7cb-40d7-a367-4f458e544328', 'Trọng điểm 1 (ITST)', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('402638b6-c7cb-40d7-a367-4f458e544328', 'Đơn giá Vingroup', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('402638b6-c7cb-40d7-a367-4f458e544328', 'Cty Minh Sơn (Bắc Ninh)', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('402638b6-c7cb-40d7-a367-4f458e544328', 'Cty BTD (Bắc Ninh)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('28b7ea54-8aef-4219-b24c-7f2cb373e859', 'Viện VLXD', 700000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('28b7ea54-8aef-4219-b24c-7f2cb373e859', 'Trọng điểm 1 (ITST)', 800000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('28b7ea54-8aef-4219-b24c-7f2cb373e859', 'Đơn giá Vingroup', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('28b7ea54-8aef-4219-b24c-7f2cb373e859', 'Cty Minh Sơn (Bắc Ninh)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('28b7ea54-8aef-4219-b24c-7f2cb373e859', 'Cty BTD (Bắc Ninh)', 50000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d082c0fe-bc4b-4cc0-aa6c-5e050d7b27ab', 'Viện VLXD', 450000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d082c0fe-bc4b-4cc0-aa6c-5e050d7b27ab', 'Viện IBST (LAS 03)', 766000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d082c0fe-bc4b-4cc0-aa6c-5e050d7b27ab', 'Trọng điểm 1 (ITST)', 700000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d082c0fe-bc4b-4cc0-aa6c-5e050d7b27ab', 'Đơn giá Vingroup', 350000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d082c0fe-bc4b-4cc0-aa6c-5e050d7b27ab', 'Cty Minh Sơn (Bắc Ninh)', 350000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d082c0fe-bc4b-4cc0-aa6c-5e050d7b27ab', 'Cty BTD (Bắc Ninh)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('6a12a9ca-8c49-4e65-af9b-f117dff1391d', 'Trọng điểm 1 (ITST)', 400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('6a12a9ca-8c49-4e65-af9b-f117dff1391d', 'Đơn giá Vingroup', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('6a12a9ca-8c49-4e65-af9b-f117dff1391d', 'Cty Minh Sơn (Bắc Ninh)', 110000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('2a6ddc90-f484-40f8-b69b-a89de0db9e2d', 'Trọng điểm 1 (ITST)', 5000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('2a6ddc90-f484-40f8-b69b-a89de0db9e2d', 'Đơn giá Vingroup', 2000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('25c194f9-21d7-47a5-99c6-a692d2a6773e', 'Trọng điểm 1 (ITST)', 350000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('25c194f9-21d7-47a5-99c6-a692d2a6773e', 'Đơn giá Vingroup', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('b5e8374f-4b5b-4ad9-a2b3-7e5c08a32edd', 'Đơn giá Vingroup', 1200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a56f8baf-5535-4de8-a553-2b541eadb755', 'Viện VLXD', 1800000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a56f8baf-5535-4de8-a553-2b541eadb755', 'Viện IBST (LAS 03)', 1915700, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a56f8baf-5535-4de8-a553-2b541eadb755', 'Cty Minh Sơn (Bắc Ninh)', 3000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a56f8baf-5535-4de8-a553-2b541eadb755', 'Cty BTD (Bắc Ninh)', 600000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('f2fa8666-32dd-4abe-92fd-e16e42f07015', 'Viện VLXD', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('f2fa8666-32dd-4abe-92fd-e16e42f07015', 'Viện IBST (LAS 03)', 180000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('f2fa8666-32dd-4abe-92fd-e16e42f07015', 'Đơn giá Vingroup', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('f2fa8666-32dd-4abe-92fd-e16e42f07015', 'Cty Minh Sơn (Bắc Ninh)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('b2bcc721-667e-4988-a39d-de2a49307ac0', 'Viện VLXD', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('b2bcc721-667e-4988-a39d-de2a49307ac0', 'Cty Minh Sơn (Bắc Ninh)', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3529287c-3bb0-4a45-bc38-f774fb8f5840', 'Viện VLXD', 1500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3529287c-3bb0-4a45-bc38-f774fb8f5840', 'Viện IBST (LAS 03)', 900000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3529287c-3bb0-4a45-bc38-f774fb8f5840', 'Đơn giá Vingroup', 600000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('bb70b634-34fd-4491-9a17-2ca73b2100d3', 'Viện VLXD', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('bb70b634-34fd-4491-9a17-2ca73b2100d3', 'Viện IBST (LAS 03)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('bb70b634-34fd-4491-9a17-2ca73b2100d3', 'Đơn giá Vingroup', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('bb70b634-34fd-4491-9a17-2ca73b2100d3', 'Cty Minh Sơn (Bắc Ninh)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('85b060a8-8f63-4686-a3ed-9253097ab68b', 'Viện VLXD', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('85b060a8-8f63-4686-a3ed-9253097ab68b', 'Viện IBST (LAS 03)', 850000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('85b060a8-8f63-4686-a3ed-9253097ab68b', 'Đơn giá Vingroup', 550000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('2521a289-c0bc-4939-8817-f0ecb95b08a4', 'Viện IBST (LAS 03)', 750000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('44795568-a4bd-43a9-9003-ff77311aee68', 'Viện VLXD', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('44795568-a4bd-43a9-9003-ff77311aee68', 'Viện IBST (LAS 03)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('44795568-a4bd-43a9-9003-ff77311aee68', 'Đơn giá Vingroup', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('44795568-a4bd-43a9-9003-ff77311aee68', 'Cty Minh Sơn (Bắc Ninh)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('b377cf81-d769-4e99-a7d4-f79dfc7603fb', 'Viện VLXD', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('b377cf81-d769-4e99-a7d4-f79dfc7603fb', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('b377cf81-d769-4e99-a7d4-f79dfc7603fb', 'Cty Minh Sơn (Bắc Ninh)', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('af97809d-b7dc-4c7d-bb77-6c4abe4e8ac0', 'Viện VLXD', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('af97809d-b7dc-4c7d-bb77-6c4abe4e8ac0', 'Viện IBST (LAS 03)', 450000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('af97809d-b7dc-4c7d-bb77-6c4abe4e8ac0', 'Đơn giá Vingroup', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('38c3048b-c785-4b3e-ad3e-18a78c760604', 'Viện VLXD', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('38c3048b-c785-4b3e-ad3e-18a78c760604', 'Đơn giá Vingroup', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3345e489-79c7-4b06-a745-294c88ca6e96', 'Viện IBST (LAS 03)', 210000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3345e489-79c7-4b06-a745-294c88ca6e96', 'Cty Minh Sơn (Bắc Ninh)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3345e489-79c7-4b06-a745-294c88ca6e96', 'Cty BTD (Bắc Ninh)', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('7e27e778-3ee0-47e2-a9a9-69544547e051', 'Viện IBST (LAS 03)', 210000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('7e27e778-3ee0-47e2-a9a9-69544547e051', 'Cty Minh Sơn (Bắc Ninh)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('7e27e778-3ee0-47e2-a9a9-69544547e051', 'Cty BTD (Bắc Ninh)', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('cadc65b6-515a-4229-ab4f-27af2496ad34', 'Viện IBST (LAS 03)', 210000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('cadc65b6-515a-4229-ab4f-27af2496ad34', 'Cty Minh Sơn (Bắc Ninh)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('cadc65b6-515a-4229-ab4f-27af2496ad34', 'Cty BTD (Bắc Ninh)', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('51809d3b-8c80-46db-a5c3-56edaa39a2f4', 'Viện IBST (LAS 03)', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('fc630d83-b4f1-4843-9ee6-f886281d9f8b', 'Viện IBST (LAS 03)', 450000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('fc630d83-b4f1-4843-9ee6-f886281d9f8b', 'Cty Minh Sơn (Bắc Ninh)', 350000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a1118b95-7faf-4b40-90a3-63d65ad9bd1e', 'Viện VLXD', 900000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a1118b95-7faf-4b40-90a3-63d65ad9bd1e', 'Viện IBST (LAS 03)', 538100, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a1118b95-7faf-4b40-90a3-63d65ad9bd1e', 'Đơn giá Vingroup', 800000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a1118b95-7faf-4b40-90a3-63d65ad9bd1e', 'Cty Minh Sơn (Bắc Ninh)', 600000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a1118b95-7faf-4b40-90a3-63d65ad9bd1e', 'Cty BTD (Bắc Ninh)', 1000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('061193c6-fabf-4a18-bbbe-ab0c2ae40447', 'Viện VLXD', 1200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('061193c6-fabf-4a18-bbbe-ab0c2ae40447', 'Viện IBST (LAS 03)', 664600, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('061193c6-fabf-4a18-bbbe-ab0c2ae40447', 'Đơn giá Vingroup', 1000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('061193c6-fabf-4a18-bbbe-ab0c2ae40447', 'Cty Minh Sơn (Bắc Ninh)', 800000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('061193c6-fabf-4a18-bbbe-ab0c2ae40447', 'Cty BTD (Bắc Ninh)', 1000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('99fde212-89d7-4e96-af8e-14363a7a6aea', 'Viện VLXD', 1500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('99fde212-89d7-4e96-af8e-14363a7a6aea', 'Viện IBST (LAS 03)', 790900, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('99fde212-89d7-4e96-af8e-14363a7a6aea', 'Đơn giá Vingroup', 1200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('99fde212-89d7-4e96-af8e-14363a7a6aea', 'Cty Minh Sơn (Bắc Ninh)', 1000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('99fde212-89d7-4e96-af8e-14363a7a6aea', 'Cty BTD (Bắc Ninh)', 1000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('722ed701-ef56-4e46-b504-4f1709b70700', 'Viện VLXD', 1800000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('722ed701-ef56-4e46-b504-4f1709b70700', 'Viện IBST (LAS 03)', 938000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('722ed701-ef56-4e46-b504-4f1709b70700', 'Đơn giá Vingroup', 1400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('722ed701-ef56-4e46-b504-4f1709b70700', 'Cty Minh Sơn (Bắc Ninh)', 1200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('722ed701-ef56-4e46-b504-4f1709b70700', 'Cty BTD (Bắc Ninh)', 1000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c28b356c-28c5-4d19-8418-717e6de41dbd', 'Viện VLXD', 2100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c28b356c-28c5-4d19-8418-717e6de41dbd', 'Viện IBST (LAS 03)', 1338000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c28b356c-28c5-4d19-8418-717e6de41dbd', 'Đơn giá Vingroup', 1600000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c28b356c-28c5-4d19-8418-717e6de41dbd', 'Cty Minh Sơn (Bắc Ninh)', 1400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c28b356c-28c5-4d19-8418-717e6de41dbd', 'Cty BTD (Bắc Ninh)', 1000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('2ac4fd0f-3b52-4dad-8118-1a51fe876bb8', 'Viện VLXD', 2400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('2ac4fd0f-3b52-4dad-8118-1a51fe876bb8', 'Viện IBST (LAS 03)', 1838000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('2ac4fd0f-3b52-4dad-8118-1a51fe876bb8', 'Đơn giá Vingroup', 1800000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('2ac4fd0f-3b52-4dad-8118-1a51fe876bb8', 'Cty Minh Sơn (Bắc Ninh)', 1600000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('2ac4fd0f-3b52-4dad-8118-1a51fe876bb8', 'Cty BTD (Bắc Ninh)', 1000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 'Viện VLXD', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 'Viện IBST (LAS 03)', 99000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 'Đơn giá Vingroup', 95000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 'Cty Minh Sơn (Bắc Ninh)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 'Cty BTD (Bắc Ninh)', 90000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e72c8ddd-2233-4a96-9ece-2f49eff11518', 'Viện IBST (LAS 03)', 180000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e72c8ddd-2233-4a96-9ece-2f49eff11518', 'Đơn giá Vingroup', 95000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e72c8ddd-2233-4a96-9ece-2f49eff11518', 'Cty Minh Sơn (Bắc Ninh)', 180000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('23971d6a-da8c-48c5-bb16-040f9ac10093', 'Viện IBST (LAS 03)', 40000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8eaddb0c-dd22-40a6-ac79-de54fe2e6e11', 'Viện VLXD', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8eaddb0c-dd22-40a6-ac79-de54fe2e6e11', 'Viện IBST (LAS 03)', 210000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8eaddb0c-dd22-40a6-ac79-de54fe2e6e11', 'Đơn giá Vingroup', 95000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8eaddb0c-dd22-40a6-ac79-de54fe2e6e11', 'Cty Minh Sơn (Bắc Ninh)', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8eaddb0c-dd22-40a6-ac79-de54fe2e6e11', 'Cty BTD (Bắc Ninh)', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('eb540a9c-97b6-4506-abb3-c676edd9b759', 'Viện VLXD', 600000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('eb540a9c-97b6-4506-abb3-c676edd9b759', 'Viện IBST (LAS 03)', 165000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('eb540a9c-97b6-4506-abb3-c676edd9b759', 'Đơn giá Vingroup', 210000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('afabdc0b-cf49-4089-83b0-98550d5515ce', 'Viện IBST (LAS 03)', 256200, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('afabdc0b-cf49-4089-83b0-98550d5515ce', 'Đơn giá Vingroup', 210000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('afabdc0b-cf49-4089-83b0-98550d5515ce', 'Cty Minh Sơn (Bắc Ninh)', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('6a2e9983-b6cc-4ebf-813a-9c0fca187f0f', 'Viện VLXD', 700000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('6a2e9983-b6cc-4ebf-813a-9c0fca187f0f', 'Viện IBST (LAS 03)', 360000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('6a2e9983-b6cc-4ebf-813a-9c0fca187f0f', 'Đơn giá Vingroup', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c1911df1-8045-4dac-8217-fecec322a0af', 'Viện VLXD', 1800000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c1911df1-8045-4dac-8217-fecec322a0af', 'Cty Minh Sơn (Bắc Ninh)', 1500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c1911df1-8045-4dac-8217-fecec322a0af', 'Cty BTD (Bắc Ninh)', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('523439a6-a9b1-4a31-8683-5fb822f7bde2', 'Viện IBST (LAS 03)', 230000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('523439a6-a9b1-4a31-8683-5fb822f7bde2', 'Đơn giá Vingroup', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('523439a6-a9b1-4a31-8683-5fb822f7bde2', 'Cty BTD (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('fd3361c1-3768-4a70-835a-d897d8101f09', 'Viện VLXD', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('fd3361c1-3768-4a70-835a-d897d8101f09', 'Viện IBST (LAS 03)', 1300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('fd3361c1-3768-4a70-835a-d897d8101f09', 'Đơn giá Vingroup', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('fd3361c1-3768-4a70-835a-d897d8101f09', 'Cty Minh Sơn (Bắc Ninh)', 1500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a51655fd-6322-44fe-80bf-9962d8cbf452', 'Viện VLXD', 400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a51655fd-6322-44fe-80bf-9962d8cbf452', 'Viện IBST (LAS 03)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('a51655fd-6322-44fe-80bf-9962d8cbf452', 'Đơn giá Vingroup', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d99e847d-1b9e-4e3d-bb41-360d8423d0b2', 'Viện IBST (LAS 03)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('30fae2d2-f356-40c2-9880-e8fd88cd6d89', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('02757e63-2a81-4a35-9736-2a29e4443a10', 'Viện VLXD', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('02757e63-2a81-4a35-9736-2a29e4443a10', 'Cty BTD (Bắc Ninh)', 70000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('507b216b-75b6-44f5-ad47-3e3c2c3c5e6a', 'Viện VLXD', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('507b216b-75b6-44f5-ad47-3e3c2c3c5e6a', 'Viện IBST (LAS 03)', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('507b216b-75b6-44f5-ad47-3e3c2c3c5e6a', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('507b216b-75b6-44f5-ad47-3e3c2c3c5e6a', 'Cty Minh Sơn (Bắc Ninh)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('507b216b-75b6-44f5-ad47-3e3c2c3c5e6a', 'Cty BTD (Bắc Ninh)', 70000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3c2d1893-0ca0-4787-967f-8e4bb438b61d', 'Viện IBST (LAS 03)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3c2d1893-0ca0-4787-967f-8e4bb438b61d', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('5fe2bc29-36a7-44f4-897a-a49b7a5fb2e0', 'Viện IBST (LAS 03)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('78ba5f4c-36ae-4c5c-9072-fd6061001aba', 'Viện IBST (LAS 03)', 450000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('78ba5f4c-36ae-4c5c-9072-fd6061001aba', 'Đơn giá Vingroup', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c4195fec-5f33-4ff6-bacb-151ee6a57a7c', 'Viện IBST (LAS 03)', 180000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c4195fec-5f33-4ff6-bacb-151ee6a57a7c', 'Cty Minh Sơn (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('34c80bab-661d-4468-8533-46e12901628c', 'Viện VLXD', 1000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('34c80bab-661d-4468-8533-46e12901628c', 'Viện IBST (LAS 03)', 1078800, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('34c80bab-661d-4468-8533-46e12901628c', 'Cty BTD (Bắc Ninh)', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3b2fc57c-34d9-4c03-bfbd-165d5c16b1bf', 'Viện VLXD', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3b2fc57c-34d9-4c03-bfbd-165d5c16b1bf', 'Trọng điểm 1 (ITST)', 400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3b2fc57c-34d9-4c03-bfbd-165d5c16b1bf', 'Đơn giá Vingroup', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3b2fc57c-34d9-4c03-bfbd-165d5c16b1bf', 'Cty Minh Sơn (Bắc Ninh)', 180000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3b2fc57c-34d9-4c03-bfbd-165d5c16b1bf', 'Cty BTD (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('770b7c09-8a86-4f7a-926a-c85e853b7cc4', 'Trọng điểm 1 (ITST)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('770b7c09-8a86-4f7a-926a-c85e853b7cc4', 'Đơn giá Vingroup', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('770b7c09-8a86-4f7a-926a-c85e853b7cc4', 'Cty Minh Sơn (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('770b7c09-8a86-4f7a-926a-c85e853b7cc4', 'Cty BTD (Bắc Ninh)', 60000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('19f5ffe1-d3c1-4efe-9ae1-39e4a03e2b3e', 'Viện VLXD', 600000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('19f5ffe1-d3c1-4efe-9ae1-39e4a03e2b3e', 'Viện IBST (LAS 03)', 900000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('19f5ffe1-d3c1-4efe-9ae1-39e4a03e2b3e', 'Trọng điểm 1 (ITST)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('19f5ffe1-d3c1-4efe-9ae1-39e4a03e2b3e', 'Đơn giá Vingroup', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('19f5ffe1-d3c1-4efe-9ae1-39e4a03e2b3e', 'Cty Minh Sơn (Bắc Ninh)', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('19f5ffe1-d3c1-4efe-9ae1-39e4a03e2b3e', 'Cty BTD (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e64d88f4-5908-4d5e-b270-0a6e8c693864', 'Viện VLXD', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e64d88f4-5908-4d5e-b270-0a6e8c693864', 'Viện IBST (LAS 03)', 400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e64d88f4-5908-4d5e-b270-0a6e8c693864', 'Trọng điểm 1 (ITST)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e64d88f4-5908-4d5e-b270-0a6e8c693864', 'Đơn giá Vingroup', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e64d88f4-5908-4d5e-b270-0a6e8c693864', 'Cty Minh Sơn (Bắc Ninh)', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e64d88f4-5908-4d5e-b270-0a6e8c693864', 'Cty BTD (Bắc Ninh)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('0dff3d34-04c4-4fc5-93cf-144162a80c41', 'Trọng điểm 1 (ITST)', 675000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('0dff3d34-04c4-4fc5-93cf-144162a80c41', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('0dff3d34-04c4-4fc5-93cf-144162a80c41', 'Cty Minh Sơn (Bắc Ninh)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('f5e28cac-f8c2-43fa-be30-503c529891aa', 'Trọng điểm 1 (ITST)', 875000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('f5e28cac-f8c2-43fa-be30-503c529891aa', 'Đơn giá Vingroup', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('f5e28cac-f8c2-43fa-be30-503c529891aa', 'Cty Minh Sơn (Bắc Ninh)', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('62895117-57b7-4fe8-bc95-1eb5d9f0cbe1', 'Viện VLXD', 2000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('62895117-57b7-4fe8-bc95-1eb5d9f0cbe1', 'Viện IBST (LAS 03)', 1100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('62895117-57b7-4fe8-bc95-1eb5d9f0cbe1', 'Đơn giá Vingroup', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('62895117-57b7-4fe8-bc95-1eb5d9f0cbe1', 'Cty Minh Sơn (Bắc Ninh)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('62895117-57b7-4fe8-bc95-1eb5d9f0cbe1', 'Cty BTD (Bắc Ninh)', 400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8bc8cafb-a9d6-4dc6-b183-f169176d404e', 'Đơn giá Vingroup', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8bc8cafb-a9d6-4dc6-b183-f169176d404e', 'Cty Minh Sơn (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('961b1082-60b0-4289-bef7-0d78e8559106', 'Viện IBST (LAS 03)', 2000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('961b1082-60b0-4289-bef7-0d78e8559106', 'Trọng điểm 1 (ITST)', 2500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('961b1082-60b0-4289-bef7-0d78e8559106', 'Đơn giá Vingroup', 900000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('961b1082-60b0-4289-bef7-0d78e8559106', 'Cty Minh Sơn (Bắc Ninh)', 1000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('961b1082-60b0-4289-bef7-0d78e8559106', 'Cty BTD (Bắc Ninh)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3322eeb7-e649-4ac1-ae47-e1e2d9f96f43', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c49c3e5d-cb0b-4e99-bb4b-422158772a77', 'Cty Minh Sơn (Bắc Ninh)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', 'Viện VLXD', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', 'Viện IBST (LAS 03)', 1500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', 'Cty Minh Sơn (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', 'Cty BTD (Bắc Ninh)', 50000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4c64ba65-54ab-46f9-acb8-89a749e057db', 'Viện VLXD', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4c64ba65-54ab-46f9-acb8-89a749e057db', 'Viện IBST (LAS 03)', 440000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4c64ba65-54ab-46f9-acb8-89a749e057db', 'Đơn giá Vingroup', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4c64ba65-54ab-46f9-acb8-89a749e057db', 'Cty Minh Sơn (Bắc Ninh)', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4c64ba65-54ab-46f9-acb8-89a749e057db', 'Cty BTD (Bắc Ninh)', 180000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9131e9f0-65ef-4cb0-b209-fccbdd0397b9', 'Viện VLXD', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9131e9f0-65ef-4cb0-b209-fccbdd0397b9', 'Viện IBST (LAS 03)', 370000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9131e9f0-65ef-4cb0-b209-fccbdd0397b9', 'Đơn giá Vingroup', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9131e9f0-65ef-4cb0-b209-fccbdd0397b9', 'Cty Minh Sơn (Bắc Ninh)', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9131e9f0-65ef-4cb0-b209-fccbdd0397b9', 'Cty BTD (Bắc Ninh)', 90000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('517d7092-c3e8-4aeb-aa4a-b6f466559228', 'Viện VLXD', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('517d7092-c3e8-4aeb-aa4a-b6f466559228', 'Viện IBST (LAS 03)', 255000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('517d7092-c3e8-4aeb-aa4a-b6f466559228', 'Đơn giá Vingroup', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('517d7092-c3e8-4aeb-aa4a-b6f466559228', 'Cty Minh Sơn (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('517d7092-c3e8-4aeb-aa4a-b6f466559228', 'Cty BTD (Bắc Ninh)', 90000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('2bc789e3-74ca-4c2a-bc8e-5af1f93bdebb', 'Viện VLXD', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('2bc789e3-74ca-4c2a-bc8e-5af1f93bdebb', 'Viện IBST (LAS 03)', 209000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('2bc789e3-74ca-4c2a-bc8e-5af1f93bdebb', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('2bc789e3-74ca-4c2a-bc8e-5af1f93bdebb', 'Cty Minh Sơn (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('dc241161-dab6-49df-a04d-f08562909ba4', 'Viện VLXD', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('dc241161-dab6-49df-a04d-f08562909ba4', 'Viện IBST (LAS 03)', 355000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('dc241161-dab6-49df-a04d-f08562909ba4', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4976bbaa-2a0e-4277-b180-ee3789b238d5', 'Viện VLXD', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9285b43b-c9a4-4330-a53b-fa47143313ee', 'Viện VLXD', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9285b43b-c9a4-4330-a53b-fa47143313ee', 'Viện IBST (LAS 03)', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9285b43b-c9a4-4330-a53b-fa47143313ee', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9285b43b-c9a4-4330-a53b-fa47143313ee', 'Cty BTD (Bắc Ninh)', 30000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('94e208c9-1c98-4b79-a72b-f501bb35b2ee', 'Viện VLXD', 600000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('94e208c9-1c98-4b79-a72b-f501bb35b2ee', 'Viện IBST (LAS 03)', 440000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('94e208c9-1c98-4b79-a72b-f501bb35b2ee', 'Đơn giá Vingroup', 275000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('94e208c9-1c98-4b79-a72b-f501bb35b2ee', 'Cty BTD (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('76237447-0449-4c99-9617-5594a0250c51', 'Viện VLXD', 1500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('76237447-0449-4c99-9617-5594a0250c51', 'Viện IBST (LAS 03)', 225000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('76237447-0449-4c99-9617-5594a0250c51', 'Đơn giá Vingroup', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('76237447-0449-4c99-9617-5594a0250c51', 'Cty BTD (Bắc Ninh)', 90000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3bd9ab60-5a75-42b5-9061-e6a9fc07a6b4', 'Viện VLXD', 1500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3bd9ab60-5a75-42b5-9061-e6a9fc07a6b4', 'Viện IBST (LAS 03)', 1300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3bd9ab60-5a75-42b5-9061-e6a9fc07a6b4', 'Đơn giá Vingroup', 350000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('13800ec3-1049-4cc1-9da9-1542bfdec603', 'Viện VLXD', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('13800ec3-1049-4cc1-9da9-1542bfdec603', 'Viện IBST (LAS 03)', 360000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('13800ec3-1049-4cc1-9da9-1542bfdec603', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('13800ec3-1049-4cc1-9da9-1542bfdec603', 'Cty BTD (Bắc Ninh)', 50000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('fdf99c5e-9ff4-4414-bf2c-3fe01343fd38', 'Viện VLXD', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('fdf99c5e-9ff4-4414-bf2c-3fe01343fd38', 'Viện IBST (LAS 03)', 450000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('fdf99c5e-9ff4-4414-bf2c-3fe01343fd38', 'Đơn giá Vingroup', 275000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('fdf99c5e-9ff4-4414-bf2c-3fe01343fd38', 'Cty BTD (Bắc Ninh)', 180000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d09b8195-4341-4255-a8c5-67882c81b991', 'Viện VLXD', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d09b8195-4341-4255-a8c5-67882c81b991', 'Viện IBST (LAS 03)', 225000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d09b8195-4341-4255-a8c5-67882c81b991', 'Đơn giá Vingroup', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d09b8195-4341-4255-a8c5-67882c81b991', 'Cty BTD (Bắc Ninh)', 90000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('f89ae42f-5690-4d17-8814-0212784df4b0', 'Viện VLXD', 1000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('f89ae42f-5690-4d17-8814-0212784df4b0', 'Viện IBST (LAS 03)', 700000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('f89ae42f-5690-4d17-8814-0212784df4b0', 'Đơn giá Vingroup', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('f89ae42f-5690-4d17-8814-0212784df4b0', 'Cty BTD (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('09977369-1088-4131-bb09-20407593685e', 'Viện VLXD', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('09977369-1088-4131-bb09-20407593685e', 'Viện IBST (LAS 03)', 460000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('09977369-1088-4131-bb09-20407593685e', 'Đơn giá Vingroup', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('09977369-1088-4131-bb09-20407593685e', 'Cty BTD (Bắc Ninh)', 95000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('fca739d2-7712-47d8-b90f-3b339a2b3844', 'Viện VLXD', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('fca739d2-7712-47d8-b90f-3b339a2b3844', 'Viện IBST (LAS 03)', 140000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('fca739d2-7712-47d8-b90f-3b339a2b3844', 'Đơn giá Vingroup', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('657527f3-54a6-4988-9418-e40c077b44f0', 'Viện VLXD', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('657527f3-54a6-4988-9418-e40c077b44f0', 'Viện IBST (LAS 03)', 155000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('17fc9cae-f663-4b10-a774-73cf816951c6', 'Viện VLXD', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('17fc9cae-f663-4b10-a774-73cf816951c6', 'Viện IBST (LAS 03)', 145000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('17fc9cae-f663-4b10-a774-73cf816951c6', 'Đơn giá Vingroup', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c664af63-9934-438b-b16d-4f60bb6e102d', 'Viện VLXD', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c664af63-9934-438b-b16d-4f60bb6e102d', 'Viện IBST (LAS 03)', 92000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c664af63-9934-438b-b16d-4f60bb6e102d', 'Đơn giá Vingroup', 60000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('cda6ff8d-d81f-4a60-9a66-d39fca83d429', 'Viện VLXD', 350000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('cda6ff8d-d81f-4a60-9a66-d39fca83d429', 'Viện IBST (LAS 03)', 190000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1a3f9157-df1c-447c-85de-30b4a3a54d97', 'Viện VLXD', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1a3f9157-df1c-447c-85de-30b4a3a54d97', 'Viện IBST (LAS 03)', 155000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1a3f9157-df1c-447c-85de-30b4a3a54d97', 'Đơn giá Vingroup', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('f4286cc6-709b-45b6-bf40-84eb36354735', 'Viện VLXD', 400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('f4286cc6-709b-45b6-bf40-84eb36354735', 'Viện IBST (LAS 03)', 235000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('802a9d64-0cb7-4bf2-8b60-4ceb18647ec4', 'Viện VLXD', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('802a9d64-0cb7-4bf2-8b60-4ceb18647ec4', 'Viện IBST (LAS 03)', 225000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('eab7cb62-0db0-4d13-bd26-3a8fcff04973', 'Viện VLXD', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('eab7cb62-0db0-4d13-bd26-3a8fcff04973', 'Viện IBST (LAS 03)', 177000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('f96c9dff-16e1-4e16-b1f4-a573d97e0a63', 'Viện VLXD', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('f96c9dff-16e1-4e16-b1f4-a573d97e0a63', 'Viện IBST (LAS 03)', 136500, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('f96c9dff-16e1-4e16-b1f4-a573d97e0a63', 'Đơn giá Vingroup', 90000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('f96c9dff-16e1-4e16-b1f4-a573d97e0a63', 'Cty Minh Sơn (Bắc Ninh)', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('f96c9dff-16e1-4e16-b1f4-a573d97e0a63', 'Cty BTD (Bắc Ninh)', 90000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('dee048ce-3897-4e23-8cfb-2e64d3d6139c', 'Viện VLXD', 210000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('dee048ce-3897-4e23-8cfb-2e64d3d6139c', 'Viện IBST (LAS 03)', 160500, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('dee048ce-3897-4e23-8cfb-2e64d3d6139c', 'Đơn giá Vingroup', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('dee048ce-3897-4e23-8cfb-2e64d3d6139c', 'Cty Minh Sơn (Bắc Ninh)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('dee048ce-3897-4e23-8cfb-2e64d3d6139c', 'Cty BTD (Bắc Ninh)', 105000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('0e6b1c8a-f58f-411c-a847-ced8bc734db8', 'Viện VLXD', 240000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('0e6b1c8a-f58f-411c-a847-ced8bc734db8', 'Viện IBST (LAS 03)', 184500, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('0e6b1c8a-f58f-411c-a847-ced8bc734db8', 'Đơn giá Vingroup', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('0e6b1c8a-f58f-411c-a847-ced8bc734db8', 'Cty Minh Sơn (Bắc Ninh)', 210000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('0e6b1c8a-f58f-411c-a847-ced8bc734db8', 'Cty BTD (Bắc Ninh)', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8535e6f3-89df-4a21-828c-ee302b21ffff', 'Viện VLXD', 260000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8535e6f3-89df-4a21-828c-ee302b21ffff', 'Viện IBST (LAS 03)', 195000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8535e6f3-89df-4a21-828c-ee302b21ffff', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8535e6f3-89df-4a21-828c-ee302b21ffff', 'Cty Minh Sơn (Bắc Ninh)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8535e6f3-89df-4a21-828c-ee302b21ffff', 'Cty BTD (Bắc Ninh)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9d067d56-c569-4440-8e74-b8e5b38fcc11', 'Viện VLXD', 310000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9d067d56-c569-4440-8e74-b8e5b38fcc11', 'Viện IBST (LAS 03)', 423000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9d067d56-c569-4440-8e74-b8e5b38fcc11', 'Đơn giá Vingroup', 180000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9d067d56-c569-4440-8e74-b8e5b38fcc11', 'Cty Minh Sơn (Bắc Ninh)', 320000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9d067d56-c569-4440-8e74-b8e5b38fcc11', 'Cty BTD (Bắc Ninh)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8dbbde14-2cad-4cdb-9a07-e095d36bda09', 'Viện VLXD', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8dbbde14-2cad-4cdb-9a07-e095d36bda09', 'Viện IBST (LAS 03)', 136500, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8dbbde14-2cad-4cdb-9a07-e095d36bda09', 'Đơn giá Vingroup', 75000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8dbbde14-2cad-4cdb-9a07-e095d36bda09', 'Cty Minh Sơn (Bắc Ninh)', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8dbbde14-2cad-4cdb-9a07-e095d36bda09', 'Cty BTD (Bắc Ninh)', 90000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('bb2ed50c-c953-470e-9c91-c8baaa9a0303', 'Viện VLXD', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('bb2ed50c-c953-470e-9c91-c8baaa9a0303', 'Viện IBST (LAS 03)', 160500, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('bb2ed50c-c953-470e-9c91-c8baaa9a0303', 'Đơn giá Vingroup', 105000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('bb2ed50c-c953-470e-9c91-c8baaa9a0303', 'Cty Minh Sơn (Bắc Ninh)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('bb2ed50c-c953-470e-9c91-c8baaa9a0303', 'Cty BTD (Bắc Ninh)', 105000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('276b4484-5b86-4d07-ba5e-5d07a4ab63f4', 'Viện VLXD', 210000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('276b4484-5b86-4d07-ba5e-5d07a4ab63f4', 'Viện IBST (LAS 03)', 184500, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('276b4484-5b86-4d07-ba5e-5d07a4ab63f4', 'Đơn giá Vingroup', 105000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('276b4484-5b86-4d07-ba5e-5d07a4ab63f4', 'Cty Minh Sơn (Bắc Ninh)', 210000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('276b4484-5b86-4d07-ba5e-5d07a4ab63f4', 'Cty BTD (Bắc Ninh)', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9482c81c-12a1-488d-b8b7-600d6186c3d2', 'Viện VLXD', 220000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9482c81c-12a1-488d-b8b7-600d6186c3d2', 'Viện IBST (LAS 03)', 195000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9482c81c-12a1-488d-b8b7-600d6186c3d2', 'Đơn giá Vingroup', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9482c81c-12a1-488d-b8b7-600d6186c3d2', 'Cty Minh Sơn (Bắc Ninh)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9482c81c-12a1-488d-b8b7-600d6186c3d2', 'Cty BTD (Bắc Ninh)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d345b93b-f7c1-437d-8c95-3f5fbfaeed9f', 'Viện VLXD', 280000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d345b93b-f7c1-437d-8c95-3f5fbfaeed9f', 'Viện IBST (LAS 03)', 423000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d345b93b-f7c1-437d-8c95-3f5fbfaeed9f', 'Đơn giá Vingroup', 135000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d345b93b-f7c1-437d-8c95-3f5fbfaeed9f', 'Cty Minh Sơn (Bắc Ninh)', 320000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('d345b93b-f7c1-437d-8c95-3f5fbfaeed9f', 'Cty BTD (Bắc Ninh)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9f91c8e0-5278-4bff-87be-86ffbfcf4818', 'Viện VLXD', 1400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9f91c8e0-5278-4bff-87be-86ffbfcf4818', 'Viện IBST (LAS 03)', 450000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9f91c8e0-5278-4bff-87be-86ffbfcf4818', 'Đơn giá Vingroup', 420000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9f91c8e0-5278-4bff-87be-86ffbfcf4818', 'Cty Minh Sơn (Bắc Ninh)', 180000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('9f91c8e0-5278-4bff-87be-86ffbfcf4818', 'Cty BTD (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('12507c0d-9ef4-4c9c-a999-edec807314d5', 'Viện VLXD', 1400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('12507c0d-9ef4-4c9c-a999-edec807314d5', 'Viện IBST (LAS 03)', 576000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('12507c0d-9ef4-4c9c-a999-edec807314d5', 'Đơn giá Vingroup', 420000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('12507c0d-9ef4-4c9c-a999-edec807314d5', 'Cty Minh Sơn (Bắc Ninh)', 180000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('12507c0d-9ef4-4c9c-a999-edec807314d5', 'Cty BTD (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('ddd98b1f-fbbb-4d2f-b26f-78a6c27f8777', 'Viện VLXD', 1400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('ddd98b1f-fbbb-4d2f-b26f-78a6c27f8777', 'Viện IBST (LAS 03)', 834000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('ddd98b1f-fbbb-4d2f-b26f-78a6c27f8777', 'Đơn giá Vingroup', 540000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('ddd98b1f-fbbb-4d2f-b26f-78a6c27f8777', 'Cty Minh Sơn (Bắc Ninh)', 180000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('ddd98b1f-fbbb-4d2f-b26f-78a6c27f8777', 'Cty BTD (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c1bb0dec-3a07-4846-8999-d73ad5384dd8', 'Viện VLXD', 800000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c1bb0dec-3a07-4846-8999-d73ad5384dd8', 'Viện IBST (LAS 03)', 225000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c1bb0dec-3a07-4846-8999-d73ad5384dd8', 'Đơn giá Vingroup', 210000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c1bb0dec-3a07-4846-8999-d73ad5384dd8', 'Cty Minh Sơn (Bắc Ninh)', 180000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c1bb0dec-3a07-4846-8999-d73ad5384dd8', 'Cty BTD (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c85e44a7-103d-4f7c-bd4f-b425abd8cc9f', 'Viện VLXD', 800000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c85e44a7-103d-4f7c-bd4f-b425abd8cc9f', 'Viện IBST (LAS 03)', 258000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c85e44a7-103d-4f7c-bd4f-b425abd8cc9f', 'Đơn giá Vingroup', 210000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c85e44a7-103d-4f7c-bd4f-b425abd8cc9f', 'Cty Minh Sơn (Bắc Ninh)', 180000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c85e44a7-103d-4f7c-bd4f-b425abd8cc9f', 'Cty BTD (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('691f864e-aceb-4e23-898f-eaa94a986ede', 'Viện VLXD', 800000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('691f864e-aceb-4e23-898f-eaa94a986ede', 'Viện IBST (LAS 03)', 297000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('691f864e-aceb-4e23-898f-eaa94a986ede', 'Đơn giá Vingroup', 240000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('691f864e-aceb-4e23-898f-eaa94a986ede', 'Cty Minh Sơn (Bắc Ninh)', 180000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('691f864e-aceb-4e23-898f-eaa94a986ede', 'Cty BTD (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('46cbd9de-86d4-4ad3-8016-ba37de761f43', 'Viện IBST (LAS 03)', 320000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('46cbd9de-86d4-4ad3-8016-ba37de761f43', 'Đơn giá Vingroup', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('46cbd9de-86d4-4ad3-8016-ba37de761f43', 'Cty Minh Sơn (Bắc Ninh)', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('46cbd9de-86d4-4ad3-8016-ba37de761f43', 'Cty BTD (Bắc Ninh)', 400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c6d4b4c9-f2ba-47e6-9b28-cbf3bf143f14', 'Viện IBST (LAS 03)', 375000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c6d4b4c9-f2ba-47e6-9b28-cbf3bf143f14', 'Đơn giá Vingroup', 350000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c6d4b4c9-f2ba-47e6-9b28-cbf3bf143f14', 'Cty Minh Sơn (Bắc Ninh)', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c6d4b4c9-f2ba-47e6-9b28-cbf3bf143f14', 'Cty BTD (Bắc Ninh)', 400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('404ed25b-f5b7-47cb-8d1a-6367675a6434', 'Viện IBST (LAS 03)', 834000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('404ed25b-f5b7-47cb-8d1a-6367675a6434', 'Đơn giá Vingroup', 350000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('404ed25b-f5b7-47cb-8d1a-6367675a6434', 'Cty Minh Sơn (Bắc Ninh)', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('404ed25b-f5b7-47cb-8d1a-6367675a6434', 'Cty BTD (Bắc Ninh)', 400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('03bf6b0b-bd65-4e5c-81ed-e2385e6ff305', 'Viện VLXD', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('03bf6b0b-bd65-4e5c-81ed-e2385e6ff305', 'Cty BTD (Bắc Ninh)', 400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4ae2fc4d-443c-4d27-8624-796b8c7a8135', 'Trọng điểm 1 (ITST)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4ae2fc4d-443c-4d27-8624-796b8c7a8135', 'Đơn giá Vingroup', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4ae2fc4d-443c-4d27-8624-796b8c7a8135', 'Cty BTD (Bắc Ninh)', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('fa4a7815-17e3-4815-b314-1caa2348a127', 'Trọng điểm 1 (ITST)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('fa4a7815-17e3-4815-b314-1caa2348a127', 'Đơn giá Vingroup', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('fa4a7815-17e3-4815-b314-1caa2348a127', 'Cty BTD (Bắc Ninh)', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8397cea6-1695-481c-941b-38dd81bcd53f', 'Trọng điểm 1 (ITST)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8397cea6-1695-481c-941b-38dd81bcd53f', 'Đơn giá Vingroup', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8397cea6-1695-481c-941b-38dd81bcd53f', 'Cty BTD (Bắc Ninh)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('29a99885-a54d-4ea2-8fe1-321c0ec651c9', 'Trọng điểm 1 (ITST)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('29a99885-a54d-4ea2-8fe1-321c0ec651c9', 'Đơn giá Vingroup', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('29a99885-a54d-4ea2-8fe1-321c0ec651c9', 'Cty BTD (Bắc Ninh)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('2a4bce46-9efc-4fec-a65c-07bdbef4f881', 'Trọng điểm 1 (ITST)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('2a4bce46-9efc-4fec-a65c-07bdbef4f881', 'Cty BTD (Bắc Ninh)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('40cc6150-0539-4a33-819f-177d9552bf55', 'Trọng điểm 1 (ITST)', 800000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('40cc6150-0539-4a33-819f-177d9552bf55', 'Đơn giá Vingroup', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('40cc6150-0539-4a33-819f-177d9552bf55', 'Cty BTD (Bắc Ninh)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4af853eb-997b-4447-9a8c-358a5f982062', 'Trọng điểm 1 (ITST)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4af853eb-997b-4447-9a8c-358a5f982062', 'Đơn giá Vingroup', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4af853eb-997b-4447-9a8c-358a5f982062', 'Cty BTD (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('982936d3-d0c6-48f8-b286-de817e9d1f07', 'Trọng điểm 1 (ITST)', 400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('982936d3-d0c6-48f8-b286-de817e9d1f07', 'Đơn giá Vingroup', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('5b5dc691-103c-4d50-955a-4cb3e57ee1e6', 'Trọng điểm 1 (ITST)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('5b5dc691-103c-4d50-955a-4cb3e57ee1e6', 'Đơn giá Vingroup', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('57b3afad-fe41-4a13-816b-161c7675828a', 'Trọng điểm 1 (ITST)', 400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('57b3afad-fe41-4a13-816b-161c7675828a', 'Đơn giá Vingroup', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('f18f4380-17f9-4333-b089-15e60a4c77f9', 'Đơn giá Vingroup', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('28f7890b-c92f-46eb-aa35-9c17a8a412a7', 'Trọng điểm 1 (ITST)', 800000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3e750b50-71a6-4df9-88a0-0d36fa85b80a', 'Trọng điểm 1 (ITST)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3e750b50-71a6-4df9-88a0-0d36fa85b80a', 'Đơn giá Vingroup', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3e750b50-71a6-4df9-88a0-0d36fa85b80a', 'Cty BTD (Bắc Ninh)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('5d9610dd-eaee-44b8-a51f-aeac56826aea', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('36c9b22c-d533-4bf6-81a7-50d9ae858a94', 'Trọng điểm 1 (ITST)', 1500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('36c9b22c-d533-4bf6-81a7-50d9ae858a94', 'Đơn giá Vingroup', 400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('36c9b22c-d533-4bf6-81a7-50d9ae858a94', 'Cty BTD (Bắc Ninh)', 800000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('271f7960-73b1-4b54-a50e-5ca31044f83f', 'Trọng điểm 1 (ITST)', 450000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('271f7960-73b1-4b54-a50e-5ca31044f83f', 'Đơn giá Vingroup', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('271f7960-73b1-4b54-a50e-5ca31044f83f', 'Cty BTD (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('66d2d386-1305-4839-9da7-ebe27ef8977b', 'Đơn giá Vingroup', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('66d2d386-1305-4839-9da7-ebe27ef8977b', 'Cty BTD (Bắc Ninh)', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4b20355a-a9f0-447b-ac4d-5c194650c6f9', 'Trọng điểm 1 (ITST)', 400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4b20355a-a9f0-447b-ac4d-5c194650c6f9', 'Đơn giá Vingroup', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4b20355a-a9f0-447b-ac4d-5c194650c6f9', 'Cty BTD (Bắc Ninh)', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('82db1888-246b-43a9-af1c-42c898dce6a7', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('82db1888-246b-43a9-af1c-42c898dce6a7', 'Cty BTD (Bắc Ninh)', 50000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3b92b499-7024-4f44-ad9c-dbc261fcf2cc', 'Trọng điểm 1 (ITST)', 50000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3b92b499-7024-4f44-ad9c-dbc261fcf2cc', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('3b92b499-7024-4f44-ad9c-dbc261fcf2cc', 'Cty BTD (Bắc Ninh)', 50000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4bc63ff1-fe10-4b6f-a1ec-331a1702a79e', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('011a7746-8c37-4a26-949f-a6e0b0418ef6', 'Đơn giá Vingroup', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('877d9c87-d419-4c97-8d22-3a68ad5689e0', 'Viện VLXD', 350000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('877d9c87-d419-4c97-8d22-3a68ad5689e0', 'Viện IBST (LAS 03)', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('877d9c87-d419-4c97-8d22-3a68ad5689e0', 'Trọng điểm 1 (ITST)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('877d9c87-d419-4c97-8d22-3a68ad5689e0', 'Đơn giá Vingroup', 90000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('877d9c87-d419-4c97-8d22-3a68ad5689e0', 'Cty Minh Sơn (Bắc Ninh)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('877d9c87-d419-4c97-8d22-3a68ad5689e0', 'Cty BTD (Bắc Ninh)', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1e37d1bd-1333-4f82-88af-dfb8634b152a', 'Viện VLXD', 350000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1e37d1bd-1333-4f82-88af-dfb8634b152a', 'Viện IBST (LAS 03)', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1e37d1bd-1333-4f82-88af-dfb8634b152a', 'Trọng điểm 1 (ITST)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1e37d1bd-1333-4f82-88af-dfb8634b152a', 'Đơn giá Vingroup', 90000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1e37d1bd-1333-4f82-88af-dfb8634b152a', 'Cty Minh Sơn (Bắc Ninh)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1e37d1bd-1333-4f82-88af-dfb8634b152a', 'Cty BTD (Bắc Ninh)', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4d4b22f1-0693-4c20-8f11-a9090372f227', 'Viện VLXD', 400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4d4b22f1-0693-4c20-8f11-a9090372f227', 'Viện IBST (LAS 03)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4d4b22f1-0693-4c20-8f11-a9090372f227', 'Trọng điểm 1 (ITST)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4d4b22f1-0693-4c20-8f11-a9090372f227', 'Đơn giá Vingroup', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4d4b22f1-0693-4c20-8f11-a9090372f227', 'Cty Minh Sơn (Bắc Ninh)', 180000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('4d4b22f1-0693-4c20-8f11-a9090372f227', 'Cty BTD (Bắc Ninh)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1895211e-e438-4b21-9bf2-a41d4f5baca1', 'Viện VLXD', 400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1895211e-e438-4b21-9bf2-a41d4f5baca1', 'Viện IBST (LAS 03)', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1895211e-e438-4b21-9bf2-a41d4f5baca1', 'Trọng điểm 1 (ITST)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1895211e-e438-4b21-9bf2-a41d4f5baca1', 'Đơn giá Vingroup', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1895211e-e438-4b21-9bf2-a41d4f5baca1', 'Cty Minh Sơn (Bắc Ninh)', 180000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('1895211e-e438-4b21-9bf2-a41d4f5baca1', 'Cty BTD (Bắc Ninh)', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('7fdfe8b4-f985-4354-b816-5cdd6d4453ee', 'Đơn giá Vingroup', 120000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('7fdfe8b4-f985-4354-b816-5cdd6d4453ee', 'Cty BTD (Bắc Ninh)', 50000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('2f54ad0a-2923-4df1-8416-0c5dd42e7d68', 'Đơn giá Vingroup', 400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('2f54ad0a-2923-4df1-8416-0c5dd42e7d68', 'Cty BTD (Bắc Ninh)', 1300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c84d54cc-6e40-468c-b70a-2bec4186efa7', 'Đơn giá Vingroup', 400000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e23a28c6-c9ea-409d-a42d-7509a9f53a5c', 'Trọng điểm 1 (ITST)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e23a28c6-c9ea-409d-a42d-7509a9f53a5c', 'Đơn giá Vingroup', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e23a28c6-c9ea-409d-a42d-7509a9f53a5c', 'Cty BTD (Bắc Ninh)', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('45aaccf1-fcfd-4b6a-9396-aa23b661f5ae', 'Trọng điểm 1 (ITST)', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('45aaccf1-fcfd-4b6a-9396-aa23b661f5ae', 'Đơn giá Vingroup', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('45aaccf1-fcfd-4b6a-9396-aa23b661f5ae', 'Cty BTD (Bắc Ninh)', 60000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('28498bab-929f-4f91-a62b-685a1f0fdd25', 'Viện VLXD', 1200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('28498bab-929f-4f91-a62b-685a1f0fdd25', 'Đơn giá Vingroup', 1000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('75a1e5f8-b811-4282-b4e4-e120c9de3fbd', 'Đơn giá Vingroup', 2000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('fb696dae-f8c9-4cdb-8f50-2d2fbd5e86d1', 'Trọng điểm 1 (ITST)', 3000000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('fb696dae-f8c9-4cdb-8f50-2d2fbd5e86d1', 'Đơn giá Vingroup', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('199baefb-0e31-4e7c-9918-0990523292c3', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('199baefb-0e31-4e7c-9918-0990523292c3', 'Cty Minh Sơn (Bắc Ninh)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('199baefb-0e31-4e7c-9918-0990523292c3', 'Cty BTD (Bắc Ninh)', 1500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('0997b638-1b00-480e-95ae-8bcf916521a2', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('0997b638-1b00-480e-95ae-8bcf916521a2', 'Cty Minh Sơn (Bắc Ninh)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('0997b638-1b00-480e-95ae-8bcf916521a2', 'Cty BTD (Bắc Ninh)', 1500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('68feeabc-da46-460a-9acf-660b5879842e', 'Đơn giá Vingroup', 150000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('68feeabc-da46-460a-9acf-660b5879842e', 'Cty Minh Sơn (Bắc Ninh)', 500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('68feeabc-da46-460a-9acf-660b5879842e', 'Cty BTD (Bắc Ninh)', 1500000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8f5b215e-f93c-42c4-aa77-5a906d90bf68', 'Viện VLXD', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8f5b215e-f93c-42c4-aa77-5a906d90bf68', 'Viện IBST (LAS 03)', 140000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('8f5b215e-f93c-42c4-aa77-5a906d90bf68', 'Đơn giá Vingroup', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('73e4a57c-e39a-40f4-b671-6f69cc3e5892', 'Viện VLXD', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('73e4a57c-e39a-40f4-b671-6f69cc3e5892', 'Viện IBST (LAS 03)', 155000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('ea440e80-1ba8-411d-bc38-01103542e198', 'Viện VLXD', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('ea440e80-1ba8-411d-bc38-01103542e198', 'Viện IBST (LAS 03)', 145000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('ea440e80-1ba8-411d-bc38-01103542e198', 'Đơn giá Vingroup', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c1800cc6-bd6a-49d5-8bf9-f2bf7ff0bed0', 'Viện VLXD', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c1800cc6-bd6a-49d5-8bf9-f2bf7ff0bed0', 'Viện IBST (LAS 03)', 92000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('c1800cc6-bd6a-49d5-8bf9-f2bf7ff0bed0', 'Đơn giá Vingroup', 60000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('950de8b9-5250-4dca-bce6-b830080e950c', 'Viện VLXD', 350000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('950de8b9-5250-4dca-bce6-b830080e950c', 'Viện IBST (LAS 03)', 190000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('12c24468-b180-421f-b5d3-e8eef106c8a8', 'Viện VLXD', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('12c24468-b180-421f-b5d3-e8eef106c8a8', 'Viện IBST (LAS 03)', 155000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('12c24468-b180-421f-b5d3-e8eef106c8a8', 'Đơn giá Vingroup', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('161431cb-8a5a-406a-8a8d-4012d3f54794', 'Viện VLXD', 250000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('161431cb-8a5a-406a-8a8d-4012d3f54794', 'Viện IBST (LAS 03)', 140000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('161431cb-8a5a-406a-8a8d-4012d3f54794', 'Đơn giá Vingroup', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('b871b4f7-a0bc-406c-9bcd-21b29ce8cb09', 'Viện VLXD', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('b871b4f7-a0bc-406c-9bcd-21b29ce8cb09', 'Viện IBST (LAS 03)', 155000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('64aac82b-0b4f-42a0-831f-dc09c8f36bfb', 'Viện VLXD', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('64aac82b-0b4f-42a0-831f-dc09c8f36bfb', 'Viện IBST (LAS 03)', 145000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('64aac82b-0b4f-42a0-831f-dc09c8f36bfb', 'Đơn giá Vingroup', 100000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e2d5a660-3c79-4a32-8824-08d8ba789fb6', 'Viện VLXD', 200000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e2d5a660-3c79-4a32-8824-08d8ba789fb6', 'Viện IBST (LAS 03)', 92000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('e2d5a660-3c79-4a32-8824-08d8ba789fb6', 'Đơn giá Vingroup', 60000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('35674fc0-84b8-4920-b388-39466f979627', 'Viện VLXD', 350000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('35674fc0-84b8-4920-b388-39466f979627', 'Viện IBST (LAS 03)', 190000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('67af6dba-4cbb-40f5-b15b-05a6e287c855', 'Viện VLXD', 300000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('67af6dba-4cbb-40f5-b15b-05a6e287c855', 'Viện IBST (LAS 03)', 155000, 'Bảng đơn giá ASIA (Excel)');
INSERT INTO public.market_price VALUES ('67af6dba-4cbb-40f5-b15b-05a6e287c855', 'Đơn giá Vingroup', 100000, 'Bảng đơn giá ASIA (Excel)');


--
-- Data for Name: material_group; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.material_group VALUES ('d3abfa4a-614c-4320-a3e7-ebf3e9dff399', 1, 'Xi măng', true);
INSERT INTO public.material_group VALUES ('84fa72e7-b21e-471b-9c05-db6ca7d76450', 2, 'Cốt liệu mịn', true);
INSERT INTO public.material_group VALUES ('864cc77d-f0cd-4824-b9be-4a7ff2e9e29f', 3, 'Cốt liệu lớn', true);
INSERT INTO public.material_group VALUES ('28042b9e-5c5d-4939-8e17-29c167f9efa4', 4, 'Hỗn hợp bê tông và bê tông nặng', true);
INSERT INTO public.material_group VALUES ('c038f0d1-77d3-4bb4-8699-005e70078299', 5, 'Vữa xây dựng', true);
INSERT INTO public.material_group VALUES ('dbaef7cf-6c51-43bd-892e-a720e548afd6', 7, 'Gạch xây', true);
INSERT INTO public.material_group VALUES ('6c8f0784-fd86-4fb5-9adb-be6ab69137d3', 8, 'Gạch bê tông tự chèn', true);
INSERT INTO public.material_group VALUES ('caa987d5-534b-465d-a00f-f9e4af6d8654', 9, 'Gạch bê tông', true);
INSERT INTO public.material_group VALUES ('8cb24ad4-132d-4e16-8722-cae79a2db396', 10, 'Bentonite', true);
INSERT INTO public.material_group VALUES ('2e98afac-2992-4336-973b-86dcff1e5b39', 11, 'Thép xây dựng', true);
INSERT INTO public.material_group VALUES ('01481241-3619-4403-a6a0-ee031619c00b', 12, 'Nhựa bitum', true);
INSERT INTO public.material_group VALUES ('261bd2eb-67d8-41ab-8899-e680fa3a8180', 13, 'Bột khoáng cho bê tông nhựa', true);
INSERT INTO public.material_group VALUES ('66ac0435-126d-4569-83fc-1888f69aa2cf', 14, 'Bê tông nhựa', true);
INSERT INTO public.material_group VALUES ('3c8c9206-afe1-44e7-890e-16e4d411f2d6', 15, 'Thử nghiệm tại hiện trường', true);
INSERT INTO public.material_group VALUES ('1f72f358-067b-4aac-b55d-5cfef8423441', 16, 'Sơn', true);
INSERT INTO public.material_group VALUES ('6ba996cf-6e87-4796-a19c-18b966736709', 17, 'Bột bả', true);
INSERT INTO public.material_group VALUES ('25f970f1-e022-4573-a4eb-244436968731', 6, 'Đất xây dựng, CPĐD', true);
INSERT INTO public.material_group VALUES ('4aa8cf72-fd6d-4799-83d5-7d9e87495bc2', 18, 'Vữa, keo dán gạch', true);
INSERT INTO public.material_group VALUES ('0c5b03c3-f13d-4bd2-886c-a305ecca742e', 19, 'Ống nhựa', true);


--
-- Data for Name: nonconformity; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.nonconformity VALUES ('d518d097-be8e-413a-af4a-2a48fcc8f518', 1, 'Cân quá hạn hiệu chuẩn vẫn để trong khu thử (ví dụ)', 'Dữ liệu trình diễn.', 'bao_cao', '{}', 'mo', NULL, NULL, 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '2026-12-02 05:51:44.524', NULL, NULL);
INSERT INTO public.nonconformity VALUES ('8763af6b-efa4-4915-b7a8-c9efbbc9b0d2', 2, 'Khách hỏi lại số viên trên phiếu (ví dụ)', 'Dữ liệu trình diễn.', 'khieu_nai', '{}', 'da_xu_ly', 'ban_thay_the', 'Đã phát hành bản thay thế -R1', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:44.524', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', '2026-12-02 05:51:44.523');


--
-- Data for Name: note_mention; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: payment; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.payment VALUES ('b0b4fd0d-7f7f-49c8-a7ad-ace1f4178abd', '918f685c-5aba-456e-8299-6b72732fd8bd', 150000, '2026-11-27', 'chuyen_khoan', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-27 09:15:44.857');
INSERT INTO public.payment VALUES ('04d4605f-d4a2-4e48-892d-3ea075e80ae8', 'f4391a1d-f0cc-41e7-9371-e494580cb4de', 7650000, '2026-12-02', 'chuyen_khoan', 'Thu gộp 3 phiếu', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-12-02 03:41:03.179');
INSERT INTO public.payment VALUES ('aa2b687f-f5fd-4bfb-a32f-100c99074c50', '53e4c778-9518-44e7-b6b5-c0d29eb82dca', 300000, '2026-12-02', 'chuyen_khoan', 'Thu gộp 3 phiếu', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-12-02 03:41:03.185');
INSERT INTO public.payment VALUES ('7764fdcd-1c39-4a79-b4a0-a209e33702ba', '1f5514ea-d313-4558-9e68-84736712eab5', 50000, '2026-12-02', 'chuyen_khoan', 'Thu gộp 3 phiếu', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-12-02 03:41:03.187');
INSERT INTO public.payment VALUES ('9e129846-6bb2-44a7-a11b-8329999c03f3', '7155d015-59af-4bc8-b298-8f14efab257c', 500000, '2026-12-02', 'chuyen_khoan', 'Dữ liệu trình diễn', 'gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', '2026-12-02 05:51:39.739');
INSERT INTO public.payment VALUES ('ff20df65-8a22-4cb1-9410-722033e7d4e2', 'e572a0cb-28d9-4fd3-9be7-a006fdd6482a', 460000, '2026-12-02', 'chuyen_khoan', 'Dữ liệu trình diễn', 'gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', '2026-12-02 05:51:42.355');


--
-- Data for Name: report; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.report VALUES ('0e430d13-d879-4348-9c1c-64f5b55a4f5d', 'KQ26-000002', '94a68c0f-66bd-44e2-b007-cb924390308b', 0, NULL, NULL, 'hieu_luc', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'GIÁM ĐỐC', '2026-11-27 09:15:00.601', '{"no": "KQ26-000002", "kind": "du", "rows": [{"stt": 1, "name": "Xác định kích thước và khuyết tật ngoại quan", "pass": null, "unit": "-", "result": "Đạt", "outsourced": false, "notDeclared": false, "requirement": "–"}], "sample": {"code": "M26-000005", "attrs": "Mác gạch công bố: 7,5 MPa", "origin": null, "sealNo": null, "nameRaw": "S36 – Gạch một người làm trọn", "condition": null, "receivedOn": "2026-11-27", "samplingPlace": null}, "clauses": ["Các kết quả thử nghiệm ghi trong phiếu này chỉ có giá trị đối với mẫu thử.", "Không được trích sao một phần phiếu kết quả này nếu không có sự đồng ý bằng văn bản của phòng thí nghiệm.", "Tên mẫu, tên khách hàng và nguồn gốc mẫu được ghi theo yêu cầu của khách hàng.", "Không nhận khiếu nại về kết quả thử nghiệm khi đã hết thời hạn lưu mẫu theo quy định."], "company": {"lab": "PHÒNG THÍ NGHIỆM VẬT LIỆU XÂY DỰNG", "name": "CÔNG TY CỔ PHẦN XÂY DỰNG VÀ KIỂM ĐỊNH CHẤT LƯỢNG CÔNG TRÌNH ASIA", "email": "", "phone": "", "address": "(Cập nhật địa chỉ trong Quản trị › Thông tin công ty)", "logoFile": null}, "details": [], "request": {"no": "00003.26/VLXD.ASIA-CNMT", "certNo": null, "purpose": null, "printNote": null, "sampledBy": null, "contractNo": null, "customerRef": null, "customerName": "Công ty CP Chứng nhận Chất lượng Miền Trung (ví dụ)", "retainSample": true, "deliveryRecord": null, "customerAddress": ""}, "signers": {"single": true, "testers": ["Demo Toàn quyền"], "approver": "Demo Toàn quyền", "reviewer": "Demo Toàn quyền", "approverTitle": "GIÁM ĐỐC", "signatureFiles": null}, "issuedOn": "2026-11-27", "replaces": null, "revision": 0, "testedTo": "2026-11-27", "equipment": [], "standards": ["TCVN 6355-1; T32 (C67)"], "verifyUrl": "http://localhost:3000/xac-thuc/FYIIr6syt5IvHaRWtFfRrneE", "conclusion": null, "deviations": [], "testedFrom": "2026-11-27", "environment": "", "partialNote": null, "decisionRule": null, "notPerformed": [], "supplementOf": null}', 'phieu-ket-qua/KQ26-000002/1795770900582-92b12ef30e57.pdf', '92b12ef30e57b56f053e508db0562b2fcd3e00d5f44d9c96ea0f5dede8b34e22', 'FYIIr6syt5IvHaRWtFfRrneE', '2026-11-27 09:15:50.116', 'email', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'du', '0e430d13-d879-4348-9c1c-64f5b55a4f5d', 0, '["bb163931-3f4a-44e4-a219-f8a5ee4151bc"]', NULL, true, '{"at": "2026-11-27T09:15:00.270Z", "ticks": ["doi_chieu", "canh_bao", "thong_tin"]}', 'cho', true, '["Việc nhập trực tiếp (không biểu mẫu tính)"]', '2026-12-02', NULL, NULL, NULL, NULL);
INSERT INTO public.report VALUES ('3f1e6445-8c71-48f7-a7bb-aa77131cb858', 'KQ26-000001', '19be4fb6-fd24-403f-9225-55a8b96cf40b', 0, NULL, NULL, 'hieu_luc', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'GIÁM ĐỐC', '2026-11-27 09:12:51.501', '{"no": "KQ26-000001", "kind": "tung_phan", "rows": [{"stt": 1, "name": "Xác định kích thước và khuyết tật ngoại quan", "pass": null, "unit": "-", "result": "Không nứt vỡ, đạt", "outsourced": false, "notDeclared": false, "requirement": "–"}], "sample": {"code": "M26-000004", "attrs": "Mác gạch công bố: 7,5 MPa", "origin": null, "sealNo": null, "nameRaw": "S11 – Gạch thử phát hành từng phần", "condition": null, "receivedOn": "2026-11-27", "samplingPlace": null}, "clauses": ["Các kết quả thử nghiệm ghi trong phiếu này chỉ có giá trị đối với mẫu thử.", "Không được trích sao một phần phiếu kết quả này nếu không có sự đồng ý bằng văn bản của phòng thí nghiệm.", "Tên mẫu, tên khách hàng và nguồn gốc mẫu được ghi theo yêu cầu của khách hàng.", "Không nhận khiếu nại về kết quả thử nghiệm khi đã hết thời hạn lưu mẫu theo quy định."], "company": {"lab": "PHÒNG THÍ NGHIỆM VẬT LIỆU XÂY DỰNG", "name": "CÔNG TY CỔ PHẦN XÂY DỰNG VÀ KIỂM ĐỊNH CHẤT LƯỢNG CÔNG TRÌNH ASIA", "email": "", "phone": "", "address": "(Cập nhật địa chỉ trong Quản trị › Thông tin công ty)", "logoFile": null}, "details": [], "request": {"no": "00002.26/VLXD.ASIA-CNMT", "certNo": null, "purpose": null, "printNote": null, "sampledBy": null, "contractNo": null, "customerRef": null, "customerName": "Công ty CP Chứng nhận Chất lượng Miền Trung (ví dụ)", "retainSample": true, "deliveryRecord": null, "customerAddress": ""}, "signers": {"single": false, "testers": ["Demo Thử nghiệm viên"], "approver": "Demo Toàn quyền", "reviewer": "Demo Toàn quyền", "approverTitle": "GIÁM ĐỐC", "signatureFiles": null}, "issuedOn": "2026-11-27", "replaces": null, "revision": 0, "testedTo": "2026-11-27", "equipment": [], "standards": ["TCVN 6355-1; T32 (C67)"], "verifyUrl": "http://localhost:3000/xac-thuc/n0x77S4D8AADBl5zis4gpfYP", "conclusion": null, "deviations": [], "testedFrom": "2026-11-27", "environment": "", "partialNote": "Phiếu kết quả từng phần. Các chỉ tiêu Xác định khối lượng thể tích sẽ được báo tại phiếu bổ sung. Lý do: Khach can gap ket qua kich thuoc.", "decisionRule": null, "notPerformed": [], "supplementOf": null}', 'phieu-ket-qua/KQ26-000001/1795770771497-22108afe73d9.pdf', '22108afe73d98cf0969c00ee0c34f877f413a443f84694ccc25eebaf36f7afe1', 'n0x77S4D8AADBl5zis4gpfYP', '2026-12-02 03:42:42.266', 'email', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'tung_phan', '3f1e6445-8c71-48f7-a7bb-aa77131cb858', 0, '["6536f57f-1df2-4728-9332-c1ffd781e1f5"]', 'Khach can gap ket qua kich thuoc', false, NULL, NULL, false, '[]', NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.report VALUES ('ac87a38f-cb12-4bbf-a2c5-df74e05b4a34', 'KQ26-000001-B1', '19be4fb6-fd24-403f-9225-55a8b96cf40b', 0, NULL, NULL, 'hieu_luc', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'GIÁM ĐỐC', '2026-11-27 09:13:55.43', '{"no": "KQ26-000001-B1", "kind": "bo_sung", "rows": [{"stt": 1, "name": "Xác định khối lượng thể tích", "pass": null, "unit": "g/cm3", "result": "1,65", "outsourced": false, "notDeclared": false, "requirement": "–"}], "sample": {"code": "M26-000004", "attrs": "Mác gạch công bố: 7,5 MPa", "origin": null, "sealNo": null, "nameRaw": "S11 – Gạch thử phát hành từng phần", "condition": null, "receivedOn": "2026-11-27", "samplingPlace": null}, "clauses": ["Các kết quả thử nghiệm ghi trong phiếu này chỉ có giá trị đối với mẫu thử.", "Không được trích sao một phần phiếu kết quả này nếu không có sự đồng ý bằng văn bản của phòng thí nghiệm.", "Tên mẫu, tên khách hàng và nguồn gốc mẫu được ghi theo yêu cầu của khách hàng.", "Không nhận khiếu nại về kết quả thử nghiệm khi đã hết thời hạn lưu mẫu theo quy định."], "company": {"lab": "PHÒNG THÍ NGHIỆM VẬT LIỆU XÂY DỰNG", "name": "CÔNG TY CỔ PHẦN XÂY DỰNG VÀ KIỂM ĐỊNH CHẤT LƯỢNG CÔNG TRÌNH ASIA", "email": "", "phone": "", "address": "(Cập nhật địa chỉ trong Quản trị › Thông tin công ty)", "logoFile": null}, "details": [], "request": {"no": "00002.26/VLXD.ASIA-CNMT", "certNo": null, "purpose": null, "printNote": null, "sampledBy": null, "contractNo": null, "customerRef": null, "customerName": "Công ty CP Chứng nhận Chất lượng Miền Trung (ví dụ)", "retainSample": true, "deliveryRecord": null, "customerAddress": ""}, "signers": {"single": false, "testers": ["Demo Thử nghiệm viên"], "approver": "Demo Toàn quyền", "reviewer": "Demo Toàn quyền", "approverTitle": "GIÁM ĐỐC", "signatureFiles": null}, "issuedOn": "2026-11-27", "replaces": null, "revision": 0, "testedTo": "2026-11-27", "equipment": [], "standards": ["TCVN 6355-5; T32 (C67)"], "verifyUrl": "http://localhost:3000/xac-thuc/vI12FJZxnu4I3c36WFNdwJfx", "conclusion": null, "deviations": [], "testedFrom": "2026-11-27", "environment": "", "partialNote": null, "decisionRule": null, "notPerformed": [], "supplementOf": {"no": "KQ26-000001", "issuedOn": "2026-11-27"}}', 'phieu-ket-qua/KQ26-000001-B1/1795770835425-ca9b5d9ca180.pdf', 'ca9b5d9ca18053638ecefdb684f9f7dfb435248614c30b4529b3a43db2a6b891', 'vI12FJZxnu4I3c36WFNdwJfx', '2026-12-02 03:42:42.266', 'email', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'bo_sung', '3f1e6445-8c71-48f7-a7bb-aa77131cb858', 1, '["e2029f56-e4dc-4bca-8c77-2c40d19f4b54"]', NULL, false, NULL, NULL, false, '[]', NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.report VALUES ('d3615e0a-c464-4f5c-bd59-7c66553fbf1a', 'KQ26-000003', 'beee68ba-2b06-4c69-afc4-04cccd7ae1c1', 0, NULL, NULL, 'hieu_luc', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'GIÁM ĐỐC', '2026-11-28 10:29:53.08', '{"no": "KQ26-000003", "kind": "tung_phan", "rows": [{"stt": 1, "name": "Xác định kích thước và khuyết tật ngoại quan", "pass": null, "unit": "Tổ mẫu", "result": "Đạt", "outsourced": false, "notDeclared": false, "requirement": "–"}], "sample": {"code": "M26-000007", "attrs": "Mác gạch công bố: 7,5 MPa", "origin": null, "sealNo": null, "nameRaw": "Gạch đất sét nung 6 lỗ M75", "condition": null, "receivedOn": "2026-11-28", "samplingPlace": null}, "clauses": ["Các kết quả thử nghiệm ghi trong phiếu này chỉ có giá trị đối với mẫu thử.", "Không được trích sao một phần phiếu kết quả này nếu không có sự đồng ý bằng văn bản của phòng thí nghiệm.", "Tên mẫu, tên khách hàng và nguồn gốc mẫu được ghi theo yêu cầu của khách hàng.", "Không nhận khiếu nại về kết quả thử nghiệm khi đã hết thời hạn lưu mẫu theo quy định."], "company": {"lab": "PHÒNG THÍ NGHIỆM VẬT LIỆU XÂY DỰNG", "name": "CÔNG TY CỔ PHẦN XÂY DỰNG VÀ KIỂM ĐỊNH CHẤT LƯỢNG CÔNG TRÌNH ASIA", "email": "", "phone": "", "address": "(Cập nhật địa chỉ trong Quản trị › Thông tin công ty)", "logoFile": null}, "details": [], "request": {"no": "00004.26/VLXD.ASIA-CNMT", "certNo": null, "purpose": null, "printNote": "(Được đối chiếu ráp mã sau khi có kết quả thử nghiệm)", "sampledBy": null, "contractNo": null, "customerRef": null, "customerName": "Công ty CP Chứng nhận Chất lượng Miền Trung (ví dụ)", "retainSample": true, "deliveryRecord": null, "customerAddress": ""}, "signers": {"single": true, "testers": ["Demo Toàn quyền"], "approver": "Demo Toàn quyền", "reviewer": "Demo Toàn quyền", "approverTitle": "GIÁM ĐỐC", "signatureFiles": null}, "issuedOn": "2026-11-28", "replaces": null, "revision": 0, "testedTo": "2026-11-28", "equipment": ["Máy nén 2000 kN (MN01)"], "standards": ["TCVN 6355-1; T32 (C67)"], "verifyUrl": "http://localhost:3000/xac-thuc/BEFDt3LSvLfugO0NkQ7TUtjO", "conclusion": null, "deviations": [], "testedFrom": "2026-11-28", "environment": "27,4 °C; 66 %", "partialNote": "Phiếu kết quả từng phần. Các chỉ tiêu Xác định cường độ bền nén, Xác định cường độ bền uốn, Xác định độ hút nước sẽ được báo tại phiếu bổ sung. Lý do: Khách yêu cầu (cần gấp phần đã xong).", "decisionRule": null, "notPerformed": [], "supplementOf": null}', 'phieu-ket-qua/KQ26-000003/1795861793064-eb09580586c7.pdf', 'eb09580586c73359df45a5068938683f2e6a7b671a2127218bf9a5725f66e138', 'BEFDt3LSvLfugO0NkQ7TUtjO', '2026-12-02 03:42:42.266', 'email', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'tung_phan', 'd3615e0a-c464-4f5c-bd59-7c66553fbf1a', 0, '["5a427c45-0791-4f51-89fe-fa31d7e2d556"]', 'Khách yêu cầu (cần gấp phần đã xong)', true, '{"at": "2026-11-28T10:29:52.523Z", "ticks": ["doi_chieu", "canh_bao", "thong_tin"]}', 'cho', true, '["Việc nhập trực tiếp (không biểu mẫu tính)"]', '2026-12-02', NULL, NULL, NULL, NULL);
INSERT INTO public.report VALUES ('de38cb46-a776-47d3-b4a0-f436aeb66dc3', 'KQ26-000007-B1', '411eede6-9eb7-4d72-9a4c-a5582955f4a7', 0, NULL, NULL, 'hieu_luc', NULL, 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'GIÁM ĐỐC', '2026-12-02 05:51:42.224', '{"no": "KQ26-000007-B1", "kind": "bo_sung", "rows": [{"stt": 1, "name": "Xác định độ chống thấm nước Cấp B6", "pass": null, "unit": "-", "result": "Đạt B6", "outsourced": false, "notDeclared": false, "requirement": "–"}], "sample": {"code": "M26-000033", "attrs": "", "origin": null, "sealNo": null, "nameRaw": "Bê tông B25 – tổ mẫu 8 (28 ngày)", "condition": "Nguyên vẹn", "receivedOn": "2026-11-24", "samplingPlace": null}, "clauses": ["Các kết quả thử nghiệm ghi trong phiếu này chỉ có giá trị đối với mẫu thử.", "Không được trích sao một phần phiếu kết quả này nếu không có sự đồng ý bằng văn bản của phòng thí nghiệm.", "Tên mẫu, tên khách hàng và nguồn gốc mẫu được ghi theo yêu cầu của khách hàng.", "Không nhận khiếu nại về kết quả thử nghiệm khi đã hết thời hạn lưu mẫu theo quy định."], "company": {"lab": "PHÒNG THÍ NGHIỆM VẬT LIỆU XÂY DỰNG", "name": "CÔNG TY CỔ PHẦN XÂY DỰNG VÀ KIỂM ĐỊNH CHẤT LƯỢNG CÔNG TRÌNH ASIA", "email": "", "phone": "", "address": "(Cập nhật địa chỉ trong Quản trị › Thông tin công ty)", "logoFile": null}, "details": [], "request": {"no": "00025.26/VLXD.ASIA-VDBT", "certNo": null, "purpose": null, "printNote": null, "sampledBy": null, "contractNo": null, "customerRef": null, "customerName": "Công ty CP Bê tông Sông Xanh (ví dụ)", "retainSample": true, "deliveryRecord": null, "customerAddress": "Địa chỉ ví dụ, Hà Nội"}, "signers": {"single": false, "testers": ["Demo Thử nghiệm viên"], "approver": "Demo Giám đốc", "reviewer": "Demo Trưởng phòng", "approverTitle": "GIÁM ĐỐC", "signatureFiles": null}, "issuedOn": "2026-12-02", "replaces": null, "revision": 0, "testedTo": "2026-12-02", "equipment": ["Máy nén 1500 kN (ví dụ) (VD-MN01)"], "standards": ["TCVN 3116"], "verifyUrl": "http://localhost:3000/xac-thuc/BdcvcPd7lUy3ZvIVb2PULC2D", "conclusion": null, "deviations": [], "testedFrom": "2026-12-02", "environment": "25 °C; 60 %", "partialNote": null, "decisionRule": null, "notPerformed": [], "supplementOf": {"no": "KQ26-000007", "issuedOn": "2026-12-02"}}', 'phieu-ket-qua/KQ26-000007-B1/1796190702219-8ee606b0981c.pdf', '8ee606b0981c05b59885fecbb680a9af688b48ee2600d960f858d859478bedb6', 'BdcvcPd7lUy3ZvIVb2PULC2D', '2026-12-02 05:51:42.308', 'zalo', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'bo_sung', '92c2367f-9fe2-4d62-93e6-012b5ad59bf7', 1, '["1318e836-12ee-413e-ad93-50c6c6886438"]', NULL, false, NULL, NULL, false, '[]', NULL, NULL, NULL, NULL, 'Chỉ huy trưởng công trình');
INSERT INTO public.report VALUES ('56c58ecd-f6ce-485c-b2cd-1944f76a34a4', 'KQ26-000004', 'eea6381a-8ca2-40af-ac33-93255a0fd51a', 0, NULL, NULL, 'hieu_luc', NULL, 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'GIÁM ĐỐC', '2026-12-02 05:51:38.969', '{"no": "KQ26-000004", "kind": "du", "rows": [{"stt": 1, "name": "Xác định độ hút nước", "pass": true, "unit": "%", "result": "10,4", "outsourced": false, "notDeclared": false, "requirement": "≤ 16 %"}], "sample": {"code": "M26-000030", "attrs": "", "origin": null, "sealNo": null, "nameRaw": "Gạch đặc đất sét nung M100 – lô A", "condition": "Nguyên vẹn", "receivedOn": "2026-12-02", "samplingPlace": null}, "clauses": ["Các kết quả thử nghiệm ghi trong phiếu này chỉ có giá trị đối với mẫu thử.", "Không được trích sao một phần phiếu kết quả này nếu không có sự đồng ý bằng văn bản của phòng thí nghiệm.", "Tên mẫu, tên khách hàng và nguồn gốc mẫu được ghi theo yêu cầu của khách hàng.", "Không nhận khiếu nại về kết quả thử nghiệm khi đã hết thời hạn lưu mẫu theo quy định."], "company": {"lab": "PHÒNG THÍ NGHIỆM VẬT LIỆU XÂY DỰNG", "name": "CÔNG TY CỔ PHẦN XÂY DỰNG VÀ KIỂM ĐỊNH CHẤT LƯỢNG CÔNG TRÌNH ASIA", "email": "", "phone": "", "address": "(Cập nhật địa chỉ trong Quản trị › Thông tin công ty)", "logoFile": null}, "details": [{"rows": [{"label": "1", "values": ["10,35"], "rejected": false}, {"label": "2", "values": ["10,62"], "rejected": false}, {"label": "3", "values": ["9,95"], "rejected": false}, {"label": "4", "values": ["10,59"], "rejected": false}, {"label": "5", "values": ["10,70"], "rejected": false}], "notes": [], "title": "Xác định độ hút nước – TCVN 6355-4:2009", "columns": ["Độ hút nước từng viên (%)"], "rowLabel": "Viên"}], "request": {"no": "00023.26/VLXD.ASIA-VDGM", "certNo": null, "purpose": null, "printNote": null, "sampledBy": null, "contractNo": null, "customerRef": null, "customerName": "Nhà máy Gạch Đồng Tâm Việt (ví dụ)", "retainSample": true, "deliveryRecord": null, "customerAddress": "Địa chỉ ví dụ, Hà Nội"}, "signers": {"single": false, "testers": ["Demo Thử nghiệm viên"], "approver": "Demo Giám đốc", "reviewer": "Demo Trưởng phòng", "approverTitle": "GIÁM ĐỐC", "signatureFiles": null}, "issuedOn": "2026-12-02", "replaces": null, "revision": 0, "testedTo": "2026-12-02", "equipment": ["Máy nén 1500 kN (ví dụ) (VD-MN01)"], "standards": ["TCVN 6355-4:2009"], "verifyUrl": "http://localhost:3000/xac-thuc/aGomb3EDnHKhrdb9qDpgFWRh", "conclusion": "Các chỉ tiêu thử nghiệm phù hợp với mức yêu cầu nêu trên.", "deviations": [], "testedFrom": "2026-12-02", "environment": "25 °C; 60 %", "partialNote": null, "decisionRule": "Quy tắc quyết định: so sánh kết quả đã làm tròn theo tiêu chuẩn thử với mức yêu cầu, không tính đến độ không đảm bảo đo (chấp nhận đơn giản – ILAC-G8:09/2019).", "notPerformed": [], "supplementOf": null}', 'phieu-ket-qua/KQ26-000004/1796190698966-204fba1a2639.pdf', '204fba1a2639c275cad26432bd8b7d7635c53e8f8cf062c910f29f65f798da7f', 'aGomb3EDnHKhrdb9qDpgFWRh', '2026-12-02 05:51:39.676', 'email', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'du', '56c58ecd-f6ce-485c-b2cd-1944f76a34a4', 0, '["1d91d49b-5736-449d-b0d8-304ce16488b5"]', NULL, false, NULL, NULL, false, '[]', NULL, NULL, NULL, NULL, 'Phòng KCS');
INSERT INTO public.report VALUES ('a3380143-4211-4284-8041-7831497fa5e0', 'KQ26-000005', '9aefc8ed-cdb5-4e6f-b61b-d6816938cfa1', 0, NULL, NULL, 'hieu_luc', NULL, 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'GIÁM ĐỐC', '2026-12-02 05:51:39.605', '{"no": "KQ26-000005", "kind": "du", "rows": [{"stt": 1, "name": "Xác định độ hút nước", "pass": false, "unit": "%", "result": "17,0", "outsourced": false, "notDeclared": false, "requirement": "≤ 16 %"}], "sample": {"code": "M26-000031", "attrs": "", "origin": null, "sealNo": null, "nameRaw": "Gạch đặc đất sét nung M100 – lô B", "condition": "Nguyên vẹn", "receivedOn": "2026-12-02", "samplingPlace": null}, "clauses": ["Các kết quả thử nghiệm ghi trong phiếu này chỉ có giá trị đối với mẫu thử.", "Không được trích sao một phần phiếu kết quả này nếu không có sự đồng ý bằng văn bản của phòng thí nghiệm.", "Tên mẫu, tên khách hàng và nguồn gốc mẫu được ghi theo yêu cầu của khách hàng.", "Không nhận khiếu nại về kết quả thử nghiệm khi đã hết thời hạn lưu mẫu theo quy định."], "company": {"lab": "PHÒNG THÍ NGHIỆM VẬT LIỆU XÂY DỰNG", "name": "CÔNG TY CỔ PHẦN XÂY DỰNG VÀ KIỂM ĐỊNH CHẤT LƯỢNG CÔNG TRÌNH ASIA", "email": "", "phone": "", "address": "(Cập nhật địa chỉ trong Quản trị › Thông tin công ty)", "logoFile": null}, "details": [{"rows": [{"label": "1", "values": ["17,00"], "rejected": false}, {"label": "2", "values": ["17,50"], "rejected": false}, {"label": "3", "values": ["16,50"], "rejected": false}, {"label": "4", "values": ["17,25"], "rejected": false}, {"label": "5", "values": ["16,75"], "rejected": false}], "notes": [], "title": "Xác định độ hút nước – TCVN 6355-4:2009", "columns": ["Độ hút nước từng viên (%)"], "rowLabel": "Viên"}], "request": {"no": "00023.26/VLXD.ASIA-VDGM", "certNo": null, "purpose": null, "printNote": null, "sampledBy": null, "contractNo": null, "customerRef": null, "customerName": "Nhà máy Gạch Đồng Tâm Việt (ví dụ)", "retainSample": true, "deliveryRecord": null, "customerAddress": "Địa chỉ ví dụ, Hà Nội"}, "signers": {"single": false, "testers": ["Demo Thử nghiệm viên"], "approver": "Demo Giám đốc", "reviewer": "Demo Trưởng phòng", "approverTitle": "GIÁM ĐỐC", "signatureFiles": null}, "issuedOn": "2026-12-02", "replaces": null, "revision": 0, "testedTo": "2026-12-02", "equipment": ["Máy nén 1500 kN (ví dụ) (VD-MN01)"], "standards": ["TCVN 6355-4:2009"], "verifyUrl": "http://localhost:3000/xac-thuc/TiN_7YYbsUnbpxtw7WQemTx9", "conclusion": "Có chỉ tiêu không phù hợp với mức yêu cầu nêu trên.", "deviations": [], "testedFrom": "2026-12-02", "environment": "25 °C; 60 %", "partialNote": null, "decisionRule": "Quy tắc quyết định: so sánh kết quả đã làm tròn theo tiêu chuẩn thử với mức yêu cầu, không tính đến độ không đảm bảo đo (chấp nhận đơn giản – ILAC-G8:09/2019).", "notPerformed": [], "supplementOf": null}', 'phieu-ket-qua/KQ26-000005/1796190699602-89cc16860266.pdf', '89cc16860266c8505cb58925102c58a42b58a64d31e9984eabeeb95f053e3189', 'TiN_7YYbsUnbpxtw7WQemTx9', '2026-12-02 05:51:39.676', 'email', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'du', 'a3380143-4211-4284-8041-7831497fa5e0', 0, '["9b3dca95-d029-4032-8149-f25b1d63a517"]', NULL, false, NULL, NULL, false, '[]', NULL, NULL, NULL, NULL, 'Phòng KCS');
INSERT INTO public.report VALUES ('b7064b9f-c995-47b2-9002-fc8e684c2088', 'KQ26-000006', '6d338dee-9764-4693-8d6f-751ac80a8249', 0, NULL, NULL, 'hieu_luc', NULL, 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'GIÁM ĐỐC', '2026-12-02 05:51:40.675', '{"no": "KQ26-000006", "kind": "du", "rows": [{"stt": 1, "name": "Thử kéo thép cốt bê tông (Đo đơn trọng, độ bền kéo, độ giãn dài) – Thép D10-19", "pass": null, "unit": "MPa; %", "result": "Re 452; Rm 598; A5 19", "outsourced": false, "notDeclared": false, "requirement": "–"}, {"stt": 2, "name": "Thử uốn thép cốt bê tông – Thép D10-19", "pass": null, "unit": "-", "result": "Không nứt", "outsourced": false, "notDeclared": false, "requirement": "–"}], "sample": {"code": "M26-000032", "attrs": "", "origin": null, "sealNo": null, "nameRaw": "Thép D14 CB400-V", "condition": "Nguyên vẹn", "receivedOn": "2026-11-28", "samplingPlace": null}, "clauses": ["Các kết quả thử nghiệm ghi trong phiếu này chỉ có giá trị đối với mẫu thử.", "Không được trích sao một phần phiếu kết quả này nếu không có sự đồng ý bằng văn bản của phòng thí nghiệm.", "Tên mẫu, tên khách hàng và nguồn gốc mẫu được ghi theo yêu cầu của khách hàng.", "Không nhận khiếu nại về kết quả thử nghiệm khi đã hết thời hạn lưu mẫu theo quy định."], "company": {"lab": "PHÒNG THÍ NGHIỆM VẬT LIỆU XÂY DỰNG", "name": "CÔNG TY CỔ PHẦN XÂY DỰNG VÀ KIỂM ĐỊNH CHẤT LƯỢNG CÔNG TRÌNH ASIA", "email": "", "phone": "", "address": "(Cập nhật địa chỉ trong Quản trị › Thông tin công ty)", "logoFile": null}, "details": [], "request": {"no": "00024.26/VLXD.ASIA-VDXD", "certNo": null, "purpose": null, "printNote": null, "sampledBy": null, "contractNo": null, "customerRef": null, "customerName": "Công ty TNHH Xây dựng Bình Minh (ví dụ)", "retainSample": true, "deliveryRecord": null, "customerAddress": "Địa chỉ ví dụ, Hà Nội"}, "signers": {"single": false, "testers": ["Demo Thử nghiệm viên"], "approver": "Demo Giám đốc", "reviewer": "Demo Trưởng phòng", "approverTitle": "GIÁM ĐỐC", "signatureFiles": null}, "issuedOn": "2026-12-02", "replaces": null, "revision": 0, "testedTo": "2026-12-02", "equipment": ["Máy kéo thép 1000 kN (ví dụ) (VD-MK01)"], "standards": ["TCVN 197; T244 (A370)", "TCVN 198 ; T244 (A370)"], "verifyUrl": "http://localhost:3000/xac-thuc/VKcbxr_948z5fMlxhcZs6KA0", "conclusion": null, "deviations": [], "testedFrom": "2026-12-02", "environment": "25 °C; 60 %", "partialNote": null, "decisionRule": null, "notPerformed": [], "supplementOf": null}', 'phieu-ket-qua/KQ26-000006/1796190700671-0cb2d3710d14.pdf', '0cb2d3710d1421f2f09c20a739067ff0e05ff861c66dd5c46039a30495e84dab', 'VKcbxr_948z5fMlxhcZs6KA0', NULL, NULL, NULL, 'du', 'b7064b9f-c995-47b2-9002-fc8e684c2088', 0, '["66a7da28-43ee-47d5-908d-c67f45f52a72", "3ccefaed-ed83-4400-8c9f-4e5083a66903"]', NULL, false, NULL, NULL, false, '[]', NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.report VALUES ('92c2367f-9fe2-4d62-93e6-012b5ad59bf7', 'KQ26-000007', '411eede6-9eb7-4d72-9a4c-a5582955f4a7', 0, NULL, NULL, 'hieu_luc', NULL, 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'GIÁM ĐỐC', '2026-12-02 05:51:41.554', '{"no": "KQ26-000007", "kind": "tung_phan", "rows": [{"stt": 1, "name": "Xác định giới hạn bền khi nén (mẫu 150x150x150mm)", "pass": null, "unit": "MPa", "result": "33,1", "outsourced": false, "notDeclared": false, "requirement": "–"}], "sample": {"code": "M26-000033", "attrs": "", "origin": null, "sealNo": null, "nameRaw": "Bê tông B25 – tổ mẫu 8 (28 ngày)", "condition": "Nguyên vẹn", "receivedOn": "2026-11-24", "samplingPlace": null}, "clauses": ["Các kết quả thử nghiệm ghi trong phiếu này chỉ có giá trị đối với mẫu thử.", "Không được trích sao một phần phiếu kết quả này nếu không có sự đồng ý bằng văn bản của phòng thí nghiệm.", "Tên mẫu, tên khách hàng và nguồn gốc mẫu được ghi theo yêu cầu của khách hàng.", "Không nhận khiếu nại về kết quả thử nghiệm khi đã hết thời hạn lưu mẫu theo quy định."], "company": {"lab": "PHÒNG THÍ NGHIỆM VẬT LIỆU XÂY DỰNG", "name": "CÔNG TY CỔ PHẦN XÂY DỰNG VÀ KIỂM ĐỊNH CHẤT LƯỢNG CÔNG TRÌNH ASIA", "email": "", "phone": "", "address": "(Cập nhật địa chỉ trong Quản trị › Thông tin công ty)", "logoFile": null}, "details": [], "request": {"no": "00025.26/VLXD.ASIA-VDBT", "certNo": null, "purpose": null, "printNote": null, "sampledBy": null, "contractNo": null, "customerRef": null, "customerName": "Công ty CP Bê tông Sông Xanh (ví dụ)", "retainSample": true, "deliveryRecord": null, "customerAddress": "Địa chỉ ví dụ, Hà Nội"}, "signers": {"single": false, "testers": ["Demo Thử nghiệm viên"], "approver": "Demo Giám đốc", "reviewer": "Demo Trưởng phòng", "approverTitle": "GIÁM ĐỐC", "signatureFiles": null}, "issuedOn": "2026-12-02", "replaces": null, "revision": 0, "testedTo": "2026-12-02", "equipment": ["Máy nén 1500 kN (ví dụ) (VD-MN01)"], "standards": ["TCVN 3118"], "verifyUrl": "http://localhost:3000/xac-thuc/RIW7vVZwa_LejW4lkTyeHj_L", "conclusion": null, "deviations": [], "testedFrom": "2026-12-02", "environment": "25 °C; 60 %", "partialNote": "Phiếu kết quả từng phần. Các chỉ tiêu Xác định độ chống thấm nước Cấp B6 sẽ được báo tại phiếu bổ sung. Lý do: Khách cần gấp kết quả nén; chống thấm thử sau.", "decisionRule": null, "notPerformed": [], "supplementOf": null}', 'phieu-ket-qua/KQ26-000007/1796190701550-f292ba8ad73e.pdf', 'f292ba8ad73e1e1edeb01f7d903af44c9154996901c4ee2e76ca4913a83c6b64', 'RIW7vVZwa_LejW4lkTyeHj_L', '2026-12-02 05:51:42.308', 'zalo', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'tung_phan', '92c2367f-9fe2-4d62-93e6-012b5ad59bf7', 0, '["fdb40f91-58d6-479e-98e9-d58fd072ed6e"]', 'Khách cần gấp kết quả nén; chống thấm thử sau', false, NULL, NULL, false, '[]', NULL, NULL, NULL, NULL, 'Chỉ huy trưởng công trình');
INSERT INTO public.report VALUES ('b80a9223-a4ee-405f-b004-a31b5b81434d', 'KQ26-000008', '51de7f4a-d9ad-4d0b-897b-0c76402374c1', 0, NULL, NULL, 'hieu_luc', NULL, 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'GIÁM ĐỐC', '2026-12-02 05:51:43.204', '{"no": "KQ26-000008", "kind": "tung_phan", "rows": [{"stt": 1, "name": "Xác định giới hạn bền khi nén (mẫu 150x150x150mm)", "pass": null, "unit": "MPa", "result": "30,2", "outsourced": false, "notDeclared": false, "requirement": "–"}], "sample": {"code": "M26-000034", "attrs": "", "origin": null, "sealNo": null, "nameRaw": "Bê tông B25 – tổ mẫu 9 (28 ngày)", "condition": "Nguyên vẹn", "receivedOn": "2026-11-24", "samplingPlace": null}, "clauses": ["Các kết quả thử nghiệm ghi trong phiếu này chỉ có giá trị đối với mẫu thử.", "Không được trích sao một phần phiếu kết quả này nếu không có sự đồng ý bằng văn bản của phòng thí nghiệm.", "Tên mẫu, tên khách hàng và nguồn gốc mẫu được ghi theo yêu cầu của khách hàng.", "Không nhận khiếu nại về kết quả thử nghiệm khi đã hết thời hạn lưu mẫu theo quy định."], "company": {"lab": "PHÒNG THÍ NGHIỆM VẬT LIỆU XÂY DỰNG", "name": "CÔNG TY CỔ PHẦN XÂY DỰNG VÀ KIỂM ĐỊNH CHẤT LƯỢNG CÔNG TRÌNH ASIA", "email": "", "phone": "", "address": "(Cập nhật địa chỉ trong Quản trị › Thông tin công ty)", "logoFile": null}, "details": [], "request": {"no": "00026.26/VLXD.ASIA-VDBT", "certNo": null, "purpose": null, "printNote": null, "sampledBy": null, "contractNo": null, "customerRef": null, "customerName": "Công ty CP Bê tông Sông Xanh (ví dụ)", "retainSample": true, "deliveryRecord": null, "customerAddress": "Địa chỉ ví dụ, Hà Nội"}, "signers": {"single": false, "testers": ["Demo Thử nghiệm viên"], "approver": "Demo Giám đốc", "reviewer": "Demo Trưởng phòng", "approverTitle": "GIÁM ĐỐC", "signatureFiles": null}, "issuedOn": "2026-12-02", "replaces": null, "revision": 0, "testedTo": "2026-12-02", "equipment": ["Máy nén 1500 kN (ví dụ) (VD-MN01)"], "standards": ["TCVN 3118"], "verifyUrl": "http://localhost:3000/xac-thuc/t4R7Ir0rw94bzMnM2YYrjRHc", "conclusion": null, "deviations": [], "testedFrom": "2026-12-02", "environment": "25 °C; 60 %", "partialNote": "Phiếu kết quả từng phần. Các chỉ tiêu Xác định độ chống thấm nước Cấp B6 sẽ được báo tại phiếu bổ sung. Lý do: Chờ kết quả chống thấm.", "decisionRule": null, "notPerformed": [], "supplementOf": null}', 'phieu-ket-qua/KQ26-000008/1796190703201-e7a557a26603.pdf', 'e7a557a26603c53a7388ac87ff42358613487a94f7d6949254ea4a1272b99ae8', 't4R7Ir0rw94bzMnM2YYrjRHc', NULL, NULL, NULL, 'tung_phan', 'b80a9223-a4ee-405f-b004-a31b5b81434d', 0, '["fad24be7-01d0-44b0-9c92-1336f94fce78"]', 'Chờ kết quả chống thấm', false, NULL, NULL, false, '[]', NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.report VALUES ('fff84606-f80a-446e-8542-b00f6b2ff015', 'KQ26-000009-R1', '851ff054-bc70-48b9-816f-bba224d6d6a1', 1, '2f8b60a7-12b9-4f4d-b31e-24ae4acf59b9', 'Ghi nhầm số viên, nhập lại theo phiếu gốc', 'hieu_luc', NULL, 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'GIÁM ĐỐC', '2026-12-02 05:51:44.439', '{"no": "KQ26-000009-R1", "kind": "du", "rows": [{"stt": 1, "name": "Xác định giới hạn bền khi nén (mẫu 150x150x150mm)", "pass": null, "unit": "MPa", "result": "28,9", "outsourced": false, "notDeclared": false, "requirement": "–"}], "sample": {"code": "M26-000035", "attrs": "", "origin": null, "sealNo": null, "nameRaw": "Bê tông B25 – tổ mẫu 10 (28 ngày)", "condition": "Nguyên vẹn", "receivedOn": "2026-11-25", "samplingPlace": null}, "clauses": ["Các kết quả thử nghiệm ghi trong phiếu này chỉ có giá trị đối với mẫu thử.", "Không được trích sao một phần phiếu kết quả này nếu không có sự đồng ý bằng văn bản của phòng thí nghiệm.", "Tên mẫu, tên khách hàng và nguồn gốc mẫu được ghi theo yêu cầu của khách hàng.", "Không nhận khiếu nại về kết quả thử nghiệm khi đã hết thời hạn lưu mẫu theo quy định."], "company": {"lab": "PHÒNG THÍ NGHIỆM VẬT LIỆU XÂY DỰNG", "name": "CÔNG TY CỔ PHẦN XÂY DỰNG VÀ KIỂM ĐỊNH CHẤT LƯỢNG CÔNG TRÌNH ASIA", "email": "", "phone": "", "address": "(Cập nhật địa chỉ trong Quản trị › Thông tin công ty)", "logoFile": null}, "details": [], "request": {"no": "00027.26/VLXD.ASIA-VDBQ", "certNo": null, "purpose": null, "printNote": null, "sampledBy": null, "contractNo": null, "customerRef": null, "customerName": "Ban quản lý dự án Cầu Mới (ví dụ)", "retainSample": true, "deliveryRecord": null, "customerAddress": "Địa chỉ ví dụ, Hà Nội"}, "signers": {"single": false, "testers": ["Demo Thử nghiệm viên"], "approver": "Demo Giám đốc", "reviewer": "Demo Trưởng phòng", "approverTitle": "GIÁM ĐỐC", "signatureFiles": null}, "issuedOn": "2026-12-02", "replaces": {"no": "KQ26-000009", "reason": "Ghi nhầm số viên, nhập lại theo phiếu gốc"}, "revision": 1, "testedTo": "2026-12-02", "equipment": ["Máy nén 1500 kN (ví dụ) (VD-MN01)"], "standards": ["TCVN 3118"], "verifyUrl": "http://localhost:3000/xac-thuc/UwnOkd1uWJc0i73QnJmsCtfs", "conclusion": null, "deviations": [], "testedFrom": "2026-12-02", "environment": "25 °C; 60 %", "partialNote": null, "decisionRule": null, "notPerformed": [], "supplementOf": null}', 'phieu-ket-qua/KQ26-000009-R1/1796190704437-2e32606deaa7.pdf', '2e32606deaa70b3c9579163487de735c83fc990ccbff44cf36b1d1a618518a50', 'UwnOkd1uWJc0i73QnJmsCtfs', '2026-12-02 05:51:44.489', 'ban_in', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'du', '2f8b60a7-12b9-4f4d-b31e-24ae4acf59b9', 0, '["c47d018f-0a96-4a1d-b1ef-9bd2819bbb80"]', NULL, false, NULL, NULL, false, '[]', NULL, NULL, NULL, NULL, 'Văn thư Ban quản lý');
INSERT INTO public.report VALUES ('2f8b60a7-12b9-4f4d-b31e-24ae4acf59b9', 'KQ26-000009', '851ff054-bc70-48b9-816f-bba224d6d6a1', 0, NULL, NULL, 'bi_thay_the', 'fff84606-f80a-446e-8542-b00f6b2ff015', 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'GIÁM ĐỐC', '2026-12-02 05:51:44.062', '{"no": "KQ26-000009", "kind": "du", "rows": [{"stt": 1, "name": "Xác định giới hạn bền khi nén (mẫu 150x150x150mm)", "pass": null, "unit": "MPa", "result": "29,8", "outsourced": false, "notDeclared": false, "requirement": "–"}], "sample": {"code": "M26-000035", "attrs": "", "origin": null, "sealNo": null, "nameRaw": "Bê tông B25 – tổ mẫu 10 (28 ngày)", "condition": "Nguyên vẹn", "receivedOn": "2026-11-25", "samplingPlace": null}, "clauses": ["Các kết quả thử nghiệm ghi trong phiếu này chỉ có giá trị đối với mẫu thử.", "Không được trích sao một phần phiếu kết quả này nếu không có sự đồng ý bằng văn bản của phòng thí nghiệm.", "Tên mẫu, tên khách hàng và nguồn gốc mẫu được ghi theo yêu cầu của khách hàng.", "Không nhận khiếu nại về kết quả thử nghiệm khi đã hết thời hạn lưu mẫu theo quy định."], "company": {"lab": "PHÒNG THÍ NGHIỆM VẬT LIỆU XÂY DỰNG", "name": "CÔNG TY CỔ PHẦN XÂY DỰNG VÀ KIỂM ĐỊNH CHẤT LƯỢNG CÔNG TRÌNH ASIA", "email": "", "phone": "", "address": "(Cập nhật địa chỉ trong Quản trị › Thông tin công ty)", "logoFile": null}, "details": [], "request": {"no": "00027.26/VLXD.ASIA-VDBQ", "certNo": null, "purpose": null, "printNote": null, "sampledBy": null, "contractNo": null, "customerRef": null, "customerName": "Ban quản lý dự án Cầu Mới (ví dụ)", "retainSample": true, "deliveryRecord": null, "customerAddress": "Địa chỉ ví dụ, Hà Nội"}, "signers": {"single": false, "testers": ["Demo Thử nghiệm viên"], "approver": "Demo Giám đốc", "reviewer": "Demo Trưởng phòng", "approverTitle": "GIÁM ĐỐC", "signatureFiles": null}, "issuedOn": "2026-12-02", "replaces": null, "revision": 0, "testedTo": "2026-12-02", "equipment": ["Máy nén 1500 kN (ví dụ) (VD-MN01)"], "standards": ["TCVN 3118"], "verifyUrl": "http://localhost:3000/xac-thuc/3lMApEyRRp_W2VFbS3e3nGOj", "conclusion": null, "deviations": [], "testedFrom": "2026-12-02", "environment": "25 °C; 60 %", "partialNote": null, "decisionRule": null, "notPerformed": [], "supplementOf": null}', 'phieu-ket-qua/KQ26-000009/1796190704058-3c637e813a24.pdf', '3c637e813a24263658d2edda3f68bbdc82272849259b082a6d5fcccb8c4c3105', '3lMApEyRRp_W2VFbS3e3nGOj', NULL, NULL, NULL, 'du', '2f8b60a7-12b9-4f4d-b31e-24ae4acf59b9', 0, '["c47d018f-0a96-4a1d-b1ef-9bd2819bbb80"]', NULL, false, NULL, NULL, false, '[]', NULL, NULL, NULL, NULL, NULL);


--
-- Data for Name: request; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.request VALUES ('e7cd285b-2d29-45ea-aa9b-709348a2ee18', NULL, '46d59d04-a7d4-4753-9ad0-111298e5c16f', NULL, 'email', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', '(Được đối chiếu ráp mã sau khi có kết quả thử nghiệm)', 18, '2026-11-26', NULL, 'nhap', NULL, NULL, 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-11-26 15:14:24.457', NULL, NULL, NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('8a8a9101-e659-4774-a3b1-f2d076654c96', NULL, '46d59d04-a7d4-4753-9ad0-111298e5c16f', NULL, 'truc_tiep', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', '(Được đối chiếu ráp mã sau khi có kết quả thử nghiệm)', 1, '2026-11-27', NULL, 'nhap', NULL, NULL, 'GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', '2026-11-27 05:31:58.848', NULL, NULL, NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('53e4c778-9518-44e7-b6b5-c0d29eb82dca', '00002.26/VLXD.ASIA-CNMT', '46d59d04-a7d4-4753-9ad0-111298e5c16f', NULL, 'email', NULL, NULL, NULL, NULL, true, 'gia_tri_cong_bo', NULL, 7, '2026-11-27', '2026-12-01', 'da_tiep_nhan', 'S11 – Gạch thử phát hành từng phần', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-27 09:12:06.579', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-27 09:12:06.736', NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('918f685c-5aba-456e-8299-6b72732fd8bd', '00003.26/VLXD.ASIA-CNMT', '46d59d04-a7d4-4753-9ad0-111298e5c16f', NULL, 'email', NULL, NULL, NULL, NULL, true, 'gia_tri_cong_bo', NULL, 7, '2026-11-27', '2026-12-01', 'da_tiep_nhan', 'S36 – Gạch một người làm trọn', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-27 09:12:06.793', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-27 09:12:06.831', NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('673da5f4-3936-4897-ab71-6a97b38d1bb8', NULL, '46d59d04-a7d4-4753-9ad0-111298e5c16f', '175253d3-8ccb-43a3-b619-3fe81b891a2b', 'truc_tiep', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', '(Được đối chiếu ráp mã sau khi có kết quả thử nghiệm)', 2, '2026-11-28', NULL, 'nhap', 'Công trình: Nhà ở xã hội Kiến Hưng (thử)', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-28 03:10:01.434', NULL, NULL, NULL, NULL, NULL, true, 'thuong', 'e55f82a2-a478-43c0-827d-6d9dc3121132');
INSERT INTO public.request VALUES ('7f27bbff-d61f-47f4-8cc2-5c03e64c6fe7', NULL, '46d59d04-a7d4-4753-9ad0-111298e5c16f', '175253d3-8ccb-43a3-b619-3fe81b891a2b', 'truc_tiep', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', '(Được đối chiếu ráp mã sau khi có kết quả thử nghiệm)', 3, '2026-11-28', NULL, 'nhap', 'Công trình: Nhà ở xã hội Kiến Hưng (thử)', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-28 03:10:01.438', NULL, NULL, NULL, NULL, NULL, true, 'thuong', 'e55f82a2-a478-43c0-827d-6d9dc3121132');
INSERT INTO public.request VALUES ('47f9e0bd-d172-465e-98bf-b9c9e226ae56', NULL, '46d59d04-a7d4-4753-9ad0-111298e5c16f', '175253d3-8ccb-43a3-b619-3fe81b891a2b', 'truc_tiep', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', '(Được đối chiếu ráp mã sau khi có kết quả thử nghiệm)', 7, '2026-11-28', NULL, 'nhap', 'Công trình: Nhà ở xã hội Kiến Hưng (thử)', NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-28 03:10:01.44', NULL, NULL, NULL, NULL, NULL, true, 'thuong', 'e55f82a2-a478-43c0-827d-6d9dc3121132');
INSERT INTO public.request VALUES ('1f5514ea-d313-4558-9e68-84736712eab5', '00004.26/VLXD.ASIA-CNMT', '46d59d04-a7d4-4753-9ad0-111298e5c16f', NULL, 'email', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', '(Được đối chiếu ráp mã sau khi có kết quả thử nghiệm)', 7, '2026-11-28', '2026-12-07', 'da_tiep_nhan', NULL, NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-28 00:13:32.926', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-28 00:15:20.724', 'Khach dong y, TP truc tiep thu', NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('49fe3387-3fb6-4e97-aeca-9e5750c23c38', NULL, '46d59d04-a7d4-4753-9ad0-111298e5c16f', '175253d3-8ccb-43a3-b619-3fe81b891a2b', 'email', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', '(Được đối chiếu ráp mã sau khi có kết quả thử nghiệm)', 4, '2026-12-01', NULL, 'nhap', NULL, NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-12-01 03:39:21.014', NULL, NULL, NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('f4391a1d-f0cc-41e7-9371-e494580cb4de', '00001.26/VLXD.ASIA-CNMT', '46d59d04-a7d4-4753-9ad0-111298e5c16f', NULL, 'email', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', '(Được đối chiếu ráp mã sau khi có kết quả thử nghiệm)', 7, '2026-11-26', '2026-12-04', 'da_tiep_nhan', NULL, NULL, 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-11-26 14:23:13.966', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', '2026-11-26 14:23:39.127', NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('0295f32b-f2b6-4d7b-badc-c284a7165742', '00005.26/VLXD.ASIA-CNMT', '46d59d04-a7d4-4753-9ad0-111298e5c16f', '175253d3-8ccb-43a3-b619-3fe81b891a2b', 'email', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', '(Được đối chiếu ráp mã sau khi có kết quả thử nghiệm)', 7, '2026-11-28', '2026-12-07', 'da_tiep_nhan', NULL, NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-28 10:16:03.016', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-11-28 10:16:57.221', 'Khách đồng ý, chứng chỉ đang cập nhật', NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('6ba16a2c-a88c-4f15-a713-d706f0bc922d', NULL, '46d59d04-a7d4-4753-9ad0-111298e5c16f', '175253d3-8ccb-43a3-b619-3fe81b891a2b', 'truc_tiep', 'GIAY-THU-01', NULL, NULL, NULL, false, 'gia_tri_cong_bo', '(Được đối chiếu ráp mã sau khi có kết quả thử nghiệm)', 7, '2026-12-01', NULL, 'nhap', NULL, NULL, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-12-01 06:14:22.643', NULL, NULL, NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('270b7482-ebcc-4f83-82c3-0d302c4646f5', '00006.26/VLXD.ASIA-CNMT', '46d59d04-a7d4-4753-9ad0-111298e5c16f', '175253d3-8ccb-43a3-b619-3fe81b891a2b', 'truc_tiep', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', '(Được đối chiếu ráp mã sau khi có kết quả thử nghiệm)', 7, '2026-12-02', '2026-12-10', 'da_tiep_nhan', NULL, NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 03:46:04.153', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-12-02 03:48:38.629', 'Đã báo khách: máy dev, căn cứ chưa xác minh', NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('a9d590c6-865c-41ab-a051-3413178ef01e', NULL, 'c20f5c29-3d60-4cfd-99b4-f720be8697fe', NULL, 'truc_tiep', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', NULL, 4, '2026-12-02', NULL, 'nhap', 'Công trình: Cầu Mới – trụ T3', NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:25.873', NULL, NULL, NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('96dbaafc-7368-49ca-9e72-4e390d25011b', NULL, 'e0355f66-701e-4dc6-8215-ed2921539f35', NULL, 'truc_tiep', NULL, NULL, NULL, NULL, true, 'gia_tri_cong_bo', NULL, 7, '2026-12-02', NULL, 'nhap', NULL, NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:25.954', NULL, NULL, NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('2d489570-e1e6-47dd-85b3-b640cde42e98', '00007.26/VLXD.ASIA-VDBQ', 'c20f5c29-3d60-4cfd-99b4-f720be8697fe', NULL, 'truc_tiep', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', NULL, 11, '2026-11-30', '2026-12-02', 'huy', NULL, 'Khách rút yêu cầu trước khi thử', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:26.033', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:26.225', NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('6746982d-822b-48c9-b866-fb6973b83413', '00008.26/VLXD.ASIA-VDBT', '545c23b8-a840-40f1-a0f7-40dcaa166ada', NULL, 'truc_tiep', 'VD-2026/118', NULL, NULL, NULL, false, 'gia_tri_cong_bo', NULL, 2, '2026-11-28', '2026-12-02', 'da_tiep_nhan', 'Công trình: Trạm trộn số 2', NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:26.407', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:26.57', NULL, NULL, NULL, true, 'thuong', '0a117c7e-f8d5-4933-8fce-2f4c4be92ff9');
INSERT INTO public.request VALUES ('d22a8cb5-9187-4841-ac92-d2e52723079c', '00009.26/VLXD.ASIA-VDBT', '545c23b8-a840-40f1-a0f7-40dcaa166ada', NULL, 'truc_tiep', 'VD-2026/118', NULL, NULL, NULL, false, 'gia_tri_cong_bo', NULL, 3, '2026-11-28', '2026-12-04', 'da_tiep_nhan', 'Công trình: Trạm trộn số 2', NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:26.412', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:26.798', NULL, NULL, NULL, true, 'thuong', '0a117c7e-f8d5-4933-8fce-2f4c4be92ff9');
INSERT INTO public.request VALUES ('7c4874be-bba1-4e8c-a57d-2169de4af60b', '00010.26/VLXD.ASIA-VDBT', '545c23b8-a840-40f1-a0f7-40dcaa166ada', NULL, 'truc_tiep', 'VD-2026/118', NULL, NULL, NULL, false, 'gia_tri_cong_bo', NULL, 9, '2026-11-28', '2026-12-03', 'da_tiep_nhan', 'Công trình: Trạm trộn số 2', NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:26.417', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:26.992', NULL, NULL, NULL, true, 'thuong', '0a117c7e-f8d5-4933-8fce-2f4c4be92ff9');
INSERT INTO public.request VALUES ('6de3a798-4fe4-46b4-a323-ad832fcb5078', '00011.26/VLXD.ASIA-VDXD', '3f76f058-aa61-4f80-a55b-f290d33e8892', NULL, 'truc_tiep', NULL, NULL, NULL, NULL, true, 'gia_tri_cong_bo', NULL, 18, '2026-11-22', '2027-01-05', 'da_tiep_nhan', NULL, NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:30.191', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:30.357', NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('37ca8eb3-7010-4b26-af94-bd50fb41312f', '00012.26/VLXD.ASIA-VDBT', '545c23b8-a840-40f1-a0f7-40dcaa166ada', NULL, 'truc_tiep', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', NULL, 19, '2026-11-23', '2026-11-26', 'da_tiep_nhan', NULL, NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:31.473', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:31.718', NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('db01889c-0fde-4391-8271-471f758c4e7e', '00013.26/VLXD.ASIA-VDXD', '3f76f058-aa61-4f80-a55b-f290d33e8892', NULL, 'truc_tiep', NULL, NULL, NULL, NULL, true, 'gia_tri_cong_bo', NULL, 18, '2026-11-27', '2027-01-08', 'da_tiep_nhan', NULL, NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:33.774', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:33.863', NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('ad0389ca-2cd0-47b7-9bac-b33465676759', '00014.26/VLXD.ASIA-VDBQ', 'c20f5c29-3d60-4cfd-99b4-f720be8697fe', NULL, 'truc_tiep', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', NULL, 4, '2026-11-07', '2026-11-10', 'da_tiep_nhan', NULL, NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:34.164', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:34.277', NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('f3771053-e68c-4873-a94b-b7be5b408a9b', '00015.26/VLXD.ASIA-VDBT', '545c23b8-a840-40f1-a0f7-40dcaa166ada', NULL, 'truc_tiep', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', NULL, 4, '2026-11-29', '2026-12-02', 'da_tiep_nhan', NULL, NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:34.345', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:34.419', NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('a74733aa-aa80-40a8-aeeb-f281204b0d91', '00016.26/VLXD.ASIA-VDXD', '3f76f058-aa61-4f80-a55b-f290d33e8892', NULL, 'truc_tiep', NULL, NULL, NULL, NULL, true, 'gia_tri_cong_bo', NULL, 11, '2026-12-02', '2026-12-04', 'da_tiep_nhan', NULL, NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:34.525', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:34.603', NULL, NULL, NULL, true, 'gap', NULL);
INSERT INTO public.request VALUES ('30db27d9-f6ba-4be4-8aea-428e038e66ed', '00017.26/VLXD.ASIA-VDXD', '3f76f058-aa61-4f80-a55b-f290d33e8892', NULL, 'truc_tiep', NULL, NULL, NULL, NULL, true, 'gia_tri_cong_bo', NULL, 4, '2026-11-28', '2026-12-01', 'da_tiep_nhan', NULL, NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:34.675', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:34.757', NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('6b453f08-723d-4a52-92b3-9fd5b9de01d2', '00018.26/VLXD.ASIA-VDBT', '545c23b8-a840-40f1-a0f7-40dcaa166ada', NULL, 'truc_tiep', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', NULL, 11, '2026-11-29', '2026-12-01', 'da_tiep_nhan', NULL, NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:34.872', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:34.955', NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('9d6222b4-50d7-41da-99c9-c80ae65fa078', '00019.26/VLXD.ASIA-VDBQ', 'c20f5c29-3d60-4cfd-99b4-f720be8697fe', NULL, 'truc_tiep', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', NULL, 4, '2026-11-26', '2026-11-30', 'da_tiep_nhan', NULL, NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:35.168', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:35.247', NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('fdbb703c-99e2-4807-bbb5-497e0cbf59c6', '00020.26/VLXD.ASIA-VDBQ', 'c20f5c29-3d60-4cfd-99b4-f720be8697fe', NULL, 'truc_tiep', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', NULL, 3, '2026-11-27', '2026-12-01', 'da_tiep_nhan', NULL, NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:35.395', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:35.494', NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('ea45be9e-d9b6-455f-8950-de2b1131ae09', '00021.26/VLXD.ASIA-VDGM', 'e0355f66-701e-4dc6-8215-ed2921539f35', NULL, 'truc_tiep', NULL, NULL, NULL, NULL, true, 'gia_tri_cong_bo', NULL, 7, '2026-11-30', '2026-12-02', 'da_tiep_nhan', NULL, NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:35.661', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:35.763', NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('08e6d3c0-ac98-4d14-94a3-b787b11f6802', '00022.26/VLXD.ASIA-VDBT', '545c23b8-a840-40f1-a0f7-40dcaa166ada', NULL, 'truc_tiep', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', NULL, 4, '2026-11-27', '2026-12-01', 'da_tiep_nhan', NULL, NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:35.879', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:35.976', NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('7155d015-59af-4bc8-b298-8f14efab257c', '00023.26/VLXD.ASIA-VDGM', 'e0355f66-701e-4dc6-8215-ed2921539f35', NULL, 'truc_tiep', NULL, NULL, NULL, NULL, true, 'gia_tri_cong_bo', NULL, 7, '2026-12-02', '2026-12-09', 'da_tiep_nhan', NULL, NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:36.459', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:36.572', NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('1c327701-5d10-4375-8b48-7d3c52962f1f', '00024.26/VLXD.ASIA-VDXD', '3f76f058-aa61-4f80-a55b-f290d33e8892', NULL, 'truc_tiep', NULL, NULL, NULL, NULL, true, 'gia_tri_cong_bo', NULL, 11, '2026-11-28', '2026-12-01', 'da_tiep_nhan', NULL, NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:39.759', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:39.846', NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('e572a0cb-28d9-4fd3-9be7-a006fdd6482a', '00025.26/VLXD.ASIA-VDBT', '545c23b8-a840-40f1-a0f7-40dcaa166ada', NULL, 'truc_tiep', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', NULL, 4, '2026-11-24', '2026-11-26', 'da_tiep_nhan', NULL, NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:40.754', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:40.846', NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('2d19723d-be75-459a-9996-140ed1833734', '00026.26/VLXD.ASIA-VDBT', '545c23b8-a840-40f1-a0f7-40dcaa166ada', NULL, 'truc_tiep', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', NULL, 4, '2026-11-24', '2026-11-26', 'da_tiep_nhan', NULL, NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:42.378', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:42.477', NULL, NULL, NULL, true, 'thuong', NULL);
INSERT INTO public.request VALUES ('e7c8383f-0235-4769-8e1e-99dddba3e915', '00027.26/VLXD.ASIA-VDBQ', 'c20f5c29-3d60-4cfd-99b4-f720be8697fe', NULL, 'truc_tiep', NULL, NULL, NULL, NULL, false, 'gia_tri_cong_bo', NULL, 4, '2026-11-25', '2026-11-27', 'da_tiep_nhan', NULL, NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:43.262', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02 05:51:43.335', NULL, NULL, NULL, true, 'thuong', NULL);


--
-- Data for Name: request_line; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.request_line VALUES ('5a5160ff-4c5a-47e2-bc77-e9274a15097c', 'f4391a1d-f0cc-41e7-9371-e494580cb4de', 'bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', 1, 1500000, 1500000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('502f80e6-1939-4507-bbd4-0e619783ccbc', 'f4391a1d-f0cc-41e7-9371-e494580cb4de', '4c64ba65-54ab-46f9-acb8-89a749e057db', 1, 450000, 450000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('97bc09ff-f9b9-4b79-9dd1-06d1a3fdc8f0', 'f4391a1d-f0cc-41e7-9371-e494580cb4de', '9131e9f0-65ef-4cb0-b209-fccbdd0397b9', 1, 350000, 350000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('9681365c-a440-4ea9-a18e-6d3e5b7aed3c', 'f4391a1d-f0cc-41e7-9371-e494580cb4de', '517d7092-c3e8-4aeb-aa4a-b6f466559228', 1, 250000, 250000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('9e76aef0-fa69-4480-a8b2-8fcefd5cb890', 'e7cd285b-2d29-45ea-aa9b-709348a2ee18', '6369393c-6cfb-4b46-ac51-21049c3e7d83', 1, NULL, NULL, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('53db4172-9223-4afd-b3ac-126239327e13', 'e7cd285b-2d29-45ea-aa9b-709348a2ee18', '3a23c4db-f9c2-4f26-98a6-c4f6c70f0891', 1, NULL, NULL, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('459032e2-0952-4e63-885b-826514dc75e5', '8a8a9101-e659-4774-a3b1-f2d076654c96', '3f77e281-5b18-46fd-85ca-bc7a9434247d', 1, 250000, 250000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('80879246-bafe-4261-8128-3f2a5641bd12', '8a8a9101-e659-4774-a3b1-f2d076654c96', 'e209d137-81c6-4d7d-bf72-c6bf175714e0', 1, 500000, 500000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('9e4eacd0-03cb-48f5-b163-bf23bf72cbee', '8a8a9101-e659-4774-a3b1-f2d076654c96', '169d2052-c3b6-4b89-b9c0-fb72e566d04c', 1, 200000, 200000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('5d3513eb-755b-4b77-9f7c-98172f18413c', '8a8a9101-e659-4774-a3b1-f2d076654c96', 'de703758-3546-4944-a39e-10ba2a4a2f27', 1, 150000, 150000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('0dc62de5-a337-4dcb-82dc-4d96eee6b604', '53e4c778-9518-44e7-b6b5-c0d29eb82dca', 'bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', 1, NULL, 150000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('854d1bcf-0754-4050-b8c5-9369df62affc', '53e4c778-9518-44e7-b6b5-c0d29eb82dca', '2bc789e3-74ca-4c2a-bc8e-5af1f93bdebb', 1, NULL, 150000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('8553284e-79cd-4c3c-a95f-0ab0a287d9a8', '918f685c-5aba-456e-8299-6b72732fd8bd', 'bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', 1, NULL, 150000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('6f3eb1b7-a841-4338-8386-c8b227542ed2', '1f5514ea-d313-4558-9e68-84736712eab5', 'bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', 1, 1500000, 1500000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('4c491c51-c2cc-4be2-8245-9df13367b52a', '1f5514ea-d313-4558-9e68-84736712eab5', '4c64ba65-54ab-46f9-acb8-89a749e057db', 1, 450000, 450000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('035605f3-8239-4523-a94e-7eda4f2dd0db', '1f5514ea-d313-4558-9e68-84736712eab5', '9131e9f0-65ef-4cb0-b209-fccbdd0397b9', 1, 350000, 350000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('6e39e093-0d7d-4712-8532-575759f5dd7f', '1f5514ea-d313-4558-9e68-84736712eab5', '517d7092-c3e8-4aeb-aa4a-b6f466559228', 1, 250000, 250000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('24902f55-911c-4ca3-b643-540c384ff82f', '0295f32b-f2b6-4d7b-badc-c284a7165742', 'bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', 1, 1500000, 1500000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('c6600f0e-5bff-48ec-b136-8162b77e60b8', '0295f32b-f2b6-4d7b-badc-c284a7165742', '4c64ba65-54ab-46f9-acb8-89a749e057db', 1, 450000, 450000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('32be7ba2-3366-49c5-b5c1-3836877e8cf2', '0295f32b-f2b6-4d7b-badc-c284a7165742', '9131e9f0-65ef-4cb0-b209-fccbdd0397b9', 1, 350000, 350000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('070fb3a5-4ffe-41b8-9c25-8477cf3a330e', '0295f32b-f2b6-4d7b-badc-c284a7165742', '517d7092-c3e8-4aeb-aa4a-b6f466559228', 1, 250000, 250000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('8a6801af-68f5-4a77-9832-eac0a5adca55', '6ba16a2c-a88c-4f15-a713-d706f0bc922d', 'bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', 1, 1500000, 1500000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('46b613b6-48de-4e57-8967-6d97401d1dff', '6ba16a2c-a88c-4f15-a713-d706f0bc922d', '4c64ba65-54ab-46f9-acb8-89a749e057db', 1, 450000, 450000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('a67acbce-03e9-41c2-beb7-d815012eafb5', '6ba16a2c-a88c-4f15-a713-d706f0bc922d', '9131e9f0-65ef-4cb0-b209-fccbdd0397b9', 1, 350000, 350000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('924ccd4c-12b9-41e0-86b4-8c06817cb9cd', '6ba16a2c-a88c-4f15-a713-d706f0bc922d', '517d7092-c3e8-4aeb-aa4a-b6f466559228', 1, 250000, 250000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('16da8be9-ec76-4abd-a474-cf472a6570bb', '270b7482-ebcc-4f83-82c3-0d302c4646f5', 'bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', 1, 1500000, 1500000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('7938911b-d69b-4f23-8189-6a3f05fdc6db', '270b7482-ebcc-4f83-82c3-0d302c4646f5', '9131e9f0-65ef-4cb0-b209-fccbdd0397b9', 1, 350000, 350000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('6d7703f3-f91a-46ab-90f4-07d601383dbd', '270b7482-ebcc-4f83-82c3-0d302c4646f5', '517d7092-c3e8-4aeb-aa4a-b6f466559228', 1, 250000, 250000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('5c175129-c98d-49b3-b61c-889ba00f5c05', '270b7482-ebcc-4f83-82c3-0d302c4646f5', '4c64ba65-54ab-46f9-acb8-89a749e057db', 1, 450000, 300000, 'Khách quen – thử duyệt giá Đợt 4', false, false, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N');
INSERT INTO public.request_line VALUES ('1a076cf1-a959-43b2-a69f-8960b62cc243', 'a9d590c6-865c-41ab-a051-3413178ef01e', 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 1, 120000, 120000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('d21dc9a7-3d88-40f9-b338-bf9a565c2d3f', 'a9d590c6-865c-41ab-a051-3413178ef01e', 'f2fa8666-32dd-4abe-92fd-e16e42f07015', 1, 150000, 150000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('f90a9698-756e-474e-9776-6043b3fed742', '96dbaafc-7368-49ca-9e72-4e390d25011b', '2bc789e3-74ca-4c2a-bc8e-5af1f93bdebb', 1, 200000, 200000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('4715f0a4-5c44-4568-ab1e-9480daf8fb80', '96dbaafc-7368-49ca-9e72-4e390d25011b', '517d7092-c3e8-4aeb-aa4a-b6f466559228', 1, 250000, 150000, 'Khách thân thiết xin giảm 40 %', false, true, NULL);
INSERT INTO public.request_line VALUES ('3d6ac1c0-ca1f-45c4-82c0-19faafdb02ce', '2d489570-e1e6-47dd-85b3-b640cde42e98', 'dee048ce-3897-4e23-8cfb-2e64d3d6139c', 1, 220000, 220000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('0441fdef-abf5-4e06-80c0-74a9acee8d04', '6746982d-822b-48c9-b866-fb6973b83413', '8ccb6600-2367-4a17-b3dc-7b2e9da44948', 1, 250000, 250000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('cf99cf5f-3211-44fd-b1be-1e5d54978ca6', '6746982d-822b-48c9-b866-fb6973b83413', 'b8472d5e-0ef0-468c-9b24-29b6ace4b37a', 1, 200000, 200000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('903504be-d8b6-4734-b6a7-8d9fe9f40cd3', '6746982d-822b-48c9-b866-fb6973b83413', '34e57e34-5241-4098-b3e8-6ee6f65bc43d', 1, 200000, 200000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('b0488d96-425b-4a50-bd20-095c1b510384', '6746982d-822b-48c9-b866-fb6973b83413', 'f2c7fe7b-f79c-4dbc-917e-3dabbdb8f808', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('425be236-7ba7-4852-8299-cc488dde04b7', '6746982d-822b-48c9-b866-fb6973b83413', '724c8a81-8e5b-4c6d-8822-790958afc3fd', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('8f07e2d8-855d-4f06-8849-4464bf894e06', 'd22a8cb5-9187-4841-ac92-d2e52723079c', 'd8caa041-4b65-4318-a520-9f87a507fb2c', 1, 250000, 250000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('76819ef5-a960-488f-8936-918bad1eb897', 'd22a8cb5-9187-4841-ac92-d2e52723079c', 'a80153c4-caf6-4139-8eeb-0ff162bd96c1', 1, 200000, 200000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('5376c928-9304-4d85-8ee4-91e03a349f97', 'd22a8cb5-9187-4841-ac92-d2e52723079c', '4ecc9c8e-f5fe-44c9-b560-75d2dc5428f1', 1, 150000, 150000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('69b15229-0b71-4977-8218-cd2b94a6741e', 'd22a8cb5-9187-4841-ac92-d2e52723079c', 'ffc7c454-ca0d-43d3-9aaa-e8e0c8f90249', 1, 400000, 400000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('50933eab-2bd8-400f-8401-e8fc9b7582b5', 'd22a8cb5-9187-4841-ac92-d2e52723079c', 'd082c0fe-bc4b-4cc0-aa6c-5e050d7b27ab', 1, 750000, 750000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('8a931b0e-6d56-4129-aa8d-9c7810dd5161', 'd22a8cb5-9187-4841-ac92-d2e52723079c', 'b9dce39f-72a4-4a6a-88e8-876a784569cf', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('16fea13c-ecf5-4ef1-88cb-4f180333939d', 'd22a8cb5-9187-4841-ac92-d2e52723079c', 'aab9608a-fa0f-45dd-8ec0-b98165aff897', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('131bf2a9-5e88-4c85-849d-9602e6d130b0', '7c4874be-bba1-4e8c-a57d-2169de4af60b', '13800ec3-1049-4cc1-9da9-1542bfdec603', 1, 350000, 350000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('d8ceb554-bd40-4675-b13e-2119b92fdc5a', '7c4874be-bba1-4e8c-a57d-2169de4af60b', 'fdf99c5e-9ff4-4414-bf2c-3fe01343fd38', 1, 450000, 450000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('cf7a66f6-97f0-4304-bba2-5e02ca1d6166', '7c4874be-bba1-4e8c-a57d-2169de4af60b', 'd09b8195-4341-4255-a8c5-67882c81b991', 1, 250000, 250000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('de1e71c2-56b5-4e7f-818c-6beaa000ea8e', '7c4874be-bba1-4e8c-a57d-2169de4af60b', 'f89ae42f-5690-4d17-8814-0212784df4b0', 1, 700000, 700000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('1d860dbb-c864-444d-9f7a-8b921c764318', '7c4874be-bba1-4e8c-a57d-2169de4af60b', '09977369-1088-4131-bb09-20407593685e', 1, 460000, 460000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('2040e1c3-dc53-4463-885d-7d2e93f65798', '6de3a798-4fe4-46b4-a323-ad832fcb5078', '6369393c-6cfb-4b46-ac51-21049c3e7d83', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('dcd224d6-0e3f-481a-ab9e-4691a3b21cc4', '6de3a798-4fe4-46b4-a323-ad832fcb5078', '3a23c4db-f9c2-4f26-98a6-c4f6c70f0891', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('00b67600-953d-4889-95a9-b4d588b7fa33', '6de3a798-4fe4-46b4-a323-ad832fcb5078', '79aa7855-b967-470d-b557-73012b0b06ec', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('f08df495-b40a-4dde-b876-d85a4cf69ec5', '6de3a798-4fe4-46b4-a323-ad832fcb5078', '442dab6f-7659-4e2b-875c-5da7721f89cb', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('4e615ebd-56dc-4f16-a3a2-ce2f3e1ee637', '6de3a798-4fe4-46b4-a323-ad832fcb5078', '1f16df1a-1f54-4634-877d-a3b4e6e781d4', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('b74065d9-fecc-478c-aafd-560258d1a65a', '37ca8eb3-7010-4b26-af94-bd50fb41312f', 'fb120040-2085-45e6-b72a-fe29a0533fbc', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('73635bf4-cf65-41ea-a7a9-144f6d369641', '37ca8eb3-7010-4b26-af94-bd50fb41312f', '8a50b777-461e-461a-9867-f6769e560db1', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('8659cec9-98c7-4032-99dd-757741cfee43', '37ca8eb3-7010-4b26-af94-bd50fb41312f', 'baf01f40-0b1b-45e3-9e9a-088058d2cea6', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('736d0ef8-5d91-44bf-b00b-a33a71faf122', '37ca8eb3-7010-4b26-af94-bd50fb41312f', '0f906268-95f4-4cf7-9883-592eead29720', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('db46badc-0bd8-4320-813a-f884b6812893', '37ca8eb3-7010-4b26-af94-bd50fb41312f', '4da07330-0586-4fea-9555-c84779846e0a', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('2a7b2bce-f305-4637-a8b9-b9b07c514845', '37ca8eb3-7010-4b26-af94-bd50fb41312f', '582faeae-9ae0-4229-88d7-73aba7e166fb', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('227b68f2-ce41-4b91-a001-37e3af2ffc93', '37ca8eb3-7010-4b26-af94-bd50fb41312f', 'f8c33d35-b643-413e-b862-22fb7dfc5a7c', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('c48df4ee-b783-410d-be78-9065da9e0a50', '37ca8eb3-7010-4b26-af94-bd50fb41312f', '2dce5409-2069-4721-a529-372c6ebb0318', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('b625db91-6d1f-46ef-87a2-633a568ded94', '37ca8eb3-7010-4b26-af94-bd50fb41312f', '5b7e8e73-a9dc-4711-b837-332c82c5caa9', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('e14daa05-6a50-4394-a455-f6dbc18e52b2', '37ca8eb3-7010-4b26-af94-bd50fb41312f', 'e7f7926a-5259-4b29-b101-4dfacb95e362', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('57d2882f-0bee-4bd8-82c4-c0ae0f3ba493', '37ca8eb3-7010-4b26-af94-bd50fb41312f', '2e0149df-e7b4-4e0a-9713-7ee1409ac3d1', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('1b1ac840-2327-4301-983a-9e51b779c14e', '37ca8eb3-7010-4b26-af94-bd50fb41312f', 'e3d30ffc-f1e6-4685-9db9-ad7fbe37964a', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('65d2886a-6c3c-455c-a098-a6326d130d3c', 'db01889c-0fde-4391-8271-471f758c4e7e', '6369393c-6cfb-4b46-ac51-21049c3e7d83', 1, NULL, 300000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('c80d1f5f-6876-4902-843f-902b1759aade', 'ad0389ca-2cd0-47b7-9bac-b33465676759', 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 1, 120000, 120000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('b4cedfe1-32a2-47ed-af24-2765ae483ce7', 'f3771053-e68c-4873-a94b-b7be5b408a9b', 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 1, 120000, 120000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('ae506cf5-b330-498c-9d02-d0e6d3fb130f', 'a74733aa-aa80-40a8-aeeb-f281204b0d91', 'dee048ce-3897-4e23-8cfb-2e64d3d6139c', 1, 220000, 220000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('e5b22cc1-6359-4891-b1f9-467e28967a46', 'a74733aa-aa80-40a8-aeeb-f281204b0d91', 'bb2ed50c-c953-470e-9c91-c8baaa9a0303', 1, 100000, 100000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('0c83804d-8236-44ab-8398-50119fa3ff80', '30db27d9-f6ba-4be4-8aea-428e038e66ed', 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 1, 120000, 120000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('9099e020-dc47-4741-acd6-b587cefaa904', '30db27d9-f6ba-4be4-8aea-428e038e66ed', 'a1118b95-7faf-4b40-90a3-63d65ad9bd1e', 1, 800000, 800000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('86c8474f-68db-47f9-aea4-5aeaecbd482e', '6b453f08-723d-4a52-92b3-9fd5b9de01d2', 'dee048ce-3897-4e23-8cfb-2e64d3d6139c', 1, 220000, 220000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('87d808f8-f8d9-4bc7-8ebd-8699f29caae0', '9d6222b4-50d7-41da-99c9-c80ae65fa078', 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 1, 120000, 120000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('48900b3d-3d5e-47fa-aba0-84f920ce0bb7', 'fdbb703c-99e2-4807-bbb5-497e0cbf59c6', '402638b6-c7cb-40d7-a367-4f458e544328', 1, 1200000, 1200000, NULL, true, false, NULL);
INSERT INTO public.request_line VALUES ('c77d9b38-98e1-4ee1-b166-b0cc8fe06346', 'fdbb703c-99e2-4807-bbb5-497e0cbf59c6', '7f365fbd-9e9b-433b-8bac-20b7c1825a49', 1, 1200000, 1200000, NULL, true, false, NULL);
INSERT INTO public.request_line VALUES ('b108c5fd-797a-4e8d-8fe5-1cfbfbe2ffcd', 'fdbb703c-99e2-4807-bbb5-497e0cbf59c6', '2a6ddc90-f484-40f8-b69b-a89de0db9e2d', 1, 5000000, 5000000, NULL, true, false, NULL);
INSERT INTO public.request_line VALUES ('12a56e41-4955-4b7d-a27c-7752d9bd1964', 'ea45be9e-d9b6-455f-8950-de2b1131ae09', '2bc789e3-74ca-4c2a-bc8e-5af1f93bdebb', 1, 200000, 200000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('c69b65b9-c4f0-40be-ac5c-e4c6f676539e', '08e6d3c0-ac98-4d14-94a3-b787b11f6802', 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 1, 120000, 120000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('8fe713cc-b51c-40e5-9b5f-66c05b2cb722', '7155d015-59af-4bc8-b298-8f14efab257c', '517d7092-c3e8-4aeb-aa4a-b6f466559228', 1, 250000, 250000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('af146f97-1183-4488-a039-229cca887d2c', '1c327701-5d10-4375-8b48-7d3c52962f1f', 'dee048ce-3897-4e23-8cfb-2e64d3d6139c', 1, 220000, 220000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('34482d77-af7b-4154-b97d-d8a28643f275', '1c327701-5d10-4375-8b48-7d3c52962f1f', 'bb2ed50c-c953-470e-9c91-c8baaa9a0303', 1, 100000, 100000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('05636e23-3ac6-4f24-8fca-b39ffa857300', 'e572a0cb-28d9-4fd3-9be7-a006fdd6482a', 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 1, 120000, 120000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('7fa7f326-f274-4108-8e4f-0084092d2a46', 'e572a0cb-28d9-4fd3-9be7-a006fdd6482a', 'a1118b95-7faf-4b40-90a3-63d65ad9bd1e', 1, 800000, 800000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('f885bc33-a6ea-4ab8-8b81-bdf6cc0403fe', '2d19723d-be75-459a-9996-140ed1833734', 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 1, 120000, 120000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('6525e749-cfa4-4e81-943a-7f5caecde0ce', '2d19723d-be75-459a-9996-140ed1833734', 'a1118b95-7faf-4b40-90a3-63d65ad9bd1e', 1, 800000, 800000, NULL, false, false, NULL);
INSERT INTO public.request_line VALUES ('fe515424-88d4-43cc-92e5-0183bb59e380', 'e7c8383f-0235-4769-8e1e-99dddba3e915', 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 1, 120000, 120000, NULL, false, false, NULL);


--
-- Data for Name: role; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.role VALUES ('9db9a276-eb3b-4b3c-8573-d760c5dc119b', 'quan_tri', 'Quản trị hệ thống', 'Quản lý người dùng, vai trò, nhật ký', false, true, '2026-11-26 12:35:06.396', '2026-11-27 05:22:40.325');
INSERT INTO public.role VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'giam_doc', 'Giám đốc', 'Duyệt phát hành phiếu, duyệt cấu hình', false, true, '2026-11-26 12:35:06.403', '2026-11-27 05:22:40.325');
INSERT INTO public.role VALUES ('f6a16d78-f9b9-448d-8a85-dca3a6e188cb', 'truong_phong', 'Trưởng phòng', 'Phân công, soát xét', false, true, '2026-11-26 12:35:06.406', '2026-11-27 05:22:40.325');
INSERT INTO public.role VALUES ('4cf47e9d-5bec-4cf9-b9f0-700e1ebd3bbf', 'thu_nghiem_vien', 'Thử nghiệm viên', 'Nhập số liệu thử nghiệm của mình', false, true, '2026-11-26 12:35:06.408', '2026-11-27 05:22:40.325');
INSERT INTO public.role VALUES ('0e5c49a4-c1cc-4853-977d-bdaf5166f650', 'tiep_nhan', 'Tiếp nhận mẫu', 'Tạo phiếu yêu cầu, nhận mẫu, trả kết quả', false, true, '2026-11-26 12:35:06.41', '2026-11-27 05:22:40.325');
INSERT INTO public.role VALUES ('a1ad4a1c-a459-4960-b717-de32f5270ada', 'ke_toan', 'Kế toán', 'Đơn giá, thu tiền, công nợ', false, true, '2026-11-26 12:35:06.412', '2026-11-27 05:22:40.325');
INSERT INTO public.role VALUES ('3f348b8e-f4c3-4556-aa9b-f6cffa7aed13', 'ql_ky_thuat', 'Quản lý kỹ thuật', 'Cấu hình phép thử, xác minh tiêu chuẩn', false, true, '2026-11-26 12:35:06.416', '2026-11-27 05:22:40.325');
INSERT INTO public.role VALUES ('9cc52dee-2111-4a16-84b5-5be030255160', 'chi_xem', 'Chỉ xem', 'Xem danh mục', false, true, '2026-11-26 12:35:06.418', '2026-11-27 05:22:40.325');
INSERT INTO public.role VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'toan_quyen', 'Toàn quyền (demo)', 'Chỉ dùng trên máy thử – xem mọi màn hình', false, false, '2026-11-27 05:35:10.191', '2026-11-27 05:35:10.191');


--
-- Data for Name: role_permission; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.role_permission VALUES ('9db9a276-eb3b-4b3c-8573-d760c5dc119b', 'he_thong.nguoi_dung');
INSERT INTO public.role_permission VALUES ('9db9a276-eb3b-4b3c-8573-d760c5dc119b', 'he_thong.vai_tro');
INSERT INTO public.role_permission VALUES ('9db9a276-eb3b-4b3c-8573-d760c5dc119b', 'he_thong.uy_quyen');
INSERT INTO public.role_permission VALUES ('9db9a276-eb3b-4b3c-8573-d760c5dc119b', 'he_thong.nhat_ky');
INSERT INTO public.role_permission VALUES ('9db9a276-eb3b-4b3c-8573-d760c5dc119b', 'danh_muc.khach_hang');
INSERT INTO public.role_permission VALUES ('9db9a276-eb3b-4b3c-8573-d760c5dc119b', 'danh_muc.khach_hang.xem');
INSERT INTO public.role_permission VALUES ('9db9a276-eb3b-4b3c-8573-d760c5dc119b', 'danh_muc.thiet_bi');
INSERT INTO public.role_permission VALUES ('9db9a276-eb3b-4b3c-8573-d760c5dc119b', 'danh_muc.thiet_bi.xem');
INSERT INTO public.role_permission VALUES ('9db9a276-eb3b-4b3c-8573-d760c5dc119b', 'danh_muc.chi_tieu');
INSERT INTO public.role_permission VALUES ('9db9a276-eb3b-4b3c-8573-d760c5dc119b', 'danh_muc.chi_tieu.xem');
INSERT INTO public.role_permission VALUES ('9db9a276-eb3b-4b3c-8573-d760c5dc119b', 'chat_luong.bao_khong_phu_hop');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'he_thong.uy_quyen');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'he_thong.nhat_ky');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'danh_muc.khach_hang');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'danh_muc.khach_hang.xem');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'danh_muc.thiet_bi');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'danh_muc.thiet_bi.xem');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'danh_muc.chi_tieu');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'danh_muc.chi_tieu.xem');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'tiep_nhan.tao');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'tiep_nhan.sua_gia');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'thu_nghiem.phan_cong');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'thu_nghiem.thue_ngoai');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'ket_qua.soat_xet');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'ket_qua.duyet');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'ket_qua.ban_thay_the');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'cau_hinh.xem');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'cau_hinh.duyet');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'tai_chinh.cong_no');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'tai_chinh.gia_thi_truong');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'chat_luong.bao_khong_phu_hop');
INSERT INTO public.role_permission VALUES ('f6a16d78-f9b9-448d-8a85-dca3a6e188cb', 'danh_muc.khach_hang');
INSERT INTO public.role_permission VALUES ('f6a16d78-f9b9-448d-8a85-dca3a6e188cb', 'danh_muc.khach_hang.xem');
INSERT INTO public.role_permission VALUES ('f6a16d78-f9b9-448d-8a85-dca3a6e188cb', 'danh_muc.thiet_bi');
INSERT INTO public.role_permission VALUES ('f6a16d78-f9b9-448d-8a85-dca3a6e188cb', 'danh_muc.thiet_bi.xem');
INSERT INTO public.role_permission VALUES ('f6a16d78-f9b9-448d-8a85-dca3a6e188cb', 'danh_muc.chi_tieu.xem');
INSERT INTO public.role_permission VALUES ('f6a16d78-f9b9-448d-8a85-dca3a6e188cb', 'tiep_nhan.tao');
INSERT INTO public.role_permission VALUES ('f6a16d78-f9b9-448d-8a85-dca3a6e188cb', 'thu_nghiem.phan_cong');
INSERT INTO public.role_permission VALUES ('f6a16d78-f9b9-448d-8a85-dca3a6e188cb', 'thu_nghiem.nhap');
INSERT INTO public.role_permission VALUES ('f6a16d78-f9b9-448d-8a85-dca3a6e188cb', 'thu_nghiem.moi_truong');
INSERT INTO public.role_permission VALUES ('f6a16d78-f9b9-448d-8a85-dca3a6e188cb', 'thu_nghiem.thue_ngoai');
INSERT INTO public.role_permission VALUES ('f6a16d78-f9b9-448d-8a85-dca3a6e188cb', 'ket_qua.soat_xet');
INSERT INTO public.role_permission VALUES ('f6a16d78-f9b9-448d-8a85-dca3a6e188cb', 'cau_hinh.xem');
INSERT INTO public.role_permission VALUES ('f6a16d78-f9b9-448d-8a85-dca3a6e188cb', 'chat_luong.bao_khong_phu_hop');
INSERT INTO public.role_permission VALUES ('4cf47e9d-5bec-4cf9-b9f0-700e1ebd3bbf', 'danh_muc.thiet_bi.xem');
INSERT INTO public.role_permission VALUES ('4cf47e9d-5bec-4cf9-b9f0-700e1ebd3bbf', 'thu_nghiem.nhap');
INSERT INTO public.role_permission VALUES ('4cf47e9d-5bec-4cf9-b9f0-700e1ebd3bbf', 'thu_nghiem.moi_truong');
INSERT INTO public.role_permission VALUES ('4cf47e9d-5bec-4cf9-b9f0-700e1ebd3bbf', 'chat_luong.bao_khong_phu_hop');
INSERT INTO public.role_permission VALUES ('0e5c49a4-c1cc-4853-977d-bdaf5166f650', 'danh_muc.khach_hang');
INSERT INTO public.role_permission VALUES ('0e5c49a4-c1cc-4853-977d-bdaf5166f650', 'danh_muc.khach_hang.xem');
INSERT INTO public.role_permission VALUES ('0e5c49a4-c1cc-4853-977d-bdaf5166f650', 'danh_muc.chi_tieu.xem');
INSERT INTO public.role_permission VALUES ('0e5c49a4-c1cc-4853-977d-bdaf5166f650', 'tiep_nhan.tao');
INSERT INTO public.role_permission VALUES ('0e5c49a4-c1cc-4853-977d-bdaf5166f650', 'tiep_nhan.sua_gia');
INSERT INTO public.role_permission VALUES ('0e5c49a4-c1cc-4853-977d-bdaf5166f650', 'tai_chinh.cong_no');
INSERT INTO public.role_permission VALUES ('0e5c49a4-c1cc-4853-977d-bdaf5166f650', 'chat_luong.bao_khong_phu_hop');
INSERT INTO public.role_permission VALUES ('a1ad4a1c-a459-4960-b717-de32f5270ada', 'danh_muc.khach_hang');
INSERT INTO public.role_permission VALUES ('a1ad4a1c-a459-4960-b717-de32f5270ada', 'danh_muc.khach_hang.xem');
INSERT INTO public.role_permission VALUES ('a1ad4a1c-a459-4960-b717-de32f5270ada', 'danh_muc.chi_tieu');
INSERT INTO public.role_permission VALUES ('a1ad4a1c-a459-4960-b717-de32f5270ada', 'danh_muc.chi_tieu.xem');
INSERT INTO public.role_permission VALUES ('a1ad4a1c-a459-4960-b717-de32f5270ada', 'tiep_nhan.sua_gia');
INSERT INTO public.role_permission VALUES ('a1ad4a1c-a459-4960-b717-de32f5270ada', 'tai_chinh.cong_no');
INSERT INTO public.role_permission VALUES ('a1ad4a1c-a459-4960-b717-de32f5270ada', 'tai_chinh.gia_thi_truong');
INSERT INTO public.role_permission VALUES ('3f348b8e-f4c3-4556-aa9b-f6cffa7aed13', 'danh_muc.thiet_bi');
INSERT INTO public.role_permission VALUES ('3f348b8e-f4c3-4556-aa9b-f6cffa7aed13', 'danh_muc.thiet_bi.xem');
INSERT INTO public.role_permission VALUES ('3f348b8e-f4c3-4556-aa9b-f6cffa7aed13', 'danh_muc.chi_tieu.xem');
INSERT INTO public.role_permission VALUES ('3f348b8e-f4c3-4556-aa9b-f6cffa7aed13', 'thu_nghiem.thue_ngoai');
INSERT INTO public.role_permission VALUES ('3f348b8e-f4c3-4556-aa9b-f6cffa7aed13', 'cau_hinh.xem');
INSERT INTO public.role_permission VALUES ('3f348b8e-f4c3-4556-aa9b-f6cffa7aed13', 'cau_hinh.sua_bang');
INSERT INTO public.role_permission VALUES ('3f348b8e-f4c3-4556-aa9b-f6cffa7aed13', 'chat_luong.bao_khong_phu_hop');
INSERT INTO public.role_permission VALUES ('9cc52dee-2111-4a16-84b5-5be030255160', 'danh_muc.khach_hang.xem');
INSERT INTO public.role_permission VALUES ('9cc52dee-2111-4a16-84b5-5be030255160', 'danh_muc.thiet_bi.xem');
INSERT INTO public.role_permission VALUES ('9cc52dee-2111-4a16-84b5-5be030255160', 'danh_muc.chi_tieu.xem');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'he_thong.nguoi_dung');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'he_thong.vai_tro');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'he_thong.uy_quyen');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'he_thong.nhat_ky');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'danh_muc.khach_hang.xem');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'danh_muc.khach_hang');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'danh_muc.thiet_bi.xem');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'danh_muc.thiet_bi');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'danh_muc.chi_tieu.xem');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'danh_muc.chi_tieu');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'tiep_nhan.tao');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'tiep_nhan.sua_gia');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'thu_nghiem.phan_cong');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'thu_nghiem.nhap');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'thu_nghiem.moi_truong');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'thu_nghiem.thue_ngoai');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'ket_qua.soat_xet');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'ket_qua.duyet');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'ket_qua.ban_thay_the');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'cau_hinh.xem');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'cau_hinh.sua_bang');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'cau_hinh.duyet');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'tai_chinh.cong_no');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'tai_chinh.gia_thi_truong');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'chat_luong.bao_khong_phu_hop');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'thu_nghiem.tam_dung');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'ket_qua.phat_hanh_tung_phan');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'ket_qua.cap_lam_tron');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'ket_qua.cach_kiem');
INSERT INTO public.role_permission VALUES ('cace681d-e480-4a77-9b9d-b8545b274d7b', 'chat_luong.hau_kiem');
INSERT INTO public.role_permission VALUES ('f6a16d78-f9b9-448d-8a85-dca3a6e188cb', 'thu_nghiem.tam_dung');
INSERT INTO public.role_permission VALUES ('0e5c49a4-c1cc-4853-977d-bdaf5166f650', 'thu_nghiem.tam_dung');
INSERT INTO public.role_permission VALUES ('3f348b8e-f4c3-4556-aa9b-f6cffa7aed13', 'thu_nghiem.tam_dung');
INSERT INTO public.role_permission VALUES ('3f348b8e-f4c3-4556-aa9b-f6cffa7aed13', 'chat_luong.hau_kiem');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'thu_nghiem.tam_dung');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'ket_qua.phat_hanh_tung_phan');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'ket_qua.cap_lam_tron');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'ket_qua.cach_kiem');
INSERT INTO public.role_permission VALUES ('514fee30-a575-4a2f-be28-4940fd4eeedb', 'chat_luong.hau_kiem');


--
-- Data for Name: room; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.room VALUES ('04c35d88-f245-4959-933c-21d6abb2b20a', 'PTN1', 'Phòng thí nghiệm 1', 25, 29, 60, 75, true);


--
-- Data for Name: sample; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.sample VALUES ('fcf9d8fd-a901-43cd-9052-7890a50b1aaf', 'M26-000001', 'f4391a1d-f0cc-41e7-9371-e494580cb4de', 1, 'Gạch đất sét nung 6 lỗ 200x75x115 M75', '{"mac": 7.5}', NULL, NULL, '13962GC', 20, 20, NULL, 'dang_thuc_hien', NULL, '2026-11-26 14:23:22.212', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('975e919f-3dff-4516-a7f6-f9ef0712cd4c', 'M26-000002', 'f4391a1d-f0cc-41e7-9371-e494580cb4de', 2, 'Gạch đất sét nung 6 lỗ 200x90x130 M50', '{"mac": 5}', NULL, NULL, '13964GC', 15, 20, NULL, 'dang_thuc_hien', NULL, '2026-11-26 14:23:22.212', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('9903cb61-de00-47d5-9d02-ae8d84070793', 'M26-000003', 'f4391a1d-f0cc-41e7-9371-e494580cb4de', 3, 'Gạch đặc 215x96x56 M75', '{"mac": 5}', NULL, NULL, '15037GC', 8, 20, NULL, 'dang_thuc_hien', NULL, '2026-11-26 14:23:22.212', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('26d4343c-5492-446e-b476-e3f3b64be0ce', 'M26-000008', '0295f32b-f2b6-4d7b-badc-c284a7165742', 1, 'Gạch đặc M75 lô A', '{"mac": 7.5}', NULL, NULL, 'T-901', 30, 20, NULL, 'dang_thuc_hien', NULL, '2026-11-28 10:16:21.911', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('e00e0a25-381a-4774-bf20-e845543cf3d8', 'M26-000009', '0295f32b-f2b6-4d7b-badc-c284a7165742', 2, 'Gạch đặc M75 lô B', '{"mac": 7.5}', NULL, NULL, NULL, 30, 20, NULL, 'dang_thuc_hien', NULL, '2026-11-28 10:16:21.911', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('94a68c0f-66bd-44e2-b007-cb924390308b', 'M26-000005', '918f685c-5aba-456e-8299-6b72732fd8bd', 1, 'S36 – Gạch một người làm trọn', '{"mac": 7.5}', NULL, NULL, NULL, 20, 10, NULL, 'da_tra', '2026-12-27', '2026-11-27 09:12:06.798', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('da1a266e-4e18-4ebb-a189-82c38efddde6', 'M26-000006', '1f5514ea-d313-4558-9e68-84736712eab5', 1, 'Gạch đất sét nung 2 lỗ M75', '{"mac": 7.5}', NULL, NULL, NULL, 20, 20, NULL, 'dang_thuc_hien', NULL, '2026-11-28 00:14:13.065', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('beee68ba-2b06-4c69-afc4-04cccd7ae1c1', 'M26-000007', '1f5514ea-d313-4558-9e68-84736712eab5', 2, 'Gạch đất sét nung 6 lỗ M75', '{"mac": 7.5}', NULL, NULL, NULL, 20, 20, NULL, 'phat_hanh_mot_phan', '2026-12-28', '2026-11-28 00:14:13.065', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('19be4fb6-fd24-403f-9225-55a8b96cf40b', 'M26-000004', '53e4c778-9518-44e7-b6b5-c0d29eb82dca', 1, 'S11 – Gạch thử phát hành từng phần', '{"mac": 7.5}', NULL, NULL, NULL, 20, 10, NULL, 'da_tra', '2026-12-27', '2026-11-27 09:12:06.615', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('06570649-4b6c-4bba-86a7-488c4d2adbb7', 'M26-000010', '270b7482-ebcc-4f83-82c3-0d302c4646f5', 1, 'Gạch đất sét nung 2 lỗ M75 (thử Đợt 4)', '{"mac": 7.5}', NULL, NULL, NULL, 20, 20, NULL, 'da_tiep_nhan', NULL, '2026-12-02 03:46:29.45', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('1b5c66b9-c1de-496f-b0fe-835413f9ec98', NULL, 'a9d590c6-865c-41ab-a051-3413178ef01e', 1, 'Bê tông B25 – tổ mẫu 1 (28 ngày)', '{}', NULL, NULL, NULL, 3, NULL, 'Nguyên vẹn', 'nhap', NULL, '2026-12-02 05:51:25.901', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('fea6cf6d-4b34-4efe-b53c-0c7322cd64f3', NULL, 'a9d590c6-865c-41ab-a051-3413178ef01e', 2, 'Bê tông B25 – tổ mẫu 2 (28 ngày)', '{}', NULL, NULL, NULL, 3, NULL, 'Nguyên vẹn', 'nhap', NULL, '2026-12-02 05:51:25.901', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('e13182c5-a20c-4815-a97b-13bccc71f2fc', NULL, '96dbaafc-7368-49ca-9e72-4e390d25011b', 1, 'Gạch đặc đất sét nung M100', '{}', NULL, NULL, NULL, 20, NULL, 'Nguyên vẹn', 'nhap', NULL, '2026-12-02 05:51:25.968', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('9b5d5b2d-96ce-40d9-a4ee-40aade28923e', 'M26-000011', '2d489570-e1e6-47dd-85b3-b640cde42e98', 1, 'Thép D16 CB400-V', '{}', NULL, NULL, NULL, 3, NULL, 'Nguyên vẹn', 'huy', NULL, '2026-12-02 05:51:26.046', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('b34fee5b-14b1-48b8-8747-91cb87c387c4', 'M26-000012', '6746982d-822b-48c9-b866-fb6973b83413', 1, 'Cát nghiền mô đun nhỏ', '{"loai_cat": "nghien_min", "muc_dich": "thong_thuong", "muc_dich_cat": "bt_den_B30"}', NULL, NULL, NULL, 20, NULL, 'Nguyên vẹn', 'cho_soat_xet', NULL, '2026-12-02 05:51:26.428', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('03af750a-82f1-4157-8170-9f47b428be30', 'M26-000013', 'd22a8cb5-9187-4841-ac92-d2e52723079c', 1, 'Đá dăm 5-10', '{"loai": "da_dam", "cap_bt": "tren_B30", "co_hat": "5-10", "muc_dich": "ung_suat_truoc", "loai_da_goc": "tram_tich"}', NULL, NULL, NULL, 60, 31.05, 'Nguyên vẹn', 'dang_thuc_hien', NULL, '2026-12-02 05:51:26.653', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('ad9f5986-376d-453b-b4ae-0fde4623cff3', 'M26-000014', '7c4874be-bba1-4e8c-a57d-2169de4af60b', 1, 'Gạch bê tông rỗng M5', '{"mac": 5, "cao_dn": 95, "rong_dn": 135, "xay_trat": "co_trat"}', NULL, NULL, NULL, 20, 13, 'Nguyên vẹn', 'cho_soat_xet', NULL, '2026-12-02 05:51:26.871', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('1f2a3d21-0360-46d7-8d4e-744f5cdd13f6', 'M26-000015', '6de3a798-4fe4-46b4-a323-ad832fcb5078', 1, 'Keo dán gạch C2', '{"dac_tinh": "thuong", "loai_keo": "C2"}', NULL, NULL, NULL, 25, NULL, 'Nguyên vẹn', 'cho_duyet', NULL, '2026-12-02 05:51:30.205', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('400c2c31-be03-4ef5-9e5d-cca60594601b', 'M26-000016', '37ca8eb3-7010-4b26-af94-bd50fb41312f', 1, 'Ống nhựa xoắn HDPE D195/150', '{"dn": 195}', NULL, NULL, NULL, 10, NULL, 'Nguyên vẹn', 'cho_duyet', NULL, '2026-12-02 05:51:31.488', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('f8d13268-0bf8-46e6-9cf8-74c3a4ccf32a', 'M26-000017', 'db01889c-0fde-4391-8271-471f758c4e7e', 1, 'Keo dán gạch C2 – lô 2', '{"dac_tinh": "thuong", "loai_keo": "C2"}', NULL, NULL, NULL, 25, NULL, 'Nguyên vẹn', 'dang_thuc_hien', NULL, '2026-12-02 05:51:33.782', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('7e9d5de3-c384-4c9f-b24e-82d793336410', 'M26-000018', 'ad0389ca-2cd0-47b7-9bac-b33465676759', 1, 'Bê tông B25 – tổ mẫu 1 (28 ngày)', '{}', NULL, NULL, NULL, 3, NULL, 'Nguyên vẹn', 'da_tiep_nhan', NULL, '2026-12-02 05:51:34.172', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('45a8e203-3b43-4772-85e9-a2484689b72d', 'M26-000019', 'ad0389ca-2cd0-47b7-9bac-b33465676759', 2, 'Bê tông B25 – tổ mẫu 2 (28 ngày)', '{}', NULL, NULL, NULL, 3, NULL, 'Nguyên vẹn', 'da_tiep_nhan', NULL, '2026-12-02 05:51:34.172', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('0deba3f7-58ea-4f6c-933e-191e876c5210', 'M26-000020', 'f3771053-e68c-4873-a94b-b7be5b408a9b', 1, 'Bê tông B25 – tổ mẫu 3 (28 ngày)', '{}', NULL, NULL, NULL, 3, NULL, 'Nguyên vẹn', 'da_tiep_nhan', NULL, '2026-12-02 05:51:34.35', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('fdd32226-feea-46bc-b304-cae8717c4f1c', 'M26-000021', 'a74733aa-aa80-40a8-aeeb-f281204b0d91', 1, 'Thép D12 CB300-V', '{}', NULL, NULL, NULL, 3, NULL, 'Nguyên vẹn', 'da_tiep_nhan', NULL, '2026-12-02 05:51:34.533', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('d4ee8750-88d6-4f3e-803a-d369155ce09d', 'M26-000022', '30db27d9-f6ba-4be4-8aea-428e038e66ed', 1, 'Bê tông B25 – tổ mẫu 4 (28 ngày)', '{}', NULL, NULL, NULL, 3, NULL, 'Nguyên vẹn', 'da_tiep_nhan', NULL, '2026-12-02 05:51:34.684', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('934d7405-f00c-49c4-8722-70d5a60c8f2f', 'M26-000023', '6b453f08-723d-4a52-92b3-9fd5b9de01d2', 1, 'Thép D18 CB400-V', '{}', NULL, NULL, NULL, 3, NULL, 'Nguyên vẹn', 'dang_thuc_hien', NULL, '2026-12-02 05:51:34.882', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('cf487372-8c55-4788-90f5-93f751090b90', 'M26-000024', '9d6222b4-50d7-41da-99c9-c80ae65fa078', 1, 'Bê tông B25 – tổ mẫu 5 (28 ngày)', '{}', NULL, NULL, NULL, 3, NULL, 'Nguyên vẹn', 'dang_thuc_hien', NULL, '2026-12-02 05:51:35.177', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('ae65f5b0-32ba-4e2e-9be2-802df15b742d', 'M26-000025', 'fdbb703c-99e2-4807-bbb5-497e0cbf59c6', 1, 'Đá gốc granit', '{}', NULL, NULL, NULL, 40, 0, 'Nguyên vẹn', 'dang_thuc_hien', NULL, '2026-12-02 05:51:35.403', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('8bf57552-4c46-45c7-b3a2-1caf1e4fed9c', 'M26-000026', 'ea45be9e-d9b6-455f-8950-de2b1131ae09', 1, 'Gạch đặc M75 – lô 1', '{}', NULL, NULL, NULL, 20, 0, 'Nguyên vẹn', 'da_tiep_nhan', NULL, '2026-12-02 05:51:35.671', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('15656d2a-316d-4406-8e51-ff5cb9f22b02', 'M26-000027', 'ea45be9e-d9b6-455f-8950-de2b1131ae09', 2, 'Gạch đặc M75 – lô 2', '{}', NULL, NULL, NULL, 20, 0, 'Nguyên vẹn', 'huy', NULL, '2026-12-02 05:51:35.671', NULL, NULL, NULL, NULL, 'Khách gửi nhầm lô', NULL);
INSERT INTO public.sample VALUES ('62ccff62-a8cb-40c8-8e4e-87d2f4f2bf85', 'M26-000028', '08e6d3c0-ac98-4d14-94a3-b787b11f6802', 1, 'Bê tông B25 – tổ mẫu 6 (28 ngày)', '{}', NULL, NULL, NULL, 3, NULL, 'Nguyên vẹn', 'cho_duyet', NULL, '2026-12-02 05:51:35.888', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('07d4bf20-b254-4296-b597-ffa013f2e617', 'M26-000029', '08e6d3c0-ac98-4d14-94a3-b787b11f6802', 2, 'Bê tông B25 – tổ mẫu 7 (28 ngày)', '{}', NULL, NULL, NULL, 3, NULL, 'Nguyên vẹn', 'cho_duyet', NULL, '2026-12-02 05:51:35.888', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('eea6381a-8ca2-40af-ac33-93255a0fd51a', 'M26-000030', '7155d015-59af-4bc8-b298-8f14efab257c', 1, 'Gạch đặc đất sét nung M100 – lô A', '{}', NULL, NULL, NULL, 20, 10, 'Nguyên vẹn', 'da_tra', '2027-01-01', '2026-12-02 05:51:36.469', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('9aefc8ed-cdb5-4e6f-b61b-d6816938cfa1', 'M26-000031', '7155d015-59af-4bc8-b298-8f14efab257c', 2, 'Gạch đặc đất sét nung M100 – lô B', '{}', NULL, NULL, NULL, 20, 10, 'Nguyên vẹn', 'da_tra', '2027-01-01', '2026-12-02 05:51:36.469', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('6d338dee-9764-4693-8d6f-751ac80a8249', 'M26-000032', '1c327701-5d10-4375-8b48-7d3c52962f1f', 1, 'Thép D14 CB400-V', '{}', NULL, NULL, NULL, 3, NULL, 'Nguyên vẹn', 'da_phat_hanh', '2027-01-01', '2026-12-02 05:51:39.768', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('411eede6-9eb7-4d72-9a4c-a5582955f4a7', 'M26-000033', 'e572a0cb-28d9-4fd3-9be7-a006fdd6482a', 1, 'Bê tông B25 – tổ mẫu 8 (28 ngày)', '{}', NULL, NULL, NULL, 3, NULL, 'Nguyên vẹn', 'da_tra', '2027-01-01', '2026-12-02 05:51:40.764', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('51de7f4a-d9ad-4d0b-897b-0c76402374c1', 'M26-000034', '2d19723d-be75-459a-9996-140ed1833734', 1, 'Bê tông B25 – tổ mẫu 9 (28 ngày)', '{}', NULL, NULL, NULL, 3, NULL, 'Nguyên vẹn', 'phat_hanh_mot_phan', '2027-01-01', '2026-12-02 05:51:42.391', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.sample VALUES ('851ff054-bc70-48b9-816f-bba224d6d6a1', 'M26-000035', 'e7c8383f-0235-4769-8e1e-99dddba3e915', 1, 'Bê tông B25 – tổ mẫu 10 (28 ngày)', '{}', NULL, NULL, NULL, 3, NULL, 'Nguyên vẹn', 'da_tra', '2027-01-01', '2026-12-02 05:51:43.27', NULL, NULL, NULL, NULL, NULL, NULL);


--
-- Data for Name: sample_transfer; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: saved_filter; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: session; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: staff_certificate; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: standard_doc; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.standard_doc VALUES ('1ece19fa-c6f3-42ee-a796-bdbc84a2c745', 'TCVN 6355-1:2009', 'Gạch xây – Phương pháp thử – Phần 1: Xác định kích thước và khuyết tật ngoại quan', 'tcvn', 'hieu_luc', NULL, NULL, '2026-11-26', '2026-11-26 12:35:06.445', '2026-11-26 12:35:06.445');
INSERT INTO public.standard_doc VALUES ('f4b7e0b2-d76a-4263-9df7-cea0446f6020', 'TCVN 6355-2:2009', 'Gạch xây – Phương pháp thử – Phần 2: Xác định cường độ nén', 'tcvn', 'hieu_luc', NULL, NULL, '2026-11-26', '2026-11-26 12:35:06.448', '2026-11-26 12:35:06.448');
INSERT INTO public.standard_doc VALUES ('46e6022f-1d95-4b90-9b37-d3e468d95540', 'TCVN 6355-3:2009', 'Gạch xây – Phương pháp thử – Phần 3: Xác định cường độ uốn', 'tcvn', 'hieu_luc', NULL, NULL, '2026-11-26', '2026-11-26 12:35:06.45', '2026-11-26 12:35:06.45');
INSERT INTO public.standard_doc VALUES ('f62c6ca6-cf85-41c8-9eb3-22d6beea0d4e', 'TCVN 6355-4:2009', 'Gạch xây – Phương pháp thử – Phần 4: Xác định độ hút nước', 'tcvn', 'hieu_luc', NULL, NULL, '2026-11-26', '2026-11-26 12:35:06.451', '2026-11-26 12:35:06.451');
INSERT INTO public.standard_doc VALUES ('ea15a720-3db9-4007-a057-305fbd9b0d83', 'TCVN 91045', 'Phương pháp thử viên xây (theo EN 772) – đang ban hành dần (phần 7, 16, 20 năm 2026)', 'tcvn', 'theo_doi', NULL, 'Khi có phần nén/hút nước có thể thay TCVN 6355', '2026-11-26', '2026-11-26 12:35:06.452', '2026-11-26 12:35:06.452');
INSERT INTO public.standard_doc VALUES ('afafb01d-c686-4b72-95ae-142d36082262', 'TCVN 1450:2009', 'Gạch rỗng đất sét nung', 'tcvn', 'hieu_luc', NULL, NULL, '2026-11-26', '2026-11-26 12:35:06.454', '2026-11-26 12:35:06.454');
INSERT INTO public.standard_doc VALUES ('4cc391bc-6376-4390-9435-5d40d9efd81a', 'TCVN 1451:1998', 'Gạch đặc đất sét nung', 'tcvn', 'hieu_luc', NULL, NULL, '2026-11-26', '2026-11-26 12:35:06.455', '2026-11-26 12:35:06.455');
INSERT INTO public.standard_doc VALUES ('45e1b460-5efe-4a30-a807-b8bae35276b9', 'TCVN 6477:2016', 'Gạch bê tông', 'tcvn', 'hieu_luc', NULL, NULL, '2026-11-26', '2026-11-26 12:35:06.456', '2026-11-26 12:35:06.456');
INSERT INTO public.standard_doc VALUES ('bb67c15a-7401-4315-b3fd-a1e38160f889', 'TCVN 7570:2006', 'Cốt liệu cho bê tông và vữa – Yêu cầu kỹ thuật', 'tcvn', 'hieu_luc', NULL, NULL, '2026-11-26', '2026-11-26 12:35:06.457', '2026-11-26 12:35:06.457');
INSERT INTO public.standard_doc VALUES ('bdc0489b-99d3-4935-974d-1f93da3fbbda', 'TCVN 7572:2006', 'Cốt liệu cho bê tông và vữa – Phương pháp thử (phần 1–20; thêm phần 21, 22:2018)', 'tcvn', 'hieu_luc', NULL, NULL, '2026-11-26', '2026-11-26 12:35:06.459', '2026-11-26 12:35:06.459');
INSERT INTO public.standard_doc VALUES ('d2f3e4c3-61e2-4ec0-ba55-56f3f073cc6e', 'TCVN 9205:2012', 'Cát nghiền cho bê tông và vữa', 'tcvn', 'hieu_luc', NULL, NULL, '2026-11-26', '2026-11-26 12:35:06.46', '2026-11-26 12:35:06.46');
INSERT INTO public.standard_doc VALUES ('5874d82b-b6a4-4339-a429-2f3398a85036', 'TCVN 7899:2008', 'Gạch gốm ốp lát – Vữa, keo chít mạch và dán gạch (phần 1–4)', 'tcvn', 'hieu_luc', NULL, NULL, '2026-11-26', '2026-11-26 12:35:06.461', '2026-11-26 12:35:06.461');
INSERT INTO public.standard_doc VALUES ('fc21173a-4773-4677-aa9a-79843ca49691', 'TCVN 8699:2011', 'Ống nhựa dùng cho tuyến cáp ngầm', 'tcvn', 'hieu_luc', NULL, NULL, '2026-11-26', '2026-11-26 12:35:06.462', '2026-11-26 12:35:06.462');
INSERT INTO public.standard_doc VALUES ('5640ec49-d700-44e6-959d-f2dc040c5276', 'QCVN 16:2023/BXD', 'Quy chuẩn kỹ thuật quốc gia về sản phẩm, hàng hóa vật liệu xây dựng (sửa đổi bởi TT 41/2026; VBHN 138/2026)', 'qcvn', 'hieu_luc', NULL, 'Dự thảo QCVN 16:2026/BXD dự kiến hiệu lực 01/01/2027', '2026-11-26', '2026-11-26 12:35:06.464', '2026-11-26 12:35:06.464');
INSERT INTO public.standard_doc VALUES ('2e2d4a8d-cff2-46d5-81c0-1b351dc47162', 'NĐ 62/2016/NĐ-CP', 'Điều kiện hoạt động thí nghiệm chuyên ngành xây dựng (hợp nhất 54/VBHN-BXD 2026)', 'nghi_dinh', 'hieu_luc', NULL, 'NĐ 14/2026 bỏ mã LAS-XD, chuyển sang tự công bố năng lực', '2026-11-26', '2026-11-26 12:35:06.466', '2026-11-26 12:35:06.466');
INSERT INTO public.standard_doc VALUES ('e3b3cf3a-d283-47a0-8820-c7995864f52e', 'ISO/IEC 17025:2017', 'Yêu cầu chung về năng lực của phòng thử nghiệm và hiệu chuẩn', 'iso', 'hieu_luc', NULL, NULL, '2026-11-26', '2026-11-26 12:35:06.467', '2026-11-26 12:35:06.467');


--
-- Data for Name: subcontract; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.subcontract VALUES ('6d84a6d2-24d9-4bfa-83e3-566982646219', '83c48424-fdfd-40f4-9212-e73cf6869309', '409d2989-5f36-4b73-9479-0fcce32f82a1', '2026-11-29', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.subcontract VALUES ('d34b50e9-0f39-4fce-8e4a-592735cf722f', 'cc0e19f9-7d15-4ee2-adba-487d22cf3206', '409d2989-5f36-4b73-9479-0fcce32f82a1', '2026-11-29', '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '2026-12-02', 'TP-VD-015', '4,2', NULL, NULL, '0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF');


--
-- Data for Name: subcontractor; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.subcontractor VALUES ('409d2989-5f36-4b73-9479-0fcce32f82a1', 'Phòng thí nghiệm thầu phụ 01 (ví dụ)', 'Hóa cốt liệu, thép', NULL, NULL, NULL, NULL, true, '2026-12-02 05:51:35.376');


--
-- Data for Name: test_package; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.test_package VALUES ('5dd2b8a0-d9fd-4070-9bc5-c01365295f6c', 7, 'Gạch xây – nén + uốn + hút nước + kích thước', '["CT-07-01", "CT-07-02", "CT-07-03", "CT-07-04"]', true, '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '2026-12-01 06:14:08.785');


--
-- Data for Name: test_parameter; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.test_parameter VALUES ('de703758-3546-4944-a39e-10ba2a4a2f27', 'CT-01-02', 'd3abfa4a-614c-4320-a3e7-ebf3e9dff399', 2, 'DA.01006', 'Xác định khối lượng riêng của xi măng', 'Mẫu', 'TCVN 13605; T133 (C188)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.492', '2026-11-26 12:35:06.492');
INSERT INTO public.test_parameter VALUES ('ce62917c-e411-4724-9a3e-f3e2cee04673', 'CT-01-03', 'd3abfa4a-614c-4320-a3e7-ebf3e9dff399', 3, 'DA.01003', 'Xác định độ dẻo tiêu chuẩn', 'Mẫu', 'TCVN 6017; T131 (C191)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.499', '2026-11-26 12:35:06.499');
INSERT INTO public.test_parameter VALUES ('3f77e281-5b18-46fd-85ca-bc7a9434247d', 'CT-01-04', 'd3abfa4a-614c-4320-a3e7-ebf3e9dff399', 4, 'DA.01003', 'Xác định thời gian đông kết của xi măng', 'Mẫu', 'TCVN 6017; T131 (C191)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.502', '2026-11-26 12:35:06.502');
INSERT INTO public.test_parameter VALUES ('efd6e766-dd4a-4a90-b5e4-e3fef8d2ee51', 'CT-01-05', 'd3abfa4a-614c-4320-a3e7-ebf3e9dff399', 5, 'DA.01002', 'Xác định độ ổn định thể tích của xi măng', 'Mẫu', 'TCVN 6017', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.506', '2026-11-26 12:35:06.506');
INSERT INTO public.test_parameter VALUES ('e209d137-81c6-4d7d-bf72-c6bf175714e0', 'CT-01-06', 'd3abfa4a-614c-4320-a3e7-ebf3e9dff399', 6, 'DA.01005a', 'Xác định cường độ uốn và nén của xi măng', 'Mẫu', 'TCVN 6016, T105 (C114)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.509', '2026-11-26 12:35:06.509');
INSERT INTO public.test_parameter VALUES ('1147dfd5-9d7c-4784-8782-f21a8ed12da5', 'CT-01-07', 'd3abfa4a-614c-4320-a3e7-ebf3e9dff399', 7, 'DA.01007', 'Xác định độ mịn của xi măng (PP sàng)', 'Mẫu', 'TCVN 13605; T128 (C184)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.511', '2026-11-26 12:35:06.511');
INSERT INTO public.test_parameter VALUES ('169d2052-c3b6-4b89-b9c0-fb72e566d04c', 'CT-01-08', 'd3abfa4a-614c-4320-a3e7-ebf3e9dff399', 8, 'DA.01001', 'Xác định tỷ diện của xi măng (độ mịn Blaine)', 'Mẫu', 'TCVN 13605; C204; T153', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.514', '2026-11-26 12:35:06.514');
INSERT INTO public.test_parameter VALUES ('8ccb6600-2367-4a17-b3dc-7b2e9da44948', 'CT-02-01', '84fa72e7-b21e-471b-9c05-db6ca7d76450', 1, 'DA.03003', 'Xác định thành phần cỡ hạt và mô đun độ lớn', 'Mẫu', 'TCVN 7572-2; T27 (C136)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.517', '2026-11-26 12:35:06.517');
INSERT INTO public.test_parameter VALUES ('d702efd8-b5da-4fa9-bac5-cdf837677830', 'CT-02-02', '84fa72e7-b21e-471b-9c05-db6ca7d76450', 2, 'DA.03001', 'Xác định khối lượng riêng, khối lượng thể tích và độ hút nước', 'Mẫu', 'TCVN 7572-4; T84 (C128)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.52', '2026-11-26 12:35:06.52');
INSERT INTO public.test_parameter VALUES ('447bc433-4028-4cac-817c-77e6f4350ad9', 'CT-02-03', '84fa72e7-b21e-471b-9c05-db6ca7d76450', 3, 'DA.03002', 'Xác định khối lượng thể tích xốp, độ hổng', 'Mẫu', 'TCVN 7572-6; T19 (C29)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.523', '2026-11-26 12:35:06.523');
INSERT INTO public.test_parameter VALUES ('b8472d5e-0ef0-468c-9b24-29b6ace4b37a', 'CT-02-04', '84fa72e7-b21e-471b-9c05-db6ca7d76450', 4, 'DA.03004', 'Xác định hàm lượng bùn, bụi, sét và hàm lượng sét cục', 'Mẫu', 'TCVN 7572-8; T11 (C117)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.525', '2026-11-26 12:35:06.525');
INSERT INTO public.test_parameter VALUES ('34e57e34-5241-4098-b3e8-6ee6f65bc43d', 'CT-02-05', '84fa72e7-b21e-471b-9c05-db6ca7d76450', 5, 'DA.03006', 'Xác định hàm lượng tạp chất hữu cơ', 'Mẫu', 'TCVN 7572-9; T21 (C40)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.528', '2026-11-26 12:35:06.528');
INSERT INTO public.test_parameter VALUES ('0152cd57-140f-4e6e-88d9-5243a063d22e', 'CT-02-06', '84fa72e7-b21e-471b-9c05-db6ca7d76450', 6, 'DA.03007', 'Xác định hàm lượng mica', 'Mẫu', 'TCVN 7572-20', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.531', '2026-11-26 12:35:06.531');
INSERT INTO public.test_parameter VALUES ('e70272b9-9d26-451c-b711-28da68fbef56', 'CT-02-07', '84fa72e7-b21e-471b-9c05-db6ca7d76450', 7, 'DA.03009', 'Xác định độ ẩm', 'Mẫu', 'TCVN 7572-7; T255 (C566)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.534', '2026-11-26 12:35:06.534');
INSERT INTO public.test_parameter VALUES ('aea03254-8889-42de-bdd9-784fda60ecd9', 'CT-02-08', '84fa72e7-b21e-471b-9c05-db6ca7d76450', 8, 'TT.03017', 'Xác định độ ổn định của cốt liệu bằng cách sử dụng Natri Sulfat và Magie Sulfat', 'Mẫu', 'T104 (C88)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.536', '2026-11-26 12:35:06.536');
INSERT INTO public.test_parameter VALUES ('79c583b7-3636-4ca4-9a9a-3c21a331f859', 'CT-02-09', '84fa72e7-b21e-471b-9c05-db6ca7d76450', 9, 'TT.03018', 'Xác định chỉ số đương lượng cát ES', 'Mẫu', 'T176 (D2419)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.538', '2026-11-26 12:35:06.538');
INSERT INTO public.test_parameter VALUES ('8e2b809f-2114-49d2-9fe4-9ef6d211631b', 'CT-02-10', '84fa72e7-b21e-471b-9c05-db6ca7d76450', 10, NULL, 'Xác định độ góc cạnh của cát', 'Mẫu', 'TCVN 8860-7', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.542', '2026-11-26 12:35:06.542');
INSERT INTO public.test_parameter VALUES ('03867817-58e7-4a06-b097-bff3215f0ad3', 'CT-02-11', '84fa72e7-b21e-471b-9c05-db6ca7d76450', 11, 'TT.03019', 'Xác định hàm lượng hạt nhẹ trong cốt liệu', 'Mẫu', 'T113 (C123)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.544', '2026-11-26 12:35:06.544');
INSERT INTO public.test_parameter VALUES ('68bef6f7-c936-49bc-ac30-95d88a3ef2f6', 'CT-02-12', '84fa72e7-b21e-471b-9c05-db6ca7d76450', 12, 'TT.03019', 'Xác định hàm lượng hạt sét', 'Mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.546', '2026-11-26 12:35:06.546');
INSERT INTO public.test_parameter VALUES ('30b30459-0a5f-4cea-9249-2d725df7cf07', 'CT-02-13', '84fa72e7-b21e-471b-9c05-db6ca7d76450', 13, 'TT.03019', 'Xác định hàm lượng hạt nhỏ hơn 75μm', 'Mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.55', '2026-11-26 12:35:06.55');
INSERT INTO public.test_parameter VALUES ('d8caa041-4b65-4318-a520-9f87a507fb2c', 'CT-03-01', '864cc77d-f0cd-4824-b9be-4a7ff2e9e29f', 1, 'DA.04105', 'Xác định thành phần hạt', 'Mẫu', 'TCVN 7572-2; T27 (C136)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.552', '2026-11-26 12:35:06.552');
INSERT INTO public.test_parameter VALUES ('a80153c4-caf6-4139-8eeb-0ff162bd96c1', 'CT-03-02', '864cc77d-f0cd-4824-b9be-4a7ff2e9e29f', 2, 'DA.04107', 'Xác định hàm lượng hạt thoi dẹt trong cốt liệu lớn', 'Mẫu', 'TCVN 7572-13; D4791', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.555', '2026-11-26 12:35:06.555');
INSERT INTO public.test_parameter VALUES ('1feb0ce7-9cbb-424b-b8a4-0a5a266cbf38', 'CT-03-03', '864cc77d-f0cd-4824-b9be-4a7ff2e9e29f', 3, 'DA.04101', 'Xác định khối lượng riêng, khối lượng thể tích và độ hút nước', 'Mẫu', 'TCVN 7572-4; T85 (C127)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.558', '2026-11-26 12:35:06.558');
INSERT INTO public.test_parameter VALUES ('859df3db-b142-447e-b545-e45160a43141', 'CT-03-04', '864cc77d-f0cd-4824-b9be-4a7ff2e9e29f', 4, 'DA.04103', 'Xác định khối lượng thể tích xốp, độ hổng', 'Mẫu', 'TCVN 7572-6; T19 (C29)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.56', '2026-11-26 12:35:06.56');
INSERT INTO public.test_parameter VALUES ('dbd3b053-1395-4833-b5c4-f03c71c58b09', 'CT-03-05', '864cc77d-f0cd-4824-b9be-4a7ff2e9e29f', 5, 'DA.04109', 'Xác định độ ẩm', 'Mẫu', 'TCVN 7572-7; T255 (C566)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.563', '2026-11-26 12:35:06.563');
INSERT INTO public.test_parameter VALUES ('4ecc9c8e-f5fe-44c9-b560-75d2dc5428f1', 'CT-03-06', '864cc77d-f0cd-4824-b9be-4a7ff2e9e29f', 6, 'DA.04106', 'Xác định hàm lượng bùn, bụi, sét bẩn trong cốt liệu lớn', 'Mẫu', 'TCVN 7572-8; T11 (C117)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.566', '2026-11-26 12:35:06.566');
INSERT INTO public.test_parameter VALUES ('9571bda8-df56-4464-ad58-df7211a1da05', 'CT-03-07', '864cc77d-f0cd-4824-b9be-4a7ff2e9e29f', 7, 'DA.04108', 'Xác định hàm lượng hạt mềm yếu, phong hoá', 'Mẫu', 'TCVN 7572-17; T112 (C142)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.568', '2026-11-26 12:35:06.568');
INSERT INTO public.test_parameter VALUES ('402638b6-c7cb-40d7-a367-4f458e544328', 'CT-03-08', '864cc77d-f0cd-4824-b9be-4a7ff2e9e29f', 8, 'DA.04112', 'Xác định cường độ của đá gốc ở trạng thái khô', 'Mẫu', 'TCVN 7572-10; D2938', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.571', '2026-11-26 12:35:06.571');
INSERT INTO public.test_parameter VALUES ('7f365fbd-9e9b-433b-8bac-20b7c1825a49', 'CT-03-09', '864cc77d-f0cd-4824-b9be-4a7ff2e9e29f', 9, NULL, 'Xác định cường độ của đá gốc ở trạng thái bão hòa nước', 'Mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.573', '2026-11-26 12:35:06.573');
INSERT INTO public.test_parameter VALUES ('28b7ea54-8aef-4219-b24c-7f2cb373e859', 'CT-03-10', '864cc77d-f0cd-4824-b9be-4a7ff2e9e29f', 10, 'DA.04113', 'Xác định độ nén dập ở trạng thái khô', 'Mẫu', 'TCVN 7572-11', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.575', '2026-11-26 12:35:06.575');
INSERT INTO public.test_parameter VALUES ('ffc7c454-ca0d-43d3-9aaa-e8e0c8f90249', 'CT-03-11', '864cc77d-f0cd-4824-b9be-4a7ff2e9e29f', 11, NULL, 'Xác định độ nén dập ở trạng thái bão hòa nước', 'Mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.578', '2026-11-26 12:35:06.578');
INSERT INTO public.test_parameter VALUES ('d082c0fe-bc4b-4cc0-aa6c-5e050d7b27ab', 'CT-03-12', '864cc77d-f0cd-4824-b9be-4a7ff2e9e29f', 12, 'DA.04115', 'Xác định độ hao mòn khi va đập trong máy Los-Angeles', 'Mẫu', 'TCVN 7572-12; T96 (C131)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.58', '2026-11-26 12:35:06.58');
INSERT INTO public.test_parameter VALUES ('6a12a9ca-8c49-4e65-af9b-f117dff1391d', 'CT-03-13', '864cc77d-f0cd-4824-b9be-4a7ff2e9e29f', 13, 'DA.04116', 'Xác định hàm lượng tạp chất hữu cơ trong cốt liệu lớn (sỏi)', 'Mẫu', 'TCVN 7572-9; T21 (C40)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.585', '2026-11-26 12:35:06.585');
INSERT INTO public.test_parameter VALUES ('2a6ddc90-f484-40f8-b69b-a89de0db9e2d', 'CT-03-14', '864cc77d-f0cd-4824-b9be-4a7ff2e9e29f', 14, 'TT.04122', 'Xác định độ ổn định của cốt liệu bằng cách sử dụng Natri Sulfat và Magie Sulfat', 'Mẫu', 'T104 (C88)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.588', '2026-11-26 12:35:06.588');
INSERT INTO public.test_parameter VALUES ('25c194f9-21d7-47a5-99c6-a692d2a6773e', 'CT-03-15', '864cc77d-f0cd-4824-b9be-4a7ff2e9e29f', 15, 'TT.04123', 'Xác định chỉ số đương lượng cát ES', 'Mẫu', 'T176 (D2419)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.59', '2026-11-26 12:35:06.59');
INSERT INTO public.test_parameter VALUES ('5f0835ea-af61-4cb0-9cb3-df30be1a5505', 'CT-03-16', '864cc77d-f0cd-4824-b9be-4a7ff2e9e29f', 16, NULL, 'Xác định độ góc cạnh của cốt liệu thô', 'Mẫu', 'TCVN 11807', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.593', '2026-11-26 12:35:06.593');
INSERT INTO public.test_parameter VALUES ('b5e8374f-4b5b-4ad9-a2b3-7e5c08a32edd', 'CT-03-17', '864cc77d-f0cd-4824-b9be-4a7ff2e9e29f', 17, 'TT.04125', 'Xác định hàm lượng hạt nhẹ trong cốt liệu', 'Mẫu', 'T113 (C123)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.595', '2026-11-26 12:35:06.595');
INSERT INTO public.test_parameter VALUES ('449184e5-0247-44f8-8cd1-0f156da3c420', 'CT-03-18', '864cc77d-f0cd-4824-b9be-4a7ff2e9e29f', 18, 'TT.03019', 'Xác định hàm lượng hạt nhỏ hơn 75μm', 'Mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.598', '2026-11-26 12:35:06.598');
INSERT INTO public.test_parameter VALUES ('a56f8baf-5535-4de8-a553-2b541eadb755', 'CT-04-01', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 1, 'DA.07000', 'Thiết kế cấp phối bê tông (Bao gồm: Tính toán thành phần cấp phối, trộn thử, xác định độ sụt, xác định cường độ bền khi nén; Không bao gồm thí nghiệm vật liệu; Các chỉ tiêu khác tính riêng)', 'Cấp phối', 'QĐ 778/1998; ACI 211.1', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.6', '2026-11-26 12:35:06.6');
INSERT INTO public.test_parameter VALUES ('b4cfab57-432f-4688-a02f-ddfa3587e453', 'CT-04-02', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 2, NULL, 'Xác định thành phần hỗn hợp bê tông', 'Mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.603', '2026-11-26 12:35:06.603');
INSERT INTO public.test_parameter VALUES ('42b4a9e1-fa24-40d1-bfd9-27506c80d247', 'CT-04-03', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 3, 'TT.12020', 'Xác định nhiệt độ của hỗn hợp bê tông', 'Mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.605', '2026-11-26 12:35:06.605');
INSERT INTO public.test_parameter VALUES ('f2fa8666-32dd-4abe-92fd-e16e42f07015', 'CT-04-04', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 4, 'DA.09001', 'Xác định độ sụt của hỗn hợp bê tông', 'Lần', 'TCVN 3106; T119 (C143)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.607', '2026-11-26 12:35:06.607');
INSERT INTO public.test_parameter VALUES ('b2bcc721-667e-4988-a39d-de2a49307ac0', 'CT-04-05', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 5, 'DA.12002', 'Xác định độ cứng của hỗn hợp bê tông bằng nhớt kế VEBE', 'Lần', 'TCVN 3107; C1170', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.609', '2026-11-26 12:35:06.609');
INSERT INTO public.test_parameter VALUES ('3529287c-3bb0-4a45-bc38-f774fb8f5840', 'CT-04-06', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 6, NULL, 'Xác định thời gian đông kết của hỗn hợp bê tông', 'Mẫu', 'TCVN 9338; T197 (C403)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.611', '2026-11-26 12:35:06.611');
INSERT INTO public.test_parameter VALUES ('bb70b634-34fd-4491-9a17-2ca73b2100d3', 'CT-04-07', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 7, 'DA.12003', 'Xác định khối lượng thể tích của hỗn hợp bê tông', 'Mẫu', 'TCVN 3108; T121 (C138)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.614', '2026-11-26 12:35:06.614');
INSERT INTO public.test_parameter VALUES ('85b060a8-8f63-4686-a3ed-9253097ab68b', 'CT-04-08', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 8, 'DA.12004', 'Xác định độ tách vữa của hỗn hợp bê tông', 'Mẫu', 'TCVN 3109; T158 (C232)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.617', '2026-11-26 12:35:06.617');
INSERT INTO public.test_parameter VALUES ('2521a289-c0bc-4939-8817-f0ecb95b08a4', 'CT-04-09', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 9, NULL, 'Xác định độ tách nước của hỗn hợp bê tông', 'Mẫu', 'TCVN 3109; T158 (C232)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.619', '2026-11-26 12:35:06.619');
INSERT INTO public.test_parameter VALUES ('44795568-a4bd-43a9-9003-ff77311aee68', 'CT-04-10', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 10, 'DA.12005', 'Xác định hàm lượng bọt khí của hỗn hợp bê tông nặng', 'Mẫu', 'TCVN 3111; T152 (C231)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.622', '2026-11-26 12:35:06.622');
INSERT INTO public.test_parameter VALUES ('b377cf81-d769-4e99-a7d4-f79dfc7603fb', 'CT-04-11', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 11, 'DA.12006', 'Xác định khối lượng riêng', 'Mẫu', 'TCVN 3112; C642', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.624', '2026-11-26 12:35:06.624');
INSERT INTO public.test_parameter VALUES ('af97809d-b7dc-4c7d-bb77-6c4abe4e8ac0', 'CT-04-12', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 12, 'DA.12007', 'Xác định độ hút nước', 'Tổ mẫu', 'TCVN 3113; C642', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.626', '2026-11-26 12:35:06.626');
INSERT INTO public.test_parameter VALUES ('38c3048b-c785-4b3e-ad3e-18a78c760604', 'CT-04-13', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 13, 'DA.12009', 'Xác định khối lượng thể tích', 'Tổ mẫu', 'TCVN 3115; C642', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.63', '2026-11-26 12:35:06.63');
INSERT INTO public.test_parameter VALUES ('3345e489-79c7-4b06-a745-294c88ca6e96', 'CT-04-14', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 14, 'TT.12022', 'Đúc mẫu lập phương 150x150x150mm', 'Tổ mẫu', 'T24 (C42)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.633', '2026-11-26 12:35:06.633');
INSERT INTO public.test_parameter VALUES ('7e27e778-3ee0-47e2-a9a9-69544547e051', 'CT-04-15', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 15, 'TT.12022', 'Đúc mẫu lập phương 200x200x200mm', 'Tổ mẫu', 'T24 (C42)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.635', '2026-11-26 12:35:06.635');
INSERT INTO public.test_parameter VALUES ('cadc65b6-515a-4229-ab4f-27af2496ad34', 'CT-04-16', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 16, 'TT.12022', 'Đúc mẫu trụ D150xH300mm', 'Tổ mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.637', '2026-11-26 12:35:06.637');
INSERT INTO public.test_parameter VALUES ('51809d3b-8c80-46db-a5c3-56edaa39a2f4', 'CT-04-17', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 17, 'TT.12022', 'Đúc mẫu uốn 100x100x400mm', 'Tổ mẫu', 'T24 (C42)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.64', '2026-11-26 12:35:06.64');
INSERT INTO public.test_parameter VALUES ('fc630d83-b4f1-4843-9ee6-f886281d9f8b', 'CT-04-18', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 18, 'TT.12022', 'Đúc mẫu uốn 150x150x600mm', 'Tổ mẫu', 'T24 (C42)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.642', '2026-11-26 12:35:06.642');
INSERT INTO public.test_parameter VALUES ('a1118b95-7faf-4b40-90a3-63d65ad9bd1e', 'CT-04-19', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 19, 'DA.12015a', 'Xác định độ chống thấm nước Cấp B6', 'Tổ mẫu', 'TCVN 3116', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.644', '2026-11-26 12:35:06.644');
INSERT INTO public.test_parameter VALUES ('061193c6-fabf-4a18-bbbe-ab0c2ae40447', 'CT-04-20', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 20, 'DA.12015b', 'Xác định độ chống thấm nước Cấp B8', 'Tổ mẫu', 'TCVN 3116', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.646', '2026-11-26 12:35:06.646');
INSERT INTO public.test_parameter VALUES ('99fde212-89d7-4e96-af8e-14363a7a6aea', 'CT-04-21', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 21, 'DA.12015c', 'Xác định độ chống thấm nước Cấp B10', 'Tổ mẫu', 'TCVN 3116', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.65', '2026-11-26 12:35:06.65');
INSERT INTO public.test_parameter VALUES ('722ed701-ef56-4e46-b504-4f1709b70700', 'CT-04-22', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 22, 'DA.12015d', 'Xác định độ chống thấm nước Cấp B12', 'Tổ mẫu', 'TCVN 3116', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.652', '2026-11-26 12:35:06.652');
INSERT INTO public.test_parameter VALUES ('c28b356c-28c5-4d19-8418-717e6de41dbd', 'CT-04-23', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 23, 'DA.12015e', 'Xác định độ chống thấm nước Cấp B14', 'Tổ mẫu', 'TCVN 3116', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.655', '2026-11-26 12:35:06.655');
INSERT INTO public.test_parameter VALUES ('2ac4fd0f-3b52-4dad-8118-1a51fe876bb8', 'CT-04-24', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 24, 'DA.12015f', 'Xác định độ chống thấm nước Cấp B16', 'Tổ mẫu', 'TCVN 3116', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.657', '2026-11-26 12:35:06.657');
INSERT INTO public.test_parameter VALUES ('a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 'CT-04-25', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 25, 'DA.10001a', 'Xác định giới hạn bền khi nén (mẫu 150x150x150mm)', 'Tổ mẫu', 'TCVN 3118', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.659', '2026-11-26 12:35:06.659');
INSERT INTO public.test_parameter VALUES ('e72c8ddd-2233-4a96-9ece-2f49eff11518', 'CT-04-26', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 26, 'DA.10001b', 'Xác định giới hạn bền khi nén (mẫu 200x200x200mm)', 'Tổ mẫu', 'TCVN 3118', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.662', '2026-11-26 12:35:06.662');
INSERT INTO public.test_parameter VALUES ('23971d6a-da8c-48c5-bb16-040f9ac10093', 'CT-04-27', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 27, NULL, 'Capping mẫu trụ bằng thạch cao trước khi thí nghiệm', 'Mặt', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.665', '2026-11-26 12:35:06.665');
INSERT INTO public.test_parameter VALUES ('8eaddb0c-dd22-40a6-ac79-de54fe2e6e11', 'CT-04-28', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 28, 'DA.10002', 'Xác định giới hạn bền khi nén (mẫu trụ D150xH300mm)', 'Tổ mẫu', 'T22 (C39)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.667', '2026-11-26 12:35:06.667');
INSERT INTO public.test_parameter VALUES ('eb540a9c-97b6-4506-abb3-c676edd9b759', 'CT-04-29', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 29, 'DA.10003', 'Xác định giới hạn bền kéo khi uốn (mẫu 100x100x400mm)', 'Tổ mẫu', 'TCVN 3119; T97 (C78)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.67', '2026-11-26 12:35:06.67');
INSERT INTO public.test_parameter VALUES ('afabdc0b-cf49-4089-83b0-98550d5515ce', 'CT-04-30', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 30, 'DA.10003', 'Xác định giới hạn bền kéo khi uốn (mẫu 150x100x600mm)', 'Tổ mẫu', 'TCVN 3119; T97 (C78)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.673', '2026-11-26 12:35:06.673');
INSERT INTO public.test_parameter VALUES ('6a2e9983-b6cc-4ebf-813a-9c0fca187f0f', 'CT-04-31', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 31, 'DA.12016', 'Xác định cường độ kéo khi bửa (ép chẻ)', 'Tổ mẫu', 'TCVN 3120', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.675', '2026-11-26 12:35:06.675');
INSERT INTO public.test_parameter VALUES ('c1911df1-8045-4dac-8217-fecec322a0af', 'CT-04-32', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 32, 'TT.12018', 'Khoan lấy mẫu lõi bê tông', 'Viên', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.683', '2026-11-26 12:35:06.683');
INSERT INTO public.test_parameter VALUES ('523439a6-a9b1-4a31-8683-5fb822f7bde2', 'CT-04-33', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 33, 'TT.12019', 'Xác định cường độ nén mẫu khoan (Gia công mẫu + nén)', 'Viên', 'T24 (C42)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.686', '2026-11-26 12:35:06.686');
INSERT INTO public.test_parameter VALUES ('fd3361c1-3768-4a70-835a-d897d8101f09', 'CT-04-34', '28042b9e-5c5d-4939-8e17-29c167f9efa4', 34, NULL, 'Xác định độ mài mòn của bê tông', 'Tổ mẫu', 'TCVN 3114', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.688', '2026-11-26 12:35:06.688');
INSERT INTO public.test_parameter VALUES ('a51655fd-6322-44fe-80bf-9962d8cbf452', 'CT-05-01', 'c038f0d1-77d3-4bb4-8699-005e70078299', 1, 'DA.11001', 'Xác định kích thước hạt cốt liệu lớn nhất của vữa', 'Mẫu', 'TCVN 3121-3; C230; C1437', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.691', '2026-11-26 12:35:06.691');
INSERT INTO public.test_parameter VALUES ('d99e847d-1b9e-4e3d-bb41-360d8423d0b2', 'CT-05-02', 'c038f0d1-77d3-4bb4-8699-005e70078299', 2, 'DA.11001', 'Xác định độ lưu động của vữa tươi', 'Mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.694', '2026-11-26 12:35:06.694');
INSERT INTO public.test_parameter VALUES ('c00c99b4-8974-437a-8a6e-545d96cb8533', 'CT-05-03', 'c038f0d1-77d3-4bb4-8699-005e70078299', 3, 'DA.11002', 'Xác định khối lượng thể tích của vữa đã đóng rắn', 'Mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.696', '2026-11-26 12:35:06.696');
INSERT INTO public.test_parameter VALUES ('30fae2d2-f356-40c2-9880-e8fd88cd6d89', 'CT-05-04', 'c038f0d1-77d3-4bb4-8699-005e70078299', 4, 'DA.11005', 'Xác định độ hút nước của vữa đã đóng rắn', 'Tổ mẫu', 'TCVN 3121-18; C1403', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.699', '2026-11-26 12:35:06.699');
INSERT INTO public.test_parameter VALUES ('02757e63-2a81-4a35-9736-2a29e4443a10', 'CT-05-05', 'c038f0d1-77d3-4bb4-8699-005e70078299', 5, 'DA.11006', 'Xác định cường độ uốn của vữa đã đóng rắn', 'Tổ mẫu', 'TCVN 3121-11; C109', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.702', '2026-11-26 12:35:06.702');
INSERT INTO public.test_parameter VALUES ('507b216b-75b6-44f5-ad47-3e3c2c3c5e6a', 'CT-05-06', 'c038f0d1-77d3-4bb4-8699-005e70078299', 6, 'DA.11007', 'Xác định cường độ nén của vữa đã đóng rắn', 'Tổ mẫu', 'TCVN 3121-11; C349', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.705', '2026-11-26 12:35:06.705');
INSERT INTO public.test_parameter VALUES ('3c2d1893-0ca0-4787-967f-8e4bb438b61d', 'CT-05-07', 'c038f0d1-77d3-4bb4-8699-005e70078299', 7, NULL, 'Xác định độ chảy của vữa trộn sẵn không co', 'Mẫu', 'TCVN 9204', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.707', '2026-11-26 12:35:06.707');
INSERT INTO public.test_parameter VALUES ('5fe2bc29-36a7-44f4-897a-a49b7a5fb2e0', 'CT-05-08', 'c038f0d1-77d3-4bb4-8699-005e70078299', 8, NULL, 'Xác định độ chảy của vữa', 'Mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.709', '2026-11-26 12:35:06.709');
INSERT INTO public.test_parameter VALUES ('78ba5f4c-36ae-4c5c-9072-fd6061001aba', 'CT-05-09', 'c038f0d1-77d3-4bb4-8699-005e70078299', 9, NULL, 'Xác định độ tách nước và thay đổi thể tích', 'Mẫu', 'TCVN 9204', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.711', '2026-11-26 12:35:06.711');
INSERT INTO public.test_parameter VALUES ('c4195fec-5f33-4ff6-bacb-151ee6a57a7c', 'CT-05-10', 'c038f0d1-77d3-4bb4-8699-005e70078299', 10, 'DA.11007', 'Đúc mẫu vữa 40x40x160mm', 'Tổ mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.714', '2026-11-26 12:35:06.714');
INSERT INTO public.test_parameter VALUES ('4631a7f8-25fa-4d02-8e82-c0fec586028e', 'CT-05-11', 'c038f0d1-77d3-4bb4-8699-005e70078299', 11, NULL, 'Xác định lượng vón cục trên sàng', 'Mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.717', '2026-11-26 12:35:06.717');
INSERT INTO public.test_parameter VALUES ('4a652f28-1a96-450a-8c1a-946c9ccecf20', 'CT-05-12', 'c038f0d1-77d3-4bb4-8699-005e70078299', 12, NULL, 'Xác định độ chảy lan toả', 'Mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.719', '2026-11-26 12:35:06.719');
INSERT INTO public.test_parameter VALUES ('34c80bab-661d-4468-8533-46e12901628c', 'CT-05-13', 'c038f0d1-77d3-4bb4-8699-005e70078299', 13, 'DA.11007', 'Thiết kế thành phần cấp phối vữa (Không bao gồm thí nghiệm vật liệu: cát, đá, xi, phụ gia, nước,…)', 'Cấp phối', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.721', '2026-11-26 12:35:06.721');
INSERT INTO public.test_parameter VALUES ('3b2fc57c-34d9-4c03-bfbd-165d5c16b1bf', 'CT-06-01', '25f970f1-e022-4573-a4eb-244436968731', 1, 'DA.21102', 'Xác định khối lượng riêng của đất', 'Mẫu', 'TCVN 4195; T100 (D854)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.723', '2026-11-26 12:35:06.723');
INSERT INTO public.test_parameter VALUES ('770b7c09-8a86-4f7a-926a-c85e853b7cc4', 'CT-06-02', '25f970f1-e022-4573-a4eb-244436968731', 2, 'DA.21103', 'Xác định độ ẩm và độ hút ẩm của đất', 'Mẫu', 'TCVN 4196; T265 (D2216)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.725', '2026-11-26 12:35:06.725');
INSERT INTO public.test_parameter VALUES ('19f5ffe1-d3c1-4efe-9ae1-39e4a03e2b3e', 'CT-06-03', '25f970f1-e022-4573-a4eb-244436968731', 3, 'DA.21104', 'Xác đinh giới hạn chảy, giới hạn dẻo và chỉ số dẻo của đất', 'Mẫu', 'TCVN 4197; T89; T90 (D4318)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.728', '2026-11-26 12:35:06.728');
INSERT INTO public.test_parameter VALUES ('e64d88f4-5908-4d5e-b270-0a6e8c693864', 'CT-06-04', '25f970f1-e022-4573-a4eb-244436968731', 4, 'DA.21105', 'Xác định thành phần cỡ hạt (phương pháp sàng)', 'Mẫu', 'TCVN 4198; T88 (D422)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.73', '2026-11-26 12:35:06.73');
INSERT INTO public.test_parameter VALUES ('0dff3d34-04c4-4fc5-93cf-144162a80c41', 'CT-06-05', '25f970f1-e022-4573-a4eb-244436968731', 5, 'DA.21106', 'Xác định sức chống cắt trên máy cắt phẳng', 'Mẫu', 'TCVN 4199; T236 (D3080)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.733', '2026-11-26 12:35:06.733');
INSERT INTO public.test_parameter VALUES ('f5e28cac-f8c2-43fa-be30-503c529891aa', 'CT-06-06', '25f970f1-e022-4573-a4eb-244436968731', 6, 'DA.21107', 'Xác định tính nén lún', 'Mẫu', 'TCVN 4200; T216 (D2435)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.735', '2026-11-26 12:35:06.735');
INSERT INTO public.test_parameter VALUES ('62895117-57b7-4fe8-bc95-1eb5d9f0cbe1', 'CT-06-07', '25f970f1-e022-4573-a4eb-244436968731', 7, 'DA.21108', 'Xác định độ chặt tiêu chuẩn', 'Mẫu', 'TCVN 4201; T99; T180 (D698; D1557)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.738', '2026-11-26 12:35:06.738');
INSERT INTO public.test_parameter VALUES ('8bc8cafb-a9d6-4dc6-b183-f169176d404e', 'CT-06-08', '25f970f1-e022-4573-a4eb-244436968731', 8, 'DA.21109', 'Xác định khối lượng thể tích (dung trọng)', 'Mẫu', 'TCVN 4202; T204', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.74', '2026-11-26 12:35:06.74');
INSERT INTO public.test_parameter VALUES ('961b1082-60b0-4289-bef7-0d78e8559106', 'CT-06-09', '25f970f1-e022-4573-a4eb-244436968731', 9, 'CP.09101', 'Xác định tỷ số CBR trong PTN', 'Mẫu', '22TCN 332; T193 (D1883)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.742', '2026-11-26 12:35:06.742');
INSERT INTO public.test_parameter VALUES ('756bffb2-169e-4d92-a98c-dc8f9b1d38a4', 'CT-06-10', '25f970f1-e022-4573-a4eb-244436968731', 10, 'DA.21301', 'Xác định khả năng thấm của đất dạng hạt (cột nước không đổi)', 'Mẫu', 'T215 (D2434)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.745', '2026-11-26 12:35:06.745');
INSERT INTO public.test_parameter VALUES ('3322eeb7-e649-4ac1-ae47-e1e2d9f96f43', 'CT-06-11', '25f970f1-e022-4573-a4eb-244436968731', 11, 'DA.21301', 'Xác định hàm lượng hữu cơ mất khi nung', 'Mẫu', 'T267', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.746', '2026-11-26 12:35:06.746');
INSERT INTO public.test_parameter VALUES ('c49c3e5d-cb0b-4e99-bb4b-422158772a77', 'CT-06-12', '25f970f1-e022-4573-a4eb-244436968731', 12, 'DA.21301', 'Xác định hàm lượng muối hoà tan trong đất', 'Mẫu', 'TCVN 9436', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.749', '2026-11-26 12:35:06.749');
INSERT INTO public.test_parameter VALUES ('3684674c-4736-4853-9abb-17ce2911df29', 'CT-06-13', '25f970f1-e022-4573-a4eb-244436968731', 13, NULL, 'Xác định cường độ nén mẫu đất, CPĐD và cấp phối thiên nhiên gia cố xi măng', 'Viên', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.752', '2026-11-26 12:35:06.752');
INSERT INTO public.test_parameter VALUES ('697faf75-2435-4926-acef-b51b0d8fc93b', 'CT-06-14', '25f970f1-e022-4573-a4eb-244436968731', 14, 'DA.21301', 'Xác định góc nghỉ tự nhiên của đất rời', 'Mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.754', '2026-11-26 12:35:06.754');
INSERT INTO public.test_parameter VALUES ('2d206d98-3121-458d-b91c-4eca912378bc', 'CT-06-15', '25f970f1-e022-4573-a4eb-244436968731', 15, 'DA.21301', 'Xác định mô đun đàn hồi của vật liệu đá gia cố chất kết dính vô cơ', 'Mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.755', '2026-11-26 12:35:06.755');
INSERT INTO public.test_parameter VALUES ('2c98cc0f-1dfa-49be-91d8-3b79a881a57a', 'CT-06-16', '25f970f1-e022-4573-a4eb-244436968731', 16, 'DA.21301', 'Xác định cường độ ép chẻ của vật liệu hạt liên kết bằng các chất kết dính', 'Mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.757', '2026-11-26 12:35:06.757');
INSERT INTO public.test_parameter VALUES ('bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', 'CT-07-01', 'dbaef7cf-6c51-43bd-892e-a720e548afd6', 1, 'TT.14006', 'Xác định kích thước và khuyết tật ngoại quan', 'Tổ mẫu', 'TCVN 6355-1; T32 (C67)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.759', '2026-11-26 12:35:06.759');
INSERT INTO public.test_parameter VALUES ('4c64ba65-54ab-46f9-acb8-89a749e057db', 'CT-07-02', 'dbaef7cf-6c51-43bd-892e-a720e548afd6', 2, 'DA.14001', 'Xác định cường độ bền nén', 'Tổ mẫu', 'TCVN 6355-2; T32 (C67)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.761', '2026-11-26 12:35:06.761');
INSERT INTO public.test_parameter VALUES ('9131e9f0-65ef-4cb0-b209-fccbdd0397b9', 'CT-07-03', 'dbaef7cf-6c51-43bd-892e-a720e548afd6', 3, 'DA.14002', 'Xác định cường độ bền uốn', 'Tổ mẫu', 'TCVN 6355-3; T32 (C67)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.764', '2026-11-26 12:35:06.764');
INSERT INTO public.test_parameter VALUES ('517d7092-c3e8-4aeb-aa4a-b6f466559228', 'CT-07-04', 'dbaef7cf-6c51-43bd-892e-a720e548afd6', 4, 'DA.14003', 'Xác định độ hút nước', 'Tổ mẫu', 'TCVN 6355-4; T32 (C67)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.766', '2026-11-26 12:35:06.766');
INSERT INTO public.test_parameter VALUES ('2bc789e3-74ca-4c2a-bc8e-5af1f93bdebb', 'CT-07-05', 'dbaef7cf-6c51-43bd-892e-a720e548afd6', 5, 'DA.14004', 'Xác định khối lượng thể tích', 'Tổ mẫu', 'TCVN 6355-5; T32 (C67)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.769', '2026-11-26 12:35:06.769');
INSERT INTO public.test_parameter VALUES ('dc241161-dab6-49df-a04d-f08562909ba4', 'CT-07-06', 'dbaef7cf-6c51-43bd-892e-a720e548afd6', 6, 'TT.14007', 'Xác định độ rỗng', 'Tổ mẫu', 'TCVN 6355-6; T32 (C67)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.771', '2026-11-26 12:35:06.771');
INSERT INTO public.test_parameter VALUES ('4976bbaa-2a0e-4277-b180-ee3789b238d5', 'CT-07-07', 'dbaef7cf-6c51-43bd-892e-a720e548afd6', 7, 'TT.14007', 'Xác định vết tróc vôi', 'Tổ mẫu', 'TCVN 6355-7; T32 (C67)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.773', '2026-11-26 12:35:06.773');
INSERT INTO public.test_parameter VALUES ('9285b43b-c9a4-4330-a53b-fa47143313ee', 'CT-08-01', '6c8f0784-fd86-4fb5-9adb-be6ab69137d3', 1, 'TT.14106', 'Kiểm tra kích thước và khuyết tật ngoại quan', 'Tổ mẫu', 'TCVN 6476; C55', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.775', '2026-11-26 12:35:06.775');
INSERT INTO public.test_parameter VALUES ('94e208c9-1c98-4b79-a72b-f501bb35b2ee', 'CT-08-02', '6c8f0784-fd86-4fb5-9adb-be6ab69137d3', 2, 'TT.14101', 'Xác định cường độ nén', 'Tổ mẫu', 'TCVN 6476; C140', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.778', '2026-11-26 12:35:06.778');
INSERT INTO public.test_parameter VALUES ('76237447-0449-4c99-9617-5594a0250c51', 'CT-08-03', '6c8f0784-fd86-4fb5-9adb-be6ab69137d3', 3, 'TT.14103', 'Xác định độ hút nước', 'Tổ mẫu', 'TCVN 6476; C140', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.78', '2026-11-26 12:35:06.78');
INSERT INTO public.test_parameter VALUES ('3bd9ab60-5a75-42b5-9061-e6a9fc07a6b4', 'CT-08-04', '6c8f0784-fd86-4fb5-9adb-be6ab69137d3', 4, 'TT.14108', 'Xác định độ mài mòn', 'Tổ mẫu', 'TCVN 6476', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.782', '2026-11-26 12:35:06.782');
INSERT INTO public.test_parameter VALUES ('13800ec3-1049-4cc1-9da9-1542bfdec603', 'CT-09-01', 'caa987d5-534b-465d-a00f-f9e4af6d8654', 1, 'TT.14206', 'Kiểm tra kích thước và khuyết tật ngoại quan', 'Tổ mẫu', 'TCVN 6477;C55', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.785', '2026-11-26 12:35:06.785');
INSERT INTO public.test_parameter VALUES ('fdf99c5e-9ff4-4414-bf2c-3fe01343fd38', 'CT-09-02', 'caa987d5-534b-465d-a00f-f9e4af6d8654', 2, 'TT.14201', 'Xác định cường độ nén', 'Tổ mẫu', 'TCVN 6477;C140', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.788', '2026-11-26 12:35:06.788');
INSERT INTO public.test_parameter VALUES ('d09b8195-4341-4255-a8c5-67882c81b991', 'CT-09-03', 'caa987d5-534b-465d-a00f-f9e4af6d8654', 3, 'TT.14203', 'Xác định độ hút nước', 'Tổ mẫu', 'TCVN 6477;C140', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.79', '2026-11-26 12:35:06.79');
INSERT INTO public.test_parameter VALUES ('f89ae42f-5690-4d17-8814-0212784df4b0', 'CT-09-04', 'caa987d5-534b-465d-a00f-f9e4af6d8654', 4, 'TT.14203', 'Xác định độ thấm nước', 'Tổ mẫu', 'TCVN 6477;C140', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.792', '2026-11-26 12:35:06.792');
INSERT INTO public.test_parameter VALUES ('09977369-1088-4131-bb09-20407593685e', 'CT-09-05', 'caa987d5-534b-465d-a00f-f9e4af6d8654', 5, 'TT.14207', 'Xác định độ rỗng', 'Tổ mẫu', 'TCVN 6477', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.795', '2026-11-26 12:35:06.795');
INSERT INTO public.test_parameter VALUES ('fca739d2-7712-47d8-b90f-3b339a2b3844', 'CT-10-01', '8cb24ad4-132d-4e16-8722-cae79a2db396', 1, 'TT.26202', 'Xác định khối lượng riêng', 'Mẫu', 'TCVN 9395; 22TCN 257; D4308', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.797', '2026-11-26 12:35:06.797');
INSERT INTO public.test_parameter VALUES ('657527f3-54a6-4988-9418-e40c077b44f0', 'CT-10-02', '8cb24ad4-132d-4e16-8722-cae79a2db396', 2, 'TT.26208', 'Xác định độ ổn định', 'Mẫu', 'TCVN 9395; 22TCN 257; D5891; API-13AB', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.8', '2026-11-26 12:35:06.8');
INSERT INTO public.test_parameter VALUES ('17fc9cae-f663-4b10-a774-73cf816951c6', 'CT-10-03', '8cb24ad4-132d-4e16-8722-cae79a2db396', 3, 'TT.26203', 'Xác định độ nhớt phễu Marsh', 'Mẫu', 'TCVN 9395; 22TCN 257; D6910; API-13AB', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.802', '2026-11-26 12:35:06.802');
INSERT INTO public.test_parameter VALUES ('c664af63-9934-438b-b16d-4f60bb6e102d', 'CT-10-04', '8cb24ad4-132d-4e16-8722-cae79a2db396', 4, 'TT.26201', 'Xác định độ pH', 'Mẫu', 'TCVN 9395; 22TCN 257; D4972; D1293; API-13B', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.804', '2026-11-26 12:35:06.804');
INSERT INTO public.test_parameter VALUES ('cda6ff8d-d81f-4a60-9a66-d39fca83d429', 'CT-10-05', '8cb24ad4-132d-4e16-8722-cae79a2db396', 5, 'TT.26204', 'Xác định lực cắt tĩnh', 'Mẫu', 'TCVN 9395; 22TCN 257; D6910; API-13AB', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.806', '2026-11-26 12:35:06.806');
INSERT INTO public.test_parameter VALUES ('1a3f9157-df1c-447c-85de-30b4a3a54d97', 'CT-10-06', '8cb24ad4-132d-4e16-8722-cae79a2db396', 6, 'TT.26209', 'Xác định hàm lượng hạt cát', 'Mẫu', 'TCVN 9395; 22TCN 257; D4381', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.808', '2026-11-26 12:35:06.808');
INSERT INTO public.test_parameter VALUES ('f4286cc6-709b-45b6-bf40-84eb36354735', 'CT-10-07', '8cb24ad4-132d-4e16-8722-cae79a2db396', 7, 'TT.26207', 'Xác định độ dày áo sét', 'Mẫu', 'TCVN 9395; 22TCN 257; D5891; API-13AB', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.811', '2026-11-26 12:35:06.811');
INSERT INTO public.test_parameter VALUES ('802a9d64-0cb7-4bf2-8b60-4ceb18647ec4', 'CT-10-08', '8cb24ad4-132d-4e16-8722-cae79a2db396', 8, 'TT.26206', 'Xác định lượng mất nước', 'Mẫu', 'TCVN 9395; 22TCN 257; D5891; API-13AB', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.813', '2026-11-26 12:35:06.813');
INSERT INTO public.test_parameter VALUES ('eab7cb62-0db0-4d13-bd26-3a8fcff04973', 'CT-10-09', '8cb24ad4-132d-4e16-8722-cae79a2db396', 9, 'TT.26205', 'Xác định tỷ lệ chất keo', 'Mẫu', 'TCVN 9395; 22TCN 257; D5891; API-13AB', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.815', '2026-11-26 12:35:06.815');
INSERT INTO public.test_parameter VALUES ('f96c9dff-16e1-4e16-b1f4-a573d97e0a63', 'CT-11-01', '2e98afac-2992-4336-973b-86dcff1e5b39', 1, 'DA.34001', 'Thử kéo thép cốt bê tông (Đo đơn trọng, độ bền kéo, độ giãn dài) – Thép D < 8', 'Tổ mẫu', 'TCVN 197; T244 (A370)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.818', '2026-11-26 12:35:06.818');
INSERT INTO public.test_parameter VALUES ('dee048ce-3897-4e23-8cfb-2e64d3d6139c', 'CT-11-02', '2e98afac-2992-4336-973b-86dcff1e5b39', 2, 'DA.34002', 'Thử kéo thép cốt bê tông (Đo đơn trọng, độ bền kéo, độ giãn dài) – Thép D10-19', 'Tổ mẫu', 'TCVN 197; T244 (A370)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.821', '2026-11-26 12:35:06.821');
INSERT INTO public.test_parameter VALUES ('0e6b1c8a-f58f-411c-a847-ced8bc734db8', 'CT-11-03', '2e98afac-2992-4336-973b-86dcff1e5b39', 3, 'DA.34003', 'Thử kéo thép cốt bê tông (Đo đơn trọng, độ bền kéo, độ giãn dài) – Thép D20-27', 'Tổ mẫu', 'TCVN 197; T244 (A370)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.823', '2026-11-26 12:35:06.823');
INSERT INTO public.test_parameter VALUES ('8535e6f3-89df-4a21-828c-ee302b21ffff', 'CT-11-04', '2e98afac-2992-4336-973b-86dcff1e5b39', 4, 'DA.34004', 'Thử kéo thép cốt bê tông (Đo đơn trọng, độ bền kéo, độ giãn dài) – Thép D28-36', 'Tổ mẫu', 'TCVN 197; T244 (A370)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.825', '2026-11-26 12:35:06.825');
INSERT INTO public.test_parameter VALUES ('9d067d56-c569-4440-8e74-b8e5b38fcc11', 'CT-11-05', '2e98afac-2992-4336-973b-86dcff1e5b39', 5, 'DA.34005', 'Thử kéo thép cốt bê tông (Đo đơn trọng, độ bền kéo, độ giãn dài) – Thép D>36', 'Tổ mẫu', 'TCVN 197; T244 (A370)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.827', '2026-11-26 12:35:06.827');
INSERT INTO public.test_parameter VALUES ('8dbbde14-2cad-4cdb-9a07-e095d36bda09', 'CT-11-06', '2e98afac-2992-4336-973b-86dcff1e5b39', 6, 'DA.36001', 'Thử uốn thép cốt bê tông – Thép D < 8', 'Tổ mẫu', 'TCVN 198 ; T244 (A370)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.831', '2026-11-26 12:35:06.831');
INSERT INTO public.test_parameter VALUES ('bb2ed50c-c953-470e-9c91-c8baaa9a0303', 'CT-11-07', '2e98afac-2992-4336-973b-86dcff1e5b39', 7, 'DA.36002', 'Thử uốn thép cốt bê tông – Thép D10-19', 'Tổ mẫu', 'TCVN 198 ; T244 (A370)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.833', '2026-11-26 12:35:06.833');
INSERT INTO public.test_parameter VALUES ('276b4484-5b86-4d07-ba5e-5d07a4ab63f4', 'CT-11-08', '2e98afac-2992-4336-973b-86dcff1e5b39', 8, 'DA.36003', 'Thử uốn thép cốt bê tông – Thép D20-27', 'Tổ mẫu', 'TCVN 198 ; T244 (A370)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.835', '2026-11-26 12:35:06.835');
INSERT INTO public.test_parameter VALUES ('9482c81c-12a1-488d-b8b7-600d6186c3d2', 'CT-11-09', '2e98afac-2992-4336-973b-86dcff1e5b39', 9, 'DA.36004', 'Thử uốn thép cốt bê tông – Thép D28-36', 'Tổ mẫu', 'TCVN 198 ; T244 (A370)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.838', '2026-11-26 12:35:06.838');
INSERT INTO public.test_parameter VALUES ('d345b93b-f7c1-437d-8c95-3f5fbfaeed9f', 'CT-11-10', '2e98afac-2992-4336-973b-86dcff1e5b39', 10, 'DA.36005', 'Thử uốn thép cốt bê tông – Thép D>36', 'Tổ mẫu', 'TCVN 198 ; T244 (A370)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.84', '2026-11-26 12:35:06.84');
INSERT INTO public.test_parameter VALUES ('9f91c8e0-5278-4bff-87be-86ffbfcf4818', 'CT-11-11', '2e98afac-2992-4336-973b-86dcff1e5b39', 11, NULL, 'Thử kéo thép hình (Chưa bao gồm chi phí gia công) – Thép có độ dày T<10mm', 'Tổ mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.843', '2026-11-26 12:35:06.843');
INSERT INTO public.test_parameter VALUES ('12507c0d-9ef4-4c9c-a999-edec807314d5', 'CT-11-12', '2e98afac-2992-4336-973b-86dcff1e5b39', 12, NULL, 'Thử kéo thép hình (Chưa bao gồm chi phí gia công) – Thép có độ dày 10<T<33mm', 'Tổ mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.845', '2026-11-26 12:35:06.845');
INSERT INTO public.test_parameter VALUES ('ddd98b1f-fbbb-4d2f-b26f-78a6c27f8777', 'CT-11-13', '2e98afac-2992-4336-973b-86dcff1e5b39', 13, NULL, 'Thử kéo thép hình (Chưa bao gồm chi phí gia công) – Thép có độ dày T>33mm', 'Tổ mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.848', '2026-11-26 12:35:06.848');
INSERT INTO public.test_parameter VALUES ('c1bb0dec-3a07-4846-8999-d73ad5384dd8', 'CT-11-14', '2e98afac-2992-4336-973b-86dcff1e5b39', 14, NULL, 'Thử uốn thép hình (Chưa bao gồm chi phí gia công) – Thép có độ dày T<10mm', 'Tổ mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.851', '2026-11-26 12:35:06.851');
INSERT INTO public.test_parameter VALUES ('c85e44a7-103d-4f7c-bd4f-b425abd8cc9f', 'CT-11-15', '2e98afac-2992-4336-973b-86dcff1e5b39', 15, NULL, 'Thử uốn thép hình (Chưa bao gồm chi phí gia công) – Thép có độ dày 10<T<33mm', 'Tổ mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.853', '2026-11-26 12:35:06.853');
INSERT INTO public.test_parameter VALUES ('691f864e-aceb-4e23-898f-eaa94a986ede', 'CT-11-16', '2e98afac-2992-4336-973b-86dcff1e5b39', 16, NULL, 'Thử uốn thép hình (Chưa bao gồm chi phí gia công) – Thép có độ dày T>33mm', 'Tổ mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.855', '2026-11-26 12:35:06.855');
INSERT INTO public.test_parameter VALUES ('f52b498c-9242-4102-8143-c293482e3da1', 'CT-11-17', '2e98afac-2992-4336-973b-86dcff1e5b39', 17, 'DB.01001', 'Thử uốn thép hình (Chưa bao gồm chi phí gia công) – Thử kéo bu lông, đai ốc', 'Mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.858', '2026-11-26 12:35:06.858');
INSERT INTO public.test_parameter VALUES ('46cbd9de-86d4-4ad3-8016-ba37de761f43', 'CT-11-18', '2e98afac-2992-4336-973b-86dcff1e5b39', 18, 'TT.B4001', 'Thử uốn thép hình (Chưa bao gồm chi phí gia công) – Bu lông M<20mm', 'Tổ mẫu', 'F606M', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.859', '2026-11-26 12:35:06.859');
INSERT INTO public.test_parameter VALUES ('c6d4b4c9-f2ba-47e6-9b28-cbf3bf143f14', 'CT-11-19', '2e98afac-2992-4336-973b-86dcff1e5b39', 19, 'TT.B2001', 'Thử uốn thép hình (Chưa bao gồm chi phí gia công) – Bu lông 20<M<33', 'Tổ mẫu', 'F606M', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.861', '2026-11-26 12:35:06.861');
INSERT INTO public.test_parameter VALUES ('404ed25b-f5b7-47cb-8d1a-6367675a6434', 'CT-11-20', '2e98afac-2992-4336-973b-86dcff1e5b39', 20, 'TT.B2101', 'Thử uốn thép hình (Chưa bao gồm chi phí gia công) – Bu lông 33<M<36', 'Tổ mẫu', 'F606M', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.863', '2026-11-26 12:35:06.863');
INSERT INTO public.test_parameter VALUES ('03bf6b0b-bd65-4e5c-81ed-e2385e6ff305', 'CT-11-21', '2e98afac-2992-4336-973b-86dcff1e5b39', 21, 'TT.B2103', 'Thử uốn thép hình (Chưa bao gồm chi phí gia công) – Thử nghiệm nén bẹp ống thép', 'Tổ mẫu', 'TCVN 258; E92', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.866', '2026-11-26 12:35:06.866');
INSERT INTO public.test_parameter VALUES ('6be1f934-7f7e-466e-ad61-6649d912e180', 'CT-11-22', '2e98afac-2992-4336-973b-86dcff1e5b39', 22, 'TT.04002', 'Thử uốn thép hình (Chưa bao gồm chi phí gia công) – Kiểm tra kích thước hình học của thép', 'Mẫu', 'TCVN 1916', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.868', '2026-11-26 12:35:06.868');
INSERT INTO public.test_parameter VALUES ('4ae2fc4d-443c-4d27-8624-796b8c7a8135', 'CT-12-01', '01481241-3619-4403-a6a0-ee031619c00b', 1, 'DA.27004', 'Xác định độ kim lún ở 25ºC', 'Mẫu', '22TCN 279; TCVN 7495; T49 (D5)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.87', '2026-11-26 12:35:06.87');
INSERT INTO public.test_parameter VALUES ('2b95fee1-60c7-499e-8aa5-928b97086b3e', 'CT-12-02', '01481241-3619-4403-a6a0-ee031619c00b', 2, 'DA.27004', 'Xác định chỉ số độ kim lún PI', 'Mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.873', '2026-11-26 12:35:06.873');
INSERT INTO public.test_parameter VALUES ('fa4a7815-17e3-4815-b314-1caa2348a127', 'CT-12-03', '01481241-3619-4403-a6a0-ee031619c00b', 3, 'DA.27001', 'Xác định độ kéo dài ở 25ºC', 'Mẫu', '22TCN 279; TCVN 7496; T51 (D113)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.875', '2026-11-26 12:35:06.875');
INSERT INTO public.test_parameter VALUES ('8397cea6-1695-481c-941b-38dd81bcd53f', 'CT-12-04', '01481241-3619-4403-a6a0-ee031619c00b', 4, 'DA.27002', 'Xác định nhiệt độ hóa mềm (Phương pháp vòng và bi)', 'Mẫu', '22TCN 279; TCVN 7497; T53 (D36)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.877', '2026-11-26 12:35:06.877');
INSERT INTO public.test_parameter VALUES ('29a99885-a54d-4ea2-8fe1-321c0ec651c9', 'CT-12-05', '01481241-3619-4403-a6a0-ee031619c00b', 5, 'DA.27003', 'Xác định điểm chớp cháy và điểm cháy bằng thiết bị cốc hở Cleveland', 'Mẫu', '22TCN 279; TCVN 7498; T48 (D92)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.879', '2026-11-26 12:35:06.879');
INSERT INTO public.test_parameter VALUES ('2a4bce46-9efc-4fec-a65c-07bdbef4f881', 'CT-12-06', '01481241-3619-4403-a6a0-ee031619c00b', 6, 'DA.27008', 'Xác định tỷ lệ độ kim lún sau khi đun ở 163ºC trong 5h', 'Mẫu', '22TCN 279; TCVN 7495; T49 (D5)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.882', '2026-11-26 12:35:06.882');
INSERT INTO public.test_parameter VALUES ('40cc6150-0539-4a33-819f-177d9552bf55', 'CT-12-07', '01481241-3619-4403-a6a0-ee031619c00b', 7, 'DA.27007', 'Xác định lượng tổn thất khi đun ở 163ºC trong 5h', 'Mẫu', '22TCN 279; TCVN 7499; T47 (D1754)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.884', '2026-11-26 12:35:06.884');
INSERT INTO public.test_parameter VALUES ('4af853eb-997b-4447-9a8c-358a5f982062', 'CT-12-08', '01481241-3619-4403-a6a0-ee031619c00b', 8, 'DA.27005', 'Thử nghiệm độ dính bám đối với đá', 'Mẫu', '22TCN 279; TCVN 7504; T182 (D1664)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.886', '2026-11-26 12:35:06.886');
INSERT INTO public.test_parameter VALUES ('982936d3-d0c6-48f8-b286-de817e9d1f07', 'CT-13-01', '261bd2eb-67d8-41ab-8899-e680fa3a8180', 1, 'DA.29001', 'Xác định thành phần hạt', 'Mẫu', 'TCVN 12884-2', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.889', '2026-11-26 12:35:06.889');
INSERT INTO public.test_parameter VALUES ('5b5dc691-103c-4d50-955a-4cb3e57ee1e6', 'CT-13-02', '261bd2eb-67d8-41ab-8899-e680fa3a8180', 2, 'DA.29003', 'Xác định độ ẩm', 'Mẫu', 'TCVN 12884-2', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.891', '2026-11-26 12:35:06.891');
INSERT INTO public.test_parameter VALUES ('57b3afad-fe41-4a13-816b-161c7675828a', 'CT-13-03', '261bd2eb-67d8-41ab-8899-e680fa3a8180', 3, 'DA.29004', 'Xác định khối lượng riêng', 'Mẫu', 'TCVN 8735', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.894', '2026-11-26 12:35:06.894');
INSERT INTO public.test_parameter VALUES ('f18f4380-17f9-4333-b089-15e60a4c77f9', 'CT-13-04', '261bd2eb-67d8-41ab-8899-e680fa3a8180', 4, NULL, 'Xác định hệ số thích nước', 'Mẫu', 'TCVN 12884-2', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.896', '2026-11-26 12:35:06.896');
INSERT INTO public.test_parameter VALUES ('28f7890b-c92f-46eb-aa35-9c17a8a412a7', 'CT-13-05', '261bd2eb-67d8-41ab-8899-e680fa3a8180', 5, 'DA.29008', 'Xác định chỉ số dẻo', 'Mẫu', 'TCVN 4197', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.9', '2026-11-26 12:35:06.9');
INSERT INTO public.test_parameter VALUES ('3e750b50-71a6-4df9-88a0-0d36fa85b80a', 'CT-14-01', '66ac0435-126d-4569-83fc-1888f69aa2cf', 1, 'DA.28008', 'Xác định độ ổn định, độ dẻo Marshall', 'Tổ mẫu', 'TCVN 8860-1; T245 (D1559)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.904', '2026-11-26 12:35:06.904');
INSERT INTO public.test_parameter VALUES ('5d9610dd-eaee-44b8-a51f-aeac56826aea', 'CT-14-02', '66ac0435-126d-4569-83fc-1888f69aa2cf', 2, 'DA.28008', 'Xác định độ ổn định còn lại, độ dẻo Marshall', 'Tổ mẫu', 'TCVN 8860-1; T245 (D1559)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.907', '2026-11-26 12:35:06.907');
INSERT INTO public.test_parameter VALUES ('36c9b22c-d533-4bf6-81a7-50d9ae858a94', 'CT-14-03', '66ac0435-126d-4569-83fc-1888f69aa2cf', 3, 'DA.28009', 'Xác định hàm lượng nhựa bằng PP chiết sử dụng máy quay li tâm', 'Mẫu', 'TCVN 8860-2; T164 (D2172)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.909', '2026-11-26 12:35:06.909');
INSERT INTO public.test_parameter VALUES ('271f7960-73b1-4b54-a50e-5ca31044f83f', 'CT-14-04', '66ac0435-126d-4569-83fc-1888f69aa2cf', 4, 'DA.28010', 'Xác định thành phần hạt sau chiết', 'Mẫu', 'TCVN 8860-3; T30', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.912', '2026-11-26 12:35:06.912');
INSERT INTO public.test_parameter VALUES ('66d2d386-1305-4839-9da7-ebe27ef8977b', 'CT-14-05', '66ac0435-126d-4569-83fc-1888f69aa2cf', 5, 'DA.28001', 'Xác định tỷ trọng lớn nhất, khối lượng riêng của BTN ở trạng thái rời', 'Mẫu', 'TCVN 8860-4; T209', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.914', '2026-11-26 12:35:06.914');
INSERT INTO public.test_parameter VALUES ('4b20355a-a9f0-447b-ac4d-5c194650c6f9', 'CT-14-06', '66ac0435-126d-4569-83fc-1888f69aa2cf', 6, NULL, 'Xác định tỷ trọng khối, khối lượng thể tích của BTN đã đầm nén', 'Tổ mẫu', 'TCVN 8860-5; T166', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.916', '2026-11-26 12:35:06.916');
INSERT INTO public.test_parameter VALUES ('b3eb5f4b-8401-4351-88ec-645230bd1618', 'CT-14-07', '66ac0435-126d-4569-83fc-1888f69aa2cf', 7, NULL, 'Xác định độ chảy nhựa', 'Mẫu', 'TCVN 8860-6', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.919', '2026-11-26 12:35:06.919');
INSERT INTO public.test_parameter VALUES ('82db1888-246b-43a9-af1c-42c898dce6a7', 'CT-14-08', '66ac0435-126d-4569-83fc-1888f69aa2cf', 8, 'DA.28003', 'Xác định độ rỗng cốt liệu', 'Tổ mẫu', 'TCVN 8860-9; T269; D3203', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.92', '2026-11-26 12:35:06.92');
INSERT INTO public.test_parameter VALUES ('3b92b499-7024-4f44-ad9c-dbc261fcf2cc', 'CT-14-09', '66ac0435-126d-4569-83fc-1888f69aa2cf', 9, 'DA.28003', 'Xác định độ rỗng dư', 'Tổ mẫu', 'TCVN 8860-10', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.922', '2026-11-26 12:35:06.922');
INSERT INTO public.test_parameter VALUES ('4bc63ff1-fe10-4b6f-a1ec-331a1702a79e', 'CT-14-10', '66ac0435-126d-4569-83fc-1888f69aa2cf', 10, 'DA.28003', 'Xác định độ rỗng lấp đầy nhựa', 'Tổ mẫu', 'TCVN 8860-10', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.924', '2026-11-26 12:35:06.924');
INSERT INTO public.test_parameter VALUES ('4e01be69-403f-400e-8784-9014976fa72f', 'CT-14-11', '66ac0435-126d-4569-83fc-1888f69aa2cf', 11, NULL, 'Khoan lấy mẫu lõi bê tông nhựa', 'Viên', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.926', '2026-11-26 12:35:06.926');
INSERT INTO public.test_parameter VALUES ('011a7746-8c37-4a26-949f-a6e0b0418ef6', 'CT-14-12', '66ac0435-126d-4569-83fc-1888f69aa2cf', 12, NULL, 'Xác định hệ số độ chặt lu lèn của bê tông nhựa', 'Tổ mẫu', 'TCVN 8860-8; T230', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.928', '2026-11-26 12:35:06.928');
INSERT INTO public.test_parameter VALUES ('f0dc955d-7ae4-4c89-8d41-b324adbb2503', 'CT-14-13', '66ac0435-126d-4569-83fc-1888f69aa2cf', 13, NULL, 'Xác định tỷ lệ P0,075/Pae', 'Mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.93', '2026-11-26 12:35:06.93');
INSERT INTO public.test_parameter VALUES ('5b283c6f-4a1e-41c4-9a9c-6f5e107caf55', 'CT-14-14', '66ac0435-126d-4569-83fc-1888f69aa2cf', 14, NULL, 'Xác định chiều dày màng nhựa', 'Mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.932', '2026-11-26 12:35:06.932');
INSERT INTO public.test_parameter VALUES ('877d9c87-d419-4c97-8d22-3a68ad5689e0', 'CT-15-01', '3c8c9206-afe1-44e7-890e-16e4d411f2d6', 1, 'CQ.13101', 'Xác định độ chặt hiện trường bằng PP dao vòng (Thí nghiệm <5 điểm/ lần)', 'Điểm', '22TCN 02; T204', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.934', '2026-11-26 12:35:06.934');
INSERT INTO public.test_parameter VALUES ('1e37d1bd-1333-4f82-88af-dfb8634b152a', 'CT-15-02', '3c8c9206-afe1-44e7-890e-16e4d411f2d6', 2, 'CQ.13101', 'Xác định độ chặt hiện trường bằng PP dao vòng (Thí nghiệm >5 điểm/ lần)', 'Điểm', '22TCN 02; T204', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.936', '2026-11-26 12:35:06.936');
INSERT INTO public.test_parameter VALUES ('4d4b22f1-0693-4c20-8f11-a9090372f227', 'CT-15-03', '3c8c9206-afe1-44e7-890e-16e4d411f2d6', 3, 'CQ.13201', 'Xác định độ chặt hiện trường bằng PP rót cát (Thí nghiệm <5 điểm/ lần)', 'Điểm', '222TCN 346; T191 (D1556)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.938', '2026-11-26 12:35:06.938');
INSERT INTO public.test_parameter VALUES ('1895211e-e438-4b21-9bf2-a41d4f5baca1', 'CT-15-04', '3c8c9206-afe1-44e7-890e-16e4d411f2d6', 4, 'CQ.13201', 'Xác định độ chặt hiện trường bằng PP rót cát (Thí nghiệm >5 điểm/ lần)', 'Điểm', '222TCN 346; T191 (D1556)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.941', '2026-11-26 12:35:06.941');
INSERT INTO public.test_parameter VALUES ('737d2f12-ccd0-4ccd-b0b4-0b05779adee2', 'CT-15-05', '3c8c9206-afe1-44e7-890e-16e4d411f2d6', 5, 'CQ.13201', 'Xác định độ ẩm của đất tại hiện trường', 'Mẫu', NULL, NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.943', '2026-11-26 12:35:06.943');
INSERT INTO public.test_parameter VALUES ('7fdfe8b4-f985-4354-b816-5cdd6d4453ee', 'CT-15-06', '3c8c9206-afe1-44e7-890e-16e4d411f2d6', 6, NULL, 'Xác định độ bằng phẳng của mặt đường bằng thước dài 3m', 'Vị trí', 'TCVN 8864; E1703', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.945', '2026-11-26 12:35:06.945');
INSERT INTO public.test_parameter VALUES ('2f54ad0a-2923-4df1-8416-0c5dd42e7d68', 'CT-15-07', '3c8c9206-afe1-44e7-890e-16e4d411f2d6', 7, 'CQ.14101', 'Xác định mô đun đàn hồi bằng PP sử dụng tấm ép cứng', 'Vị trí', '22TCN 211; TCVN 8861; D1196', 'Chưa bao gồm xe tải và vật liệu chất tải', NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.947', '2026-11-26 12:35:06.947');
INSERT INTO public.test_parameter VALUES ('c84d54cc-6e40-468c-b70a-2bec4186efa7', 'CT-15-08', '3c8c9206-afe1-44e7-890e-16e4d411f2d6', 8, NULL, 'Xác định mô đun biến dạng tại hiện trường bằng tấm nén phẳng', 'Vị trí', 'TCVN 9354', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.95', '2026-11-26 12:35:06.95');
INSERT INTO public.test_parameter VALUES ('e23a28c6-c9ea-409d-a42d-7509a9f53a5c', 'CT-15-09', '3c8c9206-afe1-44e7-890e-16e4d411f2d6', 9, 'CQ.19001', 'Xác định mô đun đàn hồi chung bằng cần đo võng Benkelman', 'Vị trí', 'TCVN 8867; T256 (D4695)', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.952', '2026-11-26 12:35:06.952');
INSERT INTO public.test_parameter VALUES ('45aaccf1-fcfd-4b6a-9396-aa23b661f5ae', 'CT-15-10', '3c8c9206-afe1-44e7-890e-16e4d411f2d6', 10, NULL, 'Xác định độ nhám mặt đường bằng phương pháp rắc cát', 'Vị trí', 'TCVN 8866; E965', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.954', '2026-11-26 12:35:06.954');
INSERT INTO public.test_parameter VALUES ('28498bab-929f-4f91-a62b-685a1f0fdd25', 'CT-15-11', '3c8c9206-afe1-44e7-890e-16e4d411f2d6', 11, 'DB.06003', 'Xác định cường độ nén của bê tông bằng súng bật nẩy', 'Cấu kiện', 'TCVN 9335; C805; C597', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.956', '2026-11-26 12:35:06.956');
INSERT INTO public.test_parameter VALUES ('75a1e5f8-b811-4282-b4e4-e120c9de3fbd', 'CT-15-12', '3c8c9206-afe1-44e7-890e-16e4d411f2d6', 12, 'CQ.16000', 'Cọc - Thí nghiệm tải trọng tĩnh ép dọc trục', 'Tấn', 'TCVN 9393; D1143', 'Thỏa thuận', NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.958', '2026-11-26 12:35:06.958');
INSERT INTO public.test_parameter VALUES ('853467aa-d67e-48df-b5a3-77c539ed4586', 'CT-15-13', '3c8c9206-afe1-44e7-890e-16e4d411f2d6', 13, 'CQ.18001', 'Cọc - Xác định độ đồng nhất của cọc bằng xung siêu âm', 'Mặt cắt', 'TCVN 9396; D6760', 'Thỏa thuận', NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.961', '2026-11-26 12:35:06.961');
INSERT INTO public.test_parameter VALUES ('fb696dae-f8c9-4cdb-8f50-2d2fbd5e86d1', 'CT-15-14', '3c8c9206-afe1-44e7-890e-16e4d411f2d6', 14, 'CQ.12001', 'Xác định CBR hiện trường', 'Vị trí', 'TCVN 8821; D4429', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.962', '2026-11-26 12:35:06.962');
INSERT INTO public.test_parameter VALUES ('199baefb-0e31-4e7c-9918-0990523292c3', 'CT-15-15', '3c8c9206-afe1-44e7-890e-16e4d411f2d6', 15, NULL, 'Thử nghiệm đo điện trở nối đất', 'Vị trí', 'TCVN 9385', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.965', '2026-11-26 12:35:06.965');
INSERT INTO public.test_parameter VALUES ('0997b638-1b00-480e-95ae-8bcf916521a2', 'CT-15-16', '3c8c9206-afe1-44e7-890e-16e4d411f2d6', 16, NULL, 'Chi phí đi lấy mẫu (trong phạm vi dự án)', 'Lần', 'TCVN 9385', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.967', '2026-11-26 12:35:06.967');
INSERT INTO public.test_parameter VALUES ('68feeabc-da46-460a-9acf-660b5879842e', 'CT-15-17', '3c8c9206-afe1-44e7-890e-16e4d411f2d6', 17, NULL, 'Chi phí đi lấy mẫu (ngoài phạm vi dự án)', 'Lần/ngày', 'TCVN 9385', 'Phương tiện đi lại do khách hàng bố trí', NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.969', '2026-11-26 12:35:06.969');
INSERT INTO public.test_parameter VALUES ('8f5b215e-f93c-42c4-aa77-5a906d90bf68', 'CT-16-01', '1f72f358-067b-4aac-b55d-5cfef8423441', 1, 'TT.26202', 'Xác định độ bền của lớp sơn theo phép thử cắt ô', 'Mẫu', 'TCVN 9395; 22TCN 257; D4308', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.971', '2026-11-26 12:35:06.971');
INSERT INTO public.test_parameter VALUES ('73e4a57c-e39a-40f4-b671-6f69cc3e5892', 'CT-16-02', '1f72f358-067b-4aac-b55d-5cfef8423441', 2, 'TT.26208', 'Xác định độ bền rửa trôi', 'Mẫu', 'TCVN 9395; 22TCN 257; D5891; API-13AB', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.973', '2026-11-26 12:35:06.973');
INSERT INTO public.test_parameter VALUES ('ea440e80-1ba8-411d-bc38-01103542e198', 'CT-16-03', '1f72f358-067b-4aac-b55d-5cfef8423441', 3, 'TT.26203', 'Xác định độ bền chu kỳ nóng lạnh của màng sơn', 'Mẫu', 'TCVN 9395; 22TCN 257; D6910; API-13AB', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.975', '2026-11-26 12:35:06.975');
INSERT INTO public.test_parameter VALUES ('c1800cc6-bd6a-49d5-8bf9-f2bf7ff0bed0', 'CT-16-04', '1f72f358-067b-4aac-b55d-5cfef8423441', 4, 'TT.26201', 'Xác định thời gian khô: Phương pháp A - Sử dụng máy ghi đường thẳng xác định thời gian khô', 'Mẫu', 'TCVN 9395; 22TCN 257; D4972; D1293; API-13B', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.977', '2026-11-26 12:35:06.977');
INSERT INTO public.test_parameter VALUES ('950de8b9-5250-4dca-bce6-b830080e950c', 'CT-16-05', '1f72f358-067b-4aac-b55d-5cfef8423441', 5, 'TT.26204', 'Xác định độ bền kiềm của màng sơn', 'Mẫu', 'TCVN 9395; 22TCN 257; D6910; API-13AB', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.98', '2026-11-26 12:35:06.98');
INSERT INTO public.test_parameter VALUES ('12c24468-b180-421f-b5d3-e8eef106c8a8', 'CT-16-06', '1f72f358-067b-4aac-b55d-5cfef8423441', 6, 'TT.26209', 'Xác định hàm lượng hợp chất hữ cơ bay hơi VOC', 'Mẫu', 'TCVN 9395; 22TCN 257; D4381', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.982', '2026-11-26 12:35:06.982');
INSERT INTO public.test_parameter VALUES ('161431cb-8a5a-406a-8a8d-4012d3f54794', 'CT-17-01', '6ba996cf-6e87-4796-a19c-18b966736709', 1, 'TT.26202', 'Xác định Độ mịn, phần còn lại trên sàng 0,09 mm', 'Mẫu', 'TCVN 9395; 22TCN 257; D4308', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.985', '2026-11-26 12:35:06.985');
INSERT INTO public.test_parameter VALUES ('b871b4f7-a0bc-406c-9bcd-21b29ce8cb09', 'CT-17-02', '6ba996cf-6e87-4796-a19c-18b966736709', 2, 'TT.26208', 'Xác định thời gian đông kết', 'Mẫu', 'TCVN 9395; 22TCN 257; D5891; API-13AB', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.987', '2026-11-26 12:35:06.987');
INSERT INTO public.test_parameter VALUES ('64aac82b-0b4f-42a0-831f-dc09c8f36bfb', 'CT-17-03', '6ba996cf-6e87-4796-a19c-18b966736709', 3, 'TT.26203', 'Xác định độ giữ nước', 'Mẫu', 'TCVN 9395; 22TCN 257; D6910; API-13AB', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.989', '2026-11-26 12:35:06.989');
INSERT INTO public.test_parameter VALUES ('e2d5a660-3c79-4a32-8824-08d8ba789fb6', 'CT-17-04', '6ba996cf-6e87-4796-a19c-18b966736709', 4, 'TT.26201', 'Xác định cường độ bám dính ở điều kiện tiêu chuẩn', 'Mẫu', 'TCVN 9395; 22TCN 257; D4972; D1293; API-13B', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.991', '2026-11-26 12:35:06.991');
INSERT INTO public.test_parameter VALUES ('35674fc0-84b8-4920-b388-39466f979627', 'CT-17-05', '6ba996cf-6e87-4796-a19c-18b966736709', 5, 'TT.26204', 'Xác định cường độ bám dính sau khi ngâm nước 72 h', 'Mẫu', 'TCVN 9395; 22TCN 257; D6910; API-13AB', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.993', '2026-11-26 12:35:06.993');
INSERT INTO public.test_parameter VALUES ('67af6dba-4cbb-40f5-b15b-05a6e287c855', 'CT-17-06', '6ba996cf-6e87-4796-a19c-18b966736709', 6, 'TT.26209', 'Xác định cường độ bám dính sau khi thử chu kỳ sốc nhiệt', 'Mẫu', 'TCVN 9395; 22TCN 257; D4381', NULL, NULL, NULL, false, NULL, true, true, '2026-11-26 12:35:06.995', '2026-11-26 12:35:06.995');
INSERT INTO public.test_parameter VALUES ('f2c7fe7b-f79c-4dbc-917e-3dabbdb8f808', 'CT-02-14', '84fa72e7-b21e-471b-9c05-db6ca7d76450', 14, NULL, 'Xác định hàm lượng ion clorua (Cl⁻) tan trong axit', 'Mẫu', 'TCVN 7572-15', 'Bổ sung – chưa có trong bảng giá', NULL, NULL, false, NULL, true, true, '2026-11-26 14:57:17.123', '2026-11-26 14:57:17.123');
INSERT INTO public.test_parameter VALUES ('724c8a81-8e5b-4c6d-8822-790958afc3fd', 'CT-02-15', '84fa72e7-b21e-471b-9c05-db6ca7d76450', 15, NULL, 'Xác định khả năng phản ứng kiềm – silic (phương pháp hóa)', 'Mẫu', 'TCVN 7572-14', 'Bổ sung – chưa có trong bảng giá', NULL, NULL, false, NULL, true, true, '2026-11-26 14:57:17.137', '2026-11-26 14:57:17.137');
INSERT INTO public.test_parameter VALUES ('b9dce39f-72a4-4a6a-88e8-876a784569cf', 'CT-03-19', '864cc77d-f0cd-4824-b9be-4a7ff2e9e29f', 19, NULL, 'Xác định hàm lượng ion clorua (Cl⁻) tan trong axit', 'Mẫu', 'TCVN 7572-15', 'Bổ sung – chưa có trong bảng giá', NULL, NULL, false, NULL, true, true, '2026-11-26 14:57:17.139', '2026-11-26 14:57:17.139');
INSERT INTO public.test_parameter VALUES ('aab9608a-fa0f-45dd-8ec0-b98165aff897', 'CT-03-20', '864cc77d-f0cd-4824-b9be-4a7ff2e9e29f', 20, NULL, 'Xác định khả năng phản ứng kiềm – silic (phương pháp hóa)', 'Mẫu', 'TCVN 7572-14', 'Bổ sung – chưa có trong bảng giá', NULL, NULL, false, NULL, true, true, '2026-11-26 14:57:17.141', '2026-11-26 14:57:17.141');
INSERT INTO public.test_parameter VALUES ('6369393c-6cfb-4b46-ac51-21049c3e7d83', 'CT-18-01', '4aa8cf72-fd6d-4799-83d5-7d9e87495bc2', 1, NULL, 'Cường độ bám dính khi kéo – điều kiện tiêu chuẩn', 'Mẫu', 'TCVN 7899-2', 'Bổ sung – chưa có trong bảng giá', NULL, NULL, false, NULL, true, true, '2026-11-26 15:03:37.422', '2026-11-26 15:03:37.422');
INSERT INTO public.test_parameter VALUES ('3a23c4db-f9c2-4f26-98a6-c4f6c70f0891', 'CT-18-02', '4aa8cf72-fd6d-4799-83d5-7d9e87495bc2', 2, NULL, 'Cường độ bám dính khi kéo – sau ngâm nước', 'Mẫu', 'TCVN 7899-2', 'Bổ sung – chưa có trong bảng giá', NULL, NULL, false, NULL, true, true, '2026-11-26 15:03:37.435', '2026-11-26 15:03:37.435');
INSERT INTO public.test_parameter VALUES ('79aa7855-b967-470d-b557-73012b0b06ec', 'CT-18-03', '4aa8cf72-fd6d-4799-83d5-7d9e87495bc2', 3, NULL, 'Cường độ bám dính khi kéo – sau lão hóa nhiệt', 'Mẫu', 'TCVN 7899-2', 'Bổ sung – chưa có trong bảng giá', NULL, NULL, false, NULL, true, true, '2026-11-26 15:03:37.436', '2026-11-26 15:03:37.436');
INSERT INTO public.test_parameter VALUES ('442dab6f-7659-4e2b-875c-5da7721f89cb', 'CT-18-04', '4aa8cf72-fd6d-4799-83d5-7d9e87495bc2', 4, NULL, 'Cường độ bám dính khi kéo – sau chu kỳ đóng băng – tan băng', 'Mẫu', 'TCVN 7899-2', 'Bổ sung – chưa có trong bảng giá', NULL, NULL, false, NULL, true, true, '2026-11-26 15:03:37.438', '2026-11-26 15:03:37.438');
INSERT INTO public.test_parameter VALUES ('1f16df1a-1f54-4634-877d-a3b4e6e781d4', 'CT-18-05', '4aa8cf72-fd6d-4799-83d5-7d9e87495bc2', 5, NULL, 'Thời gian mở', 'Mẫu', 'TCVN 7899-2', 'Bổ sung – chưa có trong bảng giá', NULL, NULL, false, NULL, true, true, '2026-11-26 15:03:37.44', '2026-11-26 15:03:37.44');
INSERT INTO public.test_parameter VALUES ('fb120040-2085-45e6-b72a-fe29a0533fbc', 'CT-19-01', '0c5b03c3-f13d-4bd2-886c-a305ecca742e', 1, NULL, 'Màu sắc và ngoại quan', 'Mẫu', 'TCVN 8699', 'Bổ sung – chưa có trong bảng giá', NULL, NULL, false, NULL, true, true, '2026-11-26 15:03:37.441', '2026-11-26 15:03:37.441');
INSERT INTO public.test_parameter VALUES ('8a50b777-461e-461a-9867-f6769e560db1', 'CT-19-02', '0c5b03c3-f13d-4bd2-886c-a305ecca742e', 2, NULL, 'Kích thước (đường kính ngoài, độ dày thành, bước ren, chiều cao ren)', 'Mẫu', 'TCVN 8699', 'Bổ sung – chưa có trong bảng giá', NULL, NULL, false, NULL, true, true, '2026-11-26 15:03:37.443', '2026-11-26 15:03:37.443');
INSERT INTO public.test_parameter VALUES ('baf01f40-0b1b-45e3-9e9a-088058d2cea6', 'CT-19-03', '0c5b03c3-f13d-4bd2-886c-a305ecca742e', 3, NULL, 'Độ bền nén', 'Mẫu', 'TCVN 8699', 'Bổ sung – chưa có trong bảng giá', NULL, NULL, false, NULL, true, true, '2026-11-26 15:03:37.444', '2026-11-26 15:03:37.444');
INSERT INTO public.test_parameter VALUES ('0f906268-95f4-4cf7-9883-592eead29720', 'CT-19-04', '0c5b03c3-f13d-4bd2-886c-a305ecca742e', 4, NULL, 'Nhiệt độ hóa mềm Vicat', 'Mẫu', 'TCVN 6147-1', 'Bổ sung – chưa có trong bảng giá', NULL, NULL, false, NULL, true, true, '2026-11-26 15:03:37.45', '2026-11-26 15:03:37.45');
INSERT INTO public.test_parameter VALUES ('4da07330-0586-4fea-9555-c84779846e0a', 'CT-19-05', '0c5b03c3-f13d-4bd2-886c-a305ecca742e', 5, NULL, 'Điện áp đánh thủng', 'Mẫu', 'TCVN 8699', 'Bổ sung – chưa có trong bảng giá', NULL, NULL, false, NULL, true, true, '2026-11-26 15:03:37.452', '2026-11-26 15:03:37.452');
INSERT INTO public.test_parameter VALUES ('582faeae-9ae0-4229-88d7-73aba7e166fb', 'CT-19-06', '0c5b03c3-f13d-4bd2-886c-a305ecca742e', 6, NULL, 'Độ hấp thụ nước', 'Mẫu', 'TCVN 8699', 'Bổ sung – chưa có trong bảng giá', NULL, NULL, false, NULL, true, true, '2026-11-26 15:03:37.453', '2026-11-26 15:03:37.453');
INSERT INTO public.test_parameter VALUES ('f8c33d35-b643-413e-b862-22fb7dfc5a7c', 'CT-19-07', '0c5b03c3-f13d-4bd2-886c-a305ecca742e', 7, NULL, 'Nén biến dạng và độ hồi phục', 'Mẫu', 'TCVN 8699', 'Bổ sung – chưa có trong bảng giá', NULL, NULL, false, NULL, true, true, '2026-11-26 15:03:37.455', '2026-11-26 15:03:37.455');
INSERT INTO public.test_parameter VALUES ('2dce5409-2069-4721-a529-372c6ebb0318', 'CT-19-08', '0c5b03c3-f13d-4bd2-886c-a305ecca742e', 8, NULL, 'Thử cháy', 'Mẫu', 'TCVN 8699', 'Bổ sung – chưa có trong bảng giá', NULL, NULL, false, NULL, true, true, '2026-11-26 15:03:37.456', '2026-11-26 15:03:37.456');
INSERT INTO public.test_parameter VALUES ('5b7e8e73-a9dc-4711-b837-332c82c5caa9', 'CT-19-09', '0c5b03c3-f13d-4bd2-886c-a305ecca742e', 9, NULL, 'Độ bền màu trong dung dịch', 'Mẫu', 'TCVN 8699', 'Bổ sung – chưa có trong bảng giá', NULL, NULL, false, NULL, true, true, '2026-11-26 15:03:37.458', '2026-11-26 15:03:37.458');
INSERT INTO public.test_parameter VALUES ('e7f7926a-5259-4b29-b101-4dfacb95e362', 'CT-19-10', '0c5b03c3-f13d-4bd2-886c-a305ecca742e', 10, NULL, 'Độ bền hóa chất', 'Mẫu', 'TCVN 8699', 'Bổ sung – chưa có trong bảng giá', NULL, NULL, false, NULL, true, true, '2026-11-26 15:03:37.46', '2026-11-26 15:03:37.46');
INSERT INTO public.test_parameter VALUES ('2e0149df-e7b4-4e0a-9713-7ee1409ac3d1', 'CT-19-11', '0c5b03c3-f13d-4bd2-886c-a305ecca742e', 11, NULL, 'Độ bền áp suất thủy tĩnh', 'Mẫu', 'TCVN 6149', 'Bổ sung – chưa có trong bảng giá', NULL, NULL, false, NULL, true, true, '2026-11-26 15:03:37.461', '2026-11-26 15:03:37.461');
INSERT INTO public.test_parameter VALUES ('e3d30ffc-f1e6-4685-9db9-ad7fbe37964a', 'CT-19-12', '0c5b03c3-f13d-4bd2-886c-a305ecca742e', 12, NULL, 'Tính uốn cong', 'Mẫu', 'TCVN 8699', 'Bổ sung – chưa có trong bảng giá', NULL, NULL, false, NULL, true, true, '2026-11-26 15:03:37.463', '2026-11-26 15:03:37.463');


--
-- Data for Name: test_price; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.test_price VALUES ('7d61d502-e362-4103-a672-29d8db58aeb8', 'de703758-3546-4944-a39e-10ba2a4a2f27', 150000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.494');
INSERT INTO public.test_price VALUES ('46a2bd2a-7daf-4fb5-9250-ff16798e9b99', 'ce62917c-e411-4724-9a3e-f3e2cee04673', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.499');
INSERT INTO public.test_price VALUES ('7b59b146-9e82-435b-925c-c48c0e32ecc2', '3f77e281-5b18-46fd-85ca-bc7a9434247d', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.502');
INSERT INTO public.test_price VALUES ('8162db6e-6c3d-49fa-b69e-cfee27946db3', 'efd6e766-dd4a-4a90-b5e4-e3fef8d2ee51', 190000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.507');
INSERT INTO public.test_price VALUES ('e90cb338-9926-4300-819d-1711efa1fb1d', 'e209d137-81c6-4d7d-bf72-c6bf175714e0', 500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.509');
INSERT INTO public.test_price VALUES ('cdcbbf69-489b-40fd-afaf-5691e9a7de37', '1147dfd5-9d7c-4784-8782-f21a8ed12da5', 150000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.512');
INSERT INTO public.test_price VALUES ('086c4e66-d145-49ae-ba8f-cea4070e6d2b', '169d2052-c3b6-4b89-b9c0-fb72e566d04c', 200000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.515');
INSERT INTO public.test_price VALUES ('bdd81e85-4d65-4e30-91d4-25c1d8b3c8a2', '8ccb6600-2367-4a17-b3dc-7b2e9da44948', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.518');
INSERT INTO public.test_price VALUES ('82de9857-e59f-48ae-bcb0-ff6cda020458', 'd702efd8-b5da-4fa9-bac5-cdf837677830', 400000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.521');
INSERT INTO public.test_price VALUES ('5fe316e0-0a77-4bc7-b7cd-e84892a32621', '447bc433-4028-4cac-817c-77e6f4350ad9', 100000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.523');
INSERT INTO public.test_price VALUES ('05410be4-b6ca-423a-82da-fb32fd241ec1', 'b8472d5e-0ef0-468c-9b24-29b6ace4b37a', 200000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.526');
INSERT INTO public.test_price VALUES ('b109fd1b-6052-483a-bd04-65751eb3b971', '34e57e34-5241-4098-b3e8-6ee6f65bc43d', 200000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.528');
INSERT INTO public.test_price VALUES ('86783651-8a88-4ebd-ae81-861d12f2f89f', '0152cd57-140f-4e6e-88d9-5243a063d22e', 1000000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.532');
INSERT INTO public.test_price VALUES ('ffd2596e-c9d5-43b7-899c-4de1f9ace0f7', 'e70272b9-9d26-451c-b711-28da68fbef56', 150000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.534');
INSERT INTO public.test_price VALUES ('986d21b5-39a2-48aa-b10f-6d836a713280', 'aea03254-8889-42de-bdd9-784fda60ecd9', 2000000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.536');
INSERT INTO public.test_price VALUES ('f9aea442-0baf-4324-83a2-d195cebec4e2', '79c583b7-3636-4ca4-9a9a-3c21a331f859', 1000000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.539');
INSERT INTO public.test_price VALUES ('f19f6212-9713-46a2-bef8-754a9f273041', '8e2b809f-2114-49d2-9fe4-9ef6d211631b', 300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.542');
INSERT INTO public.test_price VALUES ('1cd94407-ae7c-4ed9-b304-3ec125b31412', '03867817-58e7-4a06-b097-bff3215f0ad3', 1200000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.545');
INSERT INTO public.test_price VALUES ('0d3e79c0-c395-4abb-a67c-e46abd9150f1', '68bef6f7-c936-49bc-ac30-95d88a3ef2f6', 350000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.547');
INSERT INTO public.test_price VALUES ('f30b5790-50a3-4e8d-b9d5-d695a7c65260', '30b30459-0a5f-4cea-9249-2d725df7cf07', 300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.55');
INSERT INTO public.test_price VALUES ('fd5cf582-4071-4aa5-8e87-fd1034fcf09b', 'd8caa041-4b65-4318-a520-9f87a507fb2c', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.553');
INSERT INTO public.test_price VALUES ('370c1697-ea67-42ac-ae05-2a0485cecf70', 'a80153c4-caf6-4139-8eeb-0ff162bd96c1', 200000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.555');
INSERT INTO public.test_price VALUES ('5c02451f-ccd6-4bd0-8ef2-66e7440330ec', '1feb0ce7-9cbb-424b-b8a4-0a5a266cbf38', 450000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.558');
INSERT INTO public.test_price VALUES ('4d4d4620-735c-4a4b-857c-4f10f7202da1', '859df3db-b142-447e-b545-e45160a43141', 150000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.561');
INSERT INTO public.test_price VALUES ('197a9ece-1ee2-4275-8431-7153557314cc', 'dbd3b053-1395-4833-b5c4-f03c71c58b09', 150000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.563');
INSERT INTO public.test_price VALUES ('4a0a004f-481a-4cad-9124-ddb9dc906cfb', '4ecc9c8e-f5fe-44c9-b560-75d2dc5428f1', 150000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.566');
INSERT INTO public.test_price VALUES ('7b3da823-e1d3-4eb3-bd06-6263380d75d6', '9571bda8-df56-4464-ad58-df7211a1da05', 150000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.569');
INSERT INTO public.test_price VALUES ('66e230aa-ef7d-4437-af44-6eded62bd5ba', '402638b6-c7cb-40d7-a367-4f458e544328', 1200000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.571');
INSERT INTO public.test_price VALUES ('ec42a042-12cf-4fc5-ab70-ba30ed375620', '7f365fbd-9e9b-433b-8bac-20b7c1825a49', 1200000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.574');
INSERT INTO public.test_price VALUES ('e813eed1-dd5f-4334-9492-d9bac5ba0959', '28b7ea54-8aef-4219-b24c-7f2cb373e859', 400000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.576');
INSERT INTO public.test_price VALUES ('913b326b-9348-4381-a541-2bdb47a8f060', 'ffc7c454-ca0d-43d3-9aaa-e8e0c8f90249', 400000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.578');
INSERT INTO public.test_price VALUES ('4eba3ebc-9ad4-49c5-b7b4-576395db6b89', 'd082c0fe-bc4b-4cc0-aa6c-5e050d7b27ab', 750000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.58');
INSERT INTO public.test_price VALUES ('1099dfa2-91f2-406b-a49b-316ec06babce', '6a12a9ca-8c49-4e65-af9b-f117dff1391d', 400000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.586');
INSERT INTO public.test_price VALUES ('30a0d088-c1cb-4f3d-b14b-287840077f15', '2a6ddc90-f484-40f8-b69b-a89de0db9e2d', 5000000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.589');
INSERT INTO public.test_price VALUES ('64e8c599-9f8f-472e-847b-223c4b29362b', '25c194f9-21d7-47a5-99c6-a692d2a6773e', 1000000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.592');
INSERT INTO public.test_price VALUES ('e674ee18-5f82-474b-b6df-207e5b81e5fa', '5f0835ea-af61-4cb0-9cb3-df30be1a5505', 400000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.594');
INSERT INTO public.test_price VALUES ('820cc38b-8534-4af7-9076-581d86fabf77', 'b5e8374f-4b5b-4ad9-a2b3-7e5c08a32edd', 1200000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.596');
INSERT INTO public.test_price VALUES ('d05c646e-49f3-4c38-b5ec-273f2ed74158', '449184e5-0247-44f8-8cd1-0f156da3c420', 300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.598');
INSERT INTO public.test_price VALUES ('5b92c8cc-8226-4508-a443-23ace9bf33bb', 'a56f8baf-5535-4de8-a553-2b541eadb755', 3000000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.6');
INSERT INTO public.test_price VALUES ('e9af29e6-0713-4004-a488-d6efe3d680a0', 'b4cfab57-432f-4688-a02f-ddfa3587e453', 500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.604');
INSERT INTO public.test_price VALUES ('42917549-bb85-425f-9ed7-a5cac6c47f6c', '42b4a9e1-fa24-40d1-bfd9-27506c80d247', 100000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.606');
INSERT INTO public.test_price VALUES ('4a908078-59f6-4ac5-9ac6-13aaf3c68f89', 'f2fa8666-32dd-4abe-92fd-e16e42f07015', 150000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.607');
INSERT INTO public.test_price VALUES ('dddf4799-5510-4d80-9b27-37792d8591dc', 'b2bcc721-667e-4988-a39d-de2a49307ac0', 400000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.61');
INSERT INTO public.test_price VALUES ('d4414c3b-4d03-466f-ad00-91e2ed766217', '3529287c-3bb0-4a45-bc38-f774fb8f5840', 900000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.612');
INSERT INTO public.test_price VALUES ('85c4e2c7-6962-44e5-9f62-674a438f0aa1', 'bb70b634-34fd-4491-9a17-2ca73b2100d3', 150000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.615');
INSERT INTO public.test_price VALUES ('3c378561-06ed-44d3-9dc5-8d137e9ad356', '85b060a8-8f63-4686-a3ed-9253097ab68b', 850000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.618');
INSERT INTO public.test_price VALUES ('404bc64f-1814-4f16-99cf-128052f54946', '2521a289-c0bc-4939-8817-f0ecb95b08a4', 750000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.62');
INSERT INTO public.test_price VALUES ('637bbced-ecde-455e-89cc-cf7a37e80acc', '44795568-a4bd-43a9-9003-ff77311aee68', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.622');
INSERT INTO public.test_price VALUES ('d29da11d-de18-4e01-86b9-445dcfca4518', 'b377cf81-d769-4e99-a7d4-f79dfc7603fb', 150000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.624');
INSERT INTO public.test_price VALUES ('74759b6c-1b4b-415b-9e6b-bd69e29fc973', 'af97809d-b7dc-4c7d-bb77-6c4abe4e8ac0', 450000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.627');
INSERT INTO public.test_price VALUES ('ac12356e-e8cc-4564-a6b4-5aebb9d197da', '38c3048b-c785-4b3e-ad3e-18a78c760604', 200000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.631');
INSERT INTO public.test_price VALUES ('a303a637-9537-4f8a-bfc7-e44966f1c847', '3345e489-79c7-4b06-a745-294c88ca6e96', 200000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.633');
INSERT INTO public.test_price VALUES ('ebf78b8e-7c03-41de-8e91-79b510523995', '7e27e778-3ee0-47e2-a9a9-69544547e051', 220000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.636');
INSERT INTO public.test_price VALUES ('88979bd5-841d-4f2e-94e8-7235b137d2d6', 'cadc65b6-515a-4229-ab4f-27af2496ad34', 220000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.638');
INSERT INTO public.test_price VALUES ('79d9b160-79f1-4725-a06b-92c0040baa5a', '51809d3b-8c80-46db-a5c3-56edaa39a2f4', 300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.64');
INSERT INTO public.test_price VALUES ('59454846-1be5-4f33-bb56-127716c1b138', 'fc630d83-b4f1-4843-9ee6-f886281d9f8b', 450000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.642');
INSERT INTO public.test_price VALUES ('be678403-5bbf-41d8-91e1-6cc0cb2cbede', 'a1118b95-7faf-4b40-90a3-63d65ad9bd1e', 800000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.644');
INSERT INTO public.test_price VALUES ('3cf53d43-dc84-4201-b41f-ec182f070435', '061193c6-fabf-4a18-bbbe-ab0c2ae40447', 1000000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.647');
INSERT INTO public.test_price VALUES ('6bcd0a3a-ca3d-4701-9145-40b5c29d56d1', '99fde212-89d7-4e96-af8e-14363a7a6aea', 1200000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.65');
INSERT INTO public.test_price VALUES ('d9281817-ee96-4f36-89c1-f90fb04a549a', '722ed701-ef56-4e46-b504-4f1709b70700', 1400000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.653');
INSERT INTO public.test_price VALUES ('b91bf64a-6f22-4993-88f6-313963b96f99', 'c28b356c-28c5-4d19-8418-717e6de41dbd', 1600000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.655');
INSERT INTO public.test_price VALUES ('6d3b4f9a-e1d9-4ba2-90dd-48b9d87aed30', '2ac4fd0f-3b52-4dad-8118-1a51fe876bb8', 1800000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.658');
INSERT INTO public.test_price VALUES ('6bf4ca46-e429-4bb3-af44-70c11f8aebb8', 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 120000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.66');
INSERT INTO public.test_price VALUES ('d126105a-d8d6-48cd-a644-11f5d3974dd0', 'e72c8ddd-2233-4a96-9ece-2f49eff11518', 150000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.662');
INSERT INTO public.test_price VALUES ('3f30adef-18b1-4f09-a39b-127cb2f00200', '23971d6a-da8c-48c5-bb16-040f9ac10093', 40000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.665');
INSERT INTO public.test_price VALUES ('3634205a-80dd-4570-96b8-e8b5cc887fe9', '8eaddb0c-dd22-40a6-ac79-de54fe2e6e11', 150000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.668');
INSERT INTO public.test_price VALUES ('4af3f3e3-62a3-4e18-a80a-26a8293c7ed4', 'eb540a9c-97b6-4506-abb3-c676edd9b759', 150000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.671');
INSERT INTO public.test_price VALUES ('e5384785-ff82-4654-b143-7f0f9e1019ba', 'afabdc0b-cf49-4089-83b0-98550d5515ce', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.674');
INSERT INTO public.test_price VALUES ('b8dbe707-9355-4fac-a669-7cfc4cf6806a', '6a2e9983-b6cc-4ebf-813a-9c0fca187f0f', 350000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.676');
INSERT INTO public.test_price VALUES ('ea90aa41-3b9e-45b5-8833-35a498877ba5', 'c1911df1-8045-4dac-8217-fecec322a0af', 500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.684');
INSERT INTO public.test_price VALUES ('e5ec1cc7-f99c-44bb-a9fe-d5f39674fff1', '523439a6-a9b1-4a31-8683-5fb822f7bde2', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.687');
INSERT INTO public.test_price VALUES ('322e2d5b-d4a6-43f8-8979-0b6ad6a55e20', 'fd3361c1-3768-4a70-835a-d897d8101f09', 1300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.689');
INSERT INTO public.test_price VALUES ('cc903c22-14e3-452f-8041-ba19ab61997e', 'a51655fd-6322-44fe-80bf-9962d8cbf452', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.692');
INSERT INTO public.test_price VALUES ('fdedc534-d245-4e63-bc59-f76c027690b9', 'd99e847d-1b9e-4e3d-bb41-360d8423d0b2', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.694');
INSERT INTO public.test_price VALUES ('e3563171-1bc8-435f-a8ce-569cd35612ef', 'c00c99b4-8974-437a-8a6e-545d96cb8533', 200000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.697');
INSERT INTO public.test_price VALUES ('72a0ae18-02b4-4f0a-a3d9-be3bca21bbc2', '30fae2d2-f356-40c2-9880-e8fd88cd6d89', 150000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.7');
INSERT INTO public.test_price VALUES ('3757b9f6-447f-467f-93b5-addcefd1b5db', '02757e63-2a81-4a35-9736-2a29e4443a10', 60000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.702');
INSERT INTO public.test_price VALUES ('ab343d0c-130f-4d95-8d64-5f9ccd1fc18b', '507b216b-75b6-44f5-ad47-3e3c2c3c5e6a', 120000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.705');
INSERT INTO public.test_price VALUES ('df7ad352-a373-4db4-ac04-8cd372c82d6e', '3c2d1893-0ca0-4787-967f-8e4bb438b61d', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.707');
INSERT INTO public.test_price VALUES ('75c80af4-8474-4bb3-aaf5-0ad94dd03564', '5fe2bc29-36a7-44f4-897a-a49b7a5fb2e0', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.71');
INSERT INTO public.test_price VALUES ('8663b296-9503-4cf2-9269-05c7c755cfc6', '78ba5f4c-36ae-4c5c-9072-fd6061001aba', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.712');
INSERT INTO public.test_price VALUES ('cd6da6f1-d03d-4492-a7e0-d8e0a7c68074', 'c4195fec-5f33-4ff6-bacb-151ee6a57a7c', 180000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.714');
INSERT INTO public.test_price VALUES ('fcd589bb-5191-412f-82c1-19d47fb3b885', '4631a7f8-25fa-4d02-8e82-c0fec586028e', 200000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.718');
INSERT INTO public.test_price VALUES ('c32f60f6-af82-41fe-a8e5-f0b46fd370f3', '4a652f28-1a96-450a-8c1a-946c9ccecf20', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.72');
INSERT INTO public.test_price VALUES ('ffe1ae69-65ce-4efb-b7b6-f7834f81cd25', '34c80bab-661d-4468-8533-46e12901628c', 1000000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.721');
INSERT INTO public.test_price VALUES ('5ecb5cc5-6ef2-40fc-bd1f-41bddd4686ea', '3b2fc57c-34d9-4c03-bfbd-165d5c16b1bf', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.724');
INSERT INTO public.test_price VALUES ('f02fe370-ad62-4f7d-812b-c1264c55f7c8', '770b7c09-8a86-4f7a-926a-c85e853b7cc4', 150000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.726');
INSERT INTO public.test_price VALUES ('130ad8ca-22e7-4422-843f-10615085e707', '19f5ffe1-d3c1-4efe-9ae1-39e4a03e2b3e', 900000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.728');
INSERT INTO public.test_price VALUES ('ae059252-308a-48d9-8e1b-fdaf2bd0515a', 'e64d88f4-5908-4d5e-b270-0a6e8c693864', 400000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.731');
INSERT INTO public.test_price VALUES ('5aeaef18-0e14-472c-a72b-a1a685b5927a', '0dff3d34-04c4-4fc5-93cf-144162a80c41', 650000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.733');
INSERT INTO public.test_price VALUES ('8417448b-536a-4b49-8959-f96e53a79f18', 'f5e28cac-f8c2-43fa-be30-503c529891aa', 850000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.736');
INSERT INTO public.test_price VALUES ('91c84c09-be2d-4025-999c-4039f5da122d', '62895117-57b7-4fe8-bc95-1eb5d9f0cbe1', 1100000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.739');
INSERT INTO public.test_price VALUES ('c5feebf9-1e73-47e0-b67a-43a501e6180a', '8bc8cafb-a9d6-4dc6-b183-f169176d404e', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.741');
INSERT INTO public.test_price VALUES ('50d79aee-e9dc-46f1-9367-5f826b549228', '961b1082-60b0-4289-bef7-0d78e8559106', 2000000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.743');
INSERT INTO public.test_price VALUES ('1646cc03-7720-455c-8a77-11d0faa72cd2', '756bffb2-169e-4d92-a98c-dc8f9b1d38a4', 1000000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.745');
INSERT INTO public.test_price VALUES ('791c5a05-c9fb-4306-9f8c-8133e2d52344', '3322eeb7-e649-4ac1-ae47-e1e2d9f96f43', 300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.747');
INSERT INTO public.test_price VALUES ('933a840d-9704-4212-9777-d3e51824151b', 'c49c3e5d-cb0b-4e99-bb4b-422158772a77', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.75');
INSERT INTO public.test_price VALUES ('7abb084a-f53b-437b-a3e6-e79d1d96c710', '3684674c-4736-4853-9abb-17ce2911df29', 100000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.752');
INSERT INTO public.test_price VALUES ('577dad35-0961-4945-9cc2-f72513530b8e', '697faf75-2435-4926-acef-b51b0d8fc93b', 300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.754');
INSERT INTO public.test_price VALUES ('da668ca4-e0c7-4d16-aa3e-0317c999d835', '2d206d98-3121-458d-b91c-4eca912378bc', 1500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.756');
INSERT INTO public.test_price VALUES ('6e6c0a96-c6d7-4922-9bdc-4dbcff2689f6', '2c98cc0f-1dfa-49be-91d8-3b79a881a57a', 300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.758');
INSERT INTO public.test_price VALUES ('ee277fea-a64e-4f09-bbef-47f4ffea1d44', 'bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', 1500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.76');
INSERT INTO public.test_price VALUES ('2c5a9e75-f727-40a7-bef6-cf4c6eb11569', '4c64ba65-54ab-46f9-acb8-89a749e057db', 450000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.762');
INSERT INTO public.test_price VALUES ('15030126-7403-426a-8c17-339bfd748abd', '9131e9f0-65ef-4cb0-b209-fccbdd0397b9', 350000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.765');
INSERT INTO public.test_price VALUES ('cbbb9851-391f-474c-b01d-173a4d4c7bd5', '517d7092-c3e8-4aeb-aa4a-b6f466559228', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.767');
INSERT INTO public.test_price VALUES ('1c4fc1c0-37e9-4cdd-a77d-4565f9c1b108', '2bc789e3-74ca-4c2a-bc8e-5af1f93bdebb', 200000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.769');
INSERT INTO public.test_price VALUES ('828243f9-bb0d-4f63-8458-a2560c3c4cca', 'dc241161-dab6-49df-a04d-f08562909ba4', 350000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.771');
INSERT INTO public.test_price VALUES ('4089bc2e-c1b3-464d-9576-5c5fbd5f61b2', '4976bbaa-2a0e-4277-b180-ee3789b238d5', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.774');
INSERT INTO public.test_price VALUES ('d091046a-1caf-4f66-b31c-f0969a5e4f18', '9285b43b-c9a4-4330-a53b-fa47143313ee', 300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.776');
INSERT INTO public.test_price VALUES ('1138c250-336d-484b-8be0-c803ffa43870', '94e208c9-1c98-4b79-a72b-f501bb35b2ee', 400000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.778');
INSERT INTO public.test_price VALUES ('7169cd8a-93c4-480f-8223-dbc036224fe6', '76237447-0449-4c99-9617-5594a0250c51', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.78');
INSERT INTO public.test_price VALUES ('cc510de9-f358-441c-8a9f-7323a7fa2f13', '3bd9ab60-5a75-42b5-9061-e6a9fc07a6b4', 1300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.783');
INSERT INTO public.test_price VALUES ('63156877-6e85-4414-8a15-875b7ba32df9', '13800ec3-1049-4cc1-9da9-1542bfdec603', 350000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.786');
INSERT INTO public.test_price VALUES ('d9945a6d-3733-4736-a294-5e782980d11f', 'fdf99c5e-9ff4-4414-bf2c-3fe01343fd38', 450000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.788');
INSERT INTO public.test_price VALUES ('e2ef035e-4467-4893-a80f-b4bb7f72eac4', 'd09b8195-4341-4255-a8c5-67882c81b991', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.791');
INSERT INTO public.test_price VALUES ('13635e85-b4cb-4f7d-8bff-0ff45a68187b', 'f89ae42f-5690-4d17-8814-0212784df4b0', 700000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.793');
INSERT INTO public.test_price VALUES ('216a2b01-0fd0-4fce-ad78-054554bf6c6d', '09977369-1088-4131-bb09-20407593685e', 460000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.795');
INSERT INTO public.test_price VALUES ('32e2c414-6a45-40a1-8b8c-da835de26f04', 'fca739d2-7712-47d8-b90f-3b339a2b3844', 140000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.798');
INSERT INTO public.test_price VALUES ('395f21bf-cb1d-4b96-ba5c-8fec5b2fdc59', '657527f3-54a6-4988-9418-e40c077b44f0', 155000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.8');
INSERT INTO public.test_price VALUES ('7d8ceb8f-7274-4065-8872-56de51f840a1', '17fc9cae-f663-4b10-a774-73cf816951c6', 145000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.803');
INSERT INTO public.test_price VALUES ('338e68de-18b9-4397-8ed1-4da0bf42ea2a', 'c664af63-9934-438b-b16d-4f60bb6e102d', 100000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.805');
INSERT INTO public.test_price VALUES ('2f167e89-cf77-45c6-b0e8-0d027f47064b', 'cda6ff8d-d81f-4a60-9a66-d39fca83d429', 200000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.807');
INSERT INTO public.test_price VALUES ('cca2e551-a023-46b0-8558-e014fc2de71c', '1a3f9157-df1c-447c-85de-30b4a3a54d97', 150000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.809');
INSERT INTO public.test_price VALUES ('b38da6e3-e93f-4c16-a3dd-8caf8d9387e1', 'f4286cc6-709b-45b6-bf40-84eb36354735', 235000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.811');
INSERT INTO public.test_price VALUES ('19b0da2c-92f9-4af4-bd80-2f12b9d45a02', '802a9d64-0cb7-4bf2-8b60-4ceb18647ec4', 225000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.813');
INSERT INTO public.test_price VALUES ('09561e6c-462d-4114-b7f3-d0eff77e4d76', 'eab7cb62-0db0-4d13-bd26-3a8fcff04973', 150000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.816');
INSERT INTO public.test_price VALUES ('69cf1822-e0aa-4e7e-864f-8a87dd0dba2b', 'f96c9dff-16e1-4e16-b1f4-a573d97e0a63', 200000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.819');
INSERT INTO public.test_price VALUES ('9acd6fd0-8444-4541-81c3-c684bc8861ee', 'dee048ce-3897-4e23-8cfb-2e64d3d6139c', 220000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.821');
INSERT INTO public.test_price VALUES ('e2fa1d2a-8cc5-48e6-9fa1-ff0bc6523d8e', '0e6b1c8a-f58f-411c-a847-ced8bc734db8', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.823');
INSERT INTO public.test_price VALUES ('fee8acb4-8d3b-45c2-9eb5-80b7198bdd6f', '8535e6f3-89df-4a21-828c-ee302b21ffff', 300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.826');
INSERT INTO public.test_price VALUES ('0716f7a0-93f0-4262-8817-78660e214950', '9d067d56-c569-4440-8e74-b8e5b38fcc11', 500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.829');
INSERT INTO public.test_price VALUES ('e2482a0e-2df6-4e8f-a88f-8c2a9cc8e488', '8dbbde14-2cad-4cdb-9a07-e095d36bda09', 100000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.831');
INSERT INTO public.test_price VALUES ('76d0f40a-2760-4a8a-90cf-ec43cd7a8403', 'bb2ed50c-c953-470e-9c91-c8baaa9a0303', 100000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.834');
INSERT INTO public.test_price VALUES ('13ebaab1-b3b6-4e9b-88a9-7f8cdf1d797d', '276b4484-5b86-4d07-ba5e-5d07a4ab63f4', 120000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.836');
INSERT INTO public.test_price VALUES ('15e59169-84ca-4b49-9f6b-a79d05f5dcfe', '9482c81c-12a1-488d-b8b7-600d6186c3d2', 180000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.838');
INSERT INTO public.test_price VALUES ('e6e5b862-8409-4270-b212-28fdf4ff810c', 'd345b93b-f7c1-437d-8c95-3f5fbfaeed9f', 350000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.841');
INSERT INTO public.test_price VALUES ('b03edf1d-37e4-48af-b1bd-3d65967d5cad', '9f91c8e0-5278-4bff-87be-86ffbfcf4818', 220000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.844');
INSERT INTO public.test_price VALUES ('eb6e7e02-43f8-4b89-b14b-0ae298c36d24', '12507c0d-9ef4-4c9c-a999-edec807314d5', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.846');
INSERT INTO public.test_price VALUES ('d997dbe0-c220-46f6-8c43-bedb82de360c', 'ddd98b1f-fbbb-4d2f-b26f-78a6c27f8777', 270000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.849');
INSERT INTO public.test_price VALUES ('48dfb4f9-8284-410d-8b01-895900398328', 'c1bb0dec-3a07-4846-8999-d73ad5384dd8', 180000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.851');
INSERT INTO public.test_price VALUES ('3423b055-e5a9-4fbf-97fd-904cc63f1fe6', 'c85e44a7-103d-4f7c-bd4f-b425abd8cc9f', 210000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.853');
INSERT INTO public.test_price VALUES ('0e66830b-2c49-4fff-ad02-332dd3d593c0', '691f864e-aceb-4e23-898f-eaa94a986ede', 225000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.856');
INSERT INTO public.test_price VALUES ('f86625d0-4123-4d2f-9e03-4947dbe2b886', '46cbd9de-86d4-4ad3-8016-ba37de761f43', 320000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.859');
INSERT INTO public.test_price VALUES ('6b84a4d8-b9df-474b-a1b7-a6b02064a41c', 'c6d4b4c9-f2ba-47e6-9b28-cbf3bf143f14', 375000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.862');
INSERT INTO public.test_price VALUES ('2201bc10-d031-4849-8cb5-0725283bdffb', '404ed25b-f5b7-47cb-8d1a-6367675a6434', 830000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.864');
INSERT INTO public.test_price VALUES ('fd2f581b-29e9-4548-94cc-e6c50c065b08', '03bf6b0b-bd65-4e5c-81ed-e2385e6ff305', 300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.866');
INSERT INTO public.test_price VALUES ('efd0009f-654b-4861-91a8-811ba18f3370', '6be1f934-7f7e-466e-ad61-6649d912e180', 100000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.869');
INSERT INTO public.test_price VALUES ('b7ee1dfb-c56a-46f1-a797-eb4d1d69159f', '4ae2fc4d-443c-4d27-8624-796b8c7a8135', 350000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.87');
INSERT INTO public.test_price VALUES ('b4bf34e5-2d4f-47b9-a7c8-5d0f0167b5c6', '2b95fee1-60c7-499e-8aa5-928b97086b3e', 700000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.874');
INSERT INTO public.test_price VALUES ('9601aa76-bc7c-402c-950b-beca5219fd94', 'fa4a7815-17e3-4815-b314-1caa2348a127', 500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.875');
INSERT INTO public.test_price VALUES ('8c390ded-6ed5-4921-bc21-70de97298cdd', '8397cea6-1695-481c-941b-38dd81bcd53f', 500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.877');
INSERT INTO public.test_price VALUES ('62bd98ac-2752-4d64-a743-eeb0e1f820db', '29a99885-a54d-4ea2-8fe1-321c0ec651c9', 500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.88');
INSERT INTO public.test_price VALUES ('44f3c5a9-57f4-455a-a132-67af191a1d25', '2a4bce46-9efc-4fec-a65c-07bdbef4f881', 500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.883');
INSERT INTO public.test_price VALUES ('c8d040e3-f522-4938-86d3-512d7c5b2f36', '40cc6150-0539-4a33-819f-177d9552bf55', 500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.885');
INSERT INTO public.test_price VALUES ('b9bf9c44-3e42-4ccd-8d93-4444cc5958f0', '4af853eb-997b-4447-9a8c-358a5f982062', 500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.887');
INSERT INTO public.test_price VALUES ('a4992551-ed84-4044-b289-0ae656a6be16', '982936d3-d0c6-48f8-b286-de817e9d1f07', 200000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.889');
INSERT INTO public.test_price VALUES ('00c11d39-41e6-497f-b72e-3c4cdca882fc', '5b5dc691-103c-4d50-955a-4cb3e57ee1e6', 150000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.892');
INSERT INTO public.test_price VALUES ('45f45bb4-228b-4ced-a74c-ec88ec601fb1', '57b3afad-fe41-4a13-816b-161c7675828a', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.894');
INSERT INTO public.test_price VALUES ('a7c5e69f-babb-4f5f-a8dc-38d006a69262', 'f18f4380-17f9-4333-b089-15e60a4c77f9', 300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.897');
INSERT INTO public.test_price VALUES ('19ffc8f1-1018-4fa5-91b8-eb60be5da326', '28f7890b-c92f-46eb-aa35-9c17a8a412a7', 500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.901');
INSERT INTO public.test_price VALUES ('939b97d5-f04f-48c0-ad8c-20c45a29e451', '3e750b50-71a6-4df9-88a0-0d36fa85b80a', 500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.905');
INSERT INTO public.test_price VALUES ('0058a47b-8094-47e4-b9c9-0b9e4e751639', '5d9610dd-eaee-44b8-a51f-aeac56826aea', 500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.908');
INSERT INTO public.test_price VALUES ('f3288656-edc3-459f-9214-fb5468600311', '36c9b22c-d533-4bf6-81a7-50d9ae858a94', 1500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.91');
INSERT INTO public.test_price VALUES ('d5821b8a-ffd0-48e3-a815-ebc570b6401f', '271f7960-73b1-4b54-a50e-5ca31044f83f', 450000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.912');
INSERT INTO public.test_price VALUES ('78029d9f-7ba1-4bff-ba45-2faa04e67dea', '66d2d386-1305-4839-9da7-ebe27ef8977b', 400000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.914');
INSERT INTO public.test_price VALUES ('2368dd2b-0269-4abb-bc22-f470133504b7', '4b20355a-a9f0-447b-ac4d-5c194650c6f9', 300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.917');
INSERT INTO public.test_price VALUES ('3e8424de-48ab-411b-9a15-785fafbdfb7a', 'b3eb5f4b-8401-4351-88ec-645230bd1618', 300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.919');
INSERT INTO public.test_price VALUES ('a7e00611-df50-48c1-b796-fdab657063c9', '82db1888-246b-43a9-af1c-42c898dce6a7', 50000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.921');
INSERT INTO public.test_price VALUES ('f507a9e6-5921-4d48-b773-afcacfe58477', '3b92b499-7024-4f44-ad9c-dbc261fcf2cc', 50000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.923');
INSERT INTO public.test_price VALUES ('a2a48f0a-0c34-441d-bb20-027f932e790a', '4bc63ff1-fe10-4b6f-a1ec-331a1702a79e', 50000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.925');
INSERT INTO public.test_price VALUES ('24d8cfbe-8923-4495-8dc9-0d8aefa5bf09', '4e01be69-403f-400e-8784-9014976fa72f', 400000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.927');
INSERT INTO public.test_price VALUES ('8d5452aa-f741-4789-aa72-f6635256ccb7', '011a7746-8c37-4a26-949f-a6e0b0418ef6', 300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.928');
INSERT INTO public.test_price VALUES ('0565232c-ec39-46d4-b87c-e36e5a4b5be4', 'f0dc955d-7ae4-4c89-8d41-b324adbb2503', 50000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.931');
INSERT INTO public.test_price VALUES ('f63dc8c1-a77f-4a58-94f2-8e5692a6b277', '5b283c6f-4a1e-41c4-9a9c-6f5e107caf55', 50000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.933');
INSERT INTO public.test_price VALUES ('59f7b626-220e-49bc-8ad0-443ed8593360', '877d9c87-d419-4c97-8d22-3a68ad5689e0', 300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.934');
INSERT INTO public.test_price VALUES ('f05a8f59-4af1-402c-981a-92e49e05b888', '1e37d1bd-1333-4f82-88af-dfb8634b152a', 200000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.937');
INSERT INTO public.test_price VALUES ('fda25660-6f22-4728-8eac-da84aa5b8101', '4d4b22f1-0693-4c20-8f11-a9090372f227', 350000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.939');
INSERT INTO public.test_price VALUES ('a1d44ddf-4467-4625-b1c8-b641764d139f', '1895211e-e438-4b21-9bf2-a41d4f5baca1', 250000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.941');
INSERT INTO public.test_price VALUES ('9d47dcc2-280a-4614-aec1-0df91533766c', '737d2f12-ccd0-4ccd-b0b4-0b05779adee2', 150000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.944');
INSERT INTO public.test_price VALUES ('51601fd2-33df-46b6-9d45-ef6c08c278e1', '7fdfe8b4-f985-4354-b816-5cdd6d4453ee', 150000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.945');
INSERT INTO public.test_price VALUES ('73009196-e7b6-4ef9-ae39-869ffa951033', '2f54ad0a-2923-4df1-8416-0c5dd42e7d68', 1300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.948');
INSERT INTO public.test_price VALUES ('e86973cf-01b0-4294-9d51-6f825acb40f1', 'c84d54cc-6e40-468c-b70a-2bec4186efa7', 1300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.95');
INSERT INTO public.test_price VALUES ('675a4fdb-a427-4fe0-a882-e6099f915629', 'e23a28c6-c9ea-409d-a42d-7509a9f53a5c', 200000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.953');
INSERT INTO public.test_price VALUES ('55b8ac83-9163-48c0-98e5-5ead21e09535', '45aaccf1-fcfd-4b6a-9396-aa23b661f5ae', 200000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.955');
INSERT INTO public.test_price VALUES ('87a2d384-d926-47c3-88f0-cc2b33e2516f', '28498bab-929f-4f91-a62b-685a1f0fdd25', 1000000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.957');
INSERT INTO public.test_price VALUES ('2ca06628-b04d-44d8-80a9-92bc54215328', 'fb696dae-f8c9-4cdb-8f50-2d2fbd5e86d1', 3000000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.963');
INSERT INTO public.test_price VALUES ('bfc8b164-dabb-4dd6-a9e9-f6f93037646d', '199baefb-0e31-4e7c-9918-0990523292c3', 500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.965');
INSERT INTO public.test_price VALUES ('45ee6021-08b0-49ca-b6df-a0a89064d681', '0997b638-1b00-480e-95ae-8bcf916521a2', 1000000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.967');
INSERT INTO public.test_price VALUES ('53dd79f0-bc49-45a1-bd94-74db3a8338f0', '68feeabc-da46-460a-9acf-660b5879842e', 2500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.969');
INSERT INTO public.test_price VALUES ('7ba9b12f-6da2-4daf-8dad-c452f9f4f658', '8f5b215e-f93c-42c4-aa77-5a906d90bf68', 500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.972');
INSERT INTO public.test_price VALUES ('2f12b7af-06f6-4525-979e-c0e1c8f7f4b5', '73e4a57c-e39a-40f4-b671-6f69cc3e5892', 500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.974');
INSERT INTO public.test_price VALUES ('8913ad44-6a29-4346-8b95-94c9f06b98ac', 'ea440e80-1ba8-411d-bc38-01103542e198', 500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.976');
INSERT INTO public.test_price VALUES ('7ff57eb0-74d8-4978-ab49-1afe94f636b3', 'c1800cc6-bd6a-49d5-8bf9-f2bf7ff0bed0', 500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.978');
INSERT INTO public.test_price VALUES ('87476cec-4e14-4e77-8238-3f0041604564', '950de8b9-5250-4dca-bce6-b830080e950c', 500000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.981');
INSERT INTO public.test_price VALUES ('c94496c1-03df-4412-842b-2383f6897da2', '12c24468-b180-421f-b5d3-e8eef106c8a8', 1800000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.983');
INSERT INTO public.test_price VALUES ('ab4c6be9-6be1-4d83-b115-bae418c7a2f7', '161431cb-8a5a-406a-8a8d-4012d3f54794', 300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.985');
INSERT INTO public.test_price VALUES ('dc3ed00f-3aab-4dc9-8567-9df53e31dc45', 'b871b4f7-a0bc-406c-9bcd-21b29ce8cb09', 300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.987');
INSERT INTO public.test_price VALUES ('a1eb6708-4a28-4b52-a6eb-7d9eba889e6f', '64aac82b-0b4f-42a0-831f-dc09c8f36bfb', 300000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.989');
INSERT INTO public.test_price VALUES ('68257e88-17ab-4d09-8d14-6ee58c27c79e', 'e2d5a660-3c79-4a32-8824-08d8ba789fb6', 400000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.992');
INSERT INTO public.test_price VALUES ('7832a6ff-7782-4b26-821a-0f881464b938', '35674fc0-84b8-4920-b388-39466f979627', 400000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.994');
INSERT INTO public.test_price VALUES ('392b7abc-3bde-4105-bcb2-1d49d6f93f73', '67af6dba-4cbb-40f5-b15b-05a6e287c855', 800000, '2026-11-26', 'Nạp từ bảng đơn giá chốt (Excel)', NULL, '2026-11-26 12:35:06.996');
INSERT INTO public.test_price VALUES ('8e0c7c3a-6e2b-4aac-af68-1e314202add2', '4c64ba65-54ab-46f9-acb8-89a749e057db', 165000, '2027-01-01', 'Bang gia 2027 (thu nghiem)', 'gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', '2026-11-26 12:37:15.07');


--
-- Data for Name: test_session; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.test_session VALUES ('dccc9e38-234a-4dc6-a9ee-8672fa260ffa', 'PT26-00001', 'BM-GACH-NEN', '4c64ba65-54ab-46f9-acb8-89a749e057db', 'W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'truc_tiep', '[{"id": "1805a460-436f-47c3-83c2-fd0bca6fa873", "code": "MN01", "name": "Máy nén 2000 kN", "dueOn": "2026-12-10", "state": "sap_het_han"}]', '04c35d88-f245-4959-933c-21d6abb2b20a', 27.4, 66, NULL, 'xong', '2026-11-26 14:25:05.264', '2026-11-26 14:25:44.517');
INSERT INTO public.test_session VALUES ('53912e81-9e36-459e-895d-892fbf27984e', 'PT26-00002', 'BM-GACH-NEN', '4c64ba65-54ab-46f9-acb8-89a749e057db', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "1805a460-436f-47c3-83c2-fd0bca6fa873", "code": "MN01", "name": "Máy nén 2000 kN", "dueOn": "2026-12-10", "state": "sap_het_han"}]', '04c35d88-f245-4959-933c-21d6abb2b20a', 27.5, 70, NULL, 'mo', '2026-11-27 04:00:50.573', NULL);
INSERT INTO public.test_session VALUES ('c6f82382-f84f-475b-9c06-e257b1fd905e', 'PT26-00003', 'BM-GACH-NEN', '4c64ba65-54ab-46f9-acb8-89a749e057db', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "1805a460-436f-47c3-83c2-fd0bca6fa873", "code": "MN01", "name": "Máy nén 2000 kN", "dueOn": "2026-12-10", "state": "sap_het_han"}]', '04c35d88-f245-4959-933c-21d6abb2b20a', 27, 70, NULL, 'mo', '2026-11-27 04:26:31.14', NULL);
INSERT INTO public.test_session VALUES ('98a997fc-a241-4122-a68b-f15a41b0784f', 'PT26-00005', 'BM-GACH-NEN', '4c64ba65-54ab-46f9-acb8-89a749e057db', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'truc_tiep', '[{"id": "1805a460-436f-47c3-83c2-fd0bca6fa873", "code": "MN01", "name": "Máy nén 2000 kN", "dueOn": "2026-12-10", "state": "sap_het_han"}]', '04c35d88-f245-4959-933c-21d6abb2b20a', 27.4, 66, NULL, 'xong', '2026-11-28 00:18:18.777', '2026-11-28 00:18:33.644');
INSERT INTO public.test_session VALUES ('bb143f41-72a4-453f-9d5c-9bd8c39d4bf4', 'PT26-00006', 'BM-GACH-NEN', '4c64ba65-54ab-46f9-acb8-89a749e057db', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'truc_tiep', '[{"id": "1805a460-436f-47c3-83c2-fd0bca6fa873", "code": "MN01", "name": "Máy nén 2000 kN", "dueOn": "2026-12-10", "state": "sap_het_han"}]', '04c35d88-f245-4959-933c-21d6abb2b20a', 27.4, 66, NULL, 'xong', '2026-11-28 00:18:49.869', '2026-11-28 00:19:10.059');
INSERT INTO public.test_session VALUES ('cdb60a13-cf2f-48b6-99d2-a85b82ce1ef8', 'PT26-00007', NULL, 'bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'truc_tiep', '[{"id": "1805a460-436f-47c3-83c2-fd0bca6fa873", "code": "MN01", "name": "Máy nén 2000 kN", "dueOn": "2026-12-10", "state": "sap_het_han"}]', '04c35d88-f245-4959-933c-21d6abb2b20a', 27.4, 66, NULL, 'xong', '2026-11-28 10:17:55.979', '2026-11-28 10:18:19.726');
INSERT INTO public.test_session VALUES ('1535fb5e-7739-46ce-a974-8fc26684a216', 'PT26-00004', NULL, 'bd0c8af6-9c24-4bc2-9b1e-6310bb7b1a50', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "1805a460-436f-47c3-83c2-fd0bca6fa873", "code": "MN01", "name": "Máy nén 2000 kN", "dueOn": "2026-12-10", "state": "sap_het_han"}]', '04c35d88-f245-4959-933c-21d6abb2b20a', 27, 70, NULL, 'xong', '2026-11-27 04:31:10.41', '2026-11-28 10:21:35.439');
INSERT INTO public.test_session VALUES ('032a3a00-d30c-4ff0-bdfa-8a595701467a', 'PT26-00008', 'BM-GACH-UON', '9131e9f0-65ef-4cb0-b209-fccbdd0397b9', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'truc_tiep', '[{"id": "1805a460-436f-47c3-83c2-fd0bca6fa873", "code": "MN01", "name": "Máy nén 2000 kN", "dueOn": "2026-12-10", "state": "sap_het_han"}]', '04c35d88-f245-4959-933c-21d6abb2b20a', 27, 70, NULL, 'mo', '2026-12-01 05:31:51.231', NULL);
INSERT INTO public.test_session VALUES ('81de5f08-2213-42f7-af85-a210724ac7b3', 'PT26-00009', 'BM-GACH-NEN', '4c64ba65-54ab-46f9-acb8-89a749e057db', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'truc_tiep', '[{"id": "1805a460-436f-47c3-83c2-fd0bca6fa873", "code": "MN01", "name": "Máy nén 2000 kN", "dueOn": "2026-12-10", "state": "sap_het_han"}]', '04c35d88-f245-4959-933c-21d6abb2b20a', 27, 70, NULL, 'mo', '2026-12-01 06:35:14.89', NULL);
INSERT INTO public.test_session VALUES ('cd406e0d-198a-4971-9be7-edd2d440e2ef', 'PT26-00010', 'BM-GACH-UON', '9131e9f0-65ef-4cb0-b209-fccbdd0397b9', '2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'truc_tiep', '[{"id": "1805a460-436f-47c3-83c2-fd0bca6fa873", "code": "MN01", "name": "Máy nén 2000 kN", "dueOn": "2026-12-10", "state": "sap_het_han"}]', '04c35d88-f245-4959-933c-21d6abb2b20a', 27, 70, NULL, 'mo', '2026-12-01 06:38:39.444', NULL);
INSERT INTO public.test_session VALUES ('847d7821-41ec-489f-8924-f564f4831631', 'PT26-00011', 'BM-CLM-TPH', '8ccb6600-2367-4a17-b3dc-7b2e9da44948', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:27.08', '2026-12-02 05:51:27.244');
INSERT INTO public.test_session VALUES ('a15eaf6f-3516-467d-9d5c-b5cc4ed6eb38', 'PT26-00012', 'BM-CLM-BUN', 'b8472d5e-0ef0-468c-9b24-29b6ace4b37a', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:27.273', '2026-12-02 05:51:27.477');
INSERT INTO public.test_session VALUES ('2e8d1643-b019-4dc9-a48f-1f6bc4d36d46', 'PT26-00013', 'BM-CLM-HUU-CO', '34e57e34-5241-4098-b3e8-6ee6f65bc43d', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:27.518', '2026-12-02 05:51:27.802');
INSERT INTO public.test_session VALUES ('eb47dd59-0984-41ed-b7cd-4806f117c016', 'PT26-00014', 'BM-CLM-CL', 'f2c7fe7b-f79c-4dbc-917e-3dabbdb8f808', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:27.828', '2026-12-02 05:51:27.951');
INSERT INTO public.test_session VALUES ('8eaa9468-1f2c-4892-bf6a-7f2ec0fd4b16', 'PT26-00015', 'BM-CLM-KIEM', '724c8a81-8e5b-4c6d-8822-790958afc3fd', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:27.977', '2026-12-02 05:51:28.098');
INSERT INTO public.test_session VALUES ('7f2b4d46-fc9c-4029-ba71-94199d3f4dae', 'PT26-00016', 'BM-CLL-TPH', 'd8caa041-4b65-4318-a520-9f87a507fb2c', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:28.134', '2026-12-02 05:51:28.263');
INSERT INTO public.test_session VALUES ('6740a5e6-2629-455b-b4c4-56b219ea9866', 'PT26-00017', 'BM-CLL-THOI-DET', 'a80153c4-caf6-4139-8eeb-0ff162bd96c1', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:28.283', '2026-12-02 05:51:28.394');
INSERT INTO public.test_session VALUES ('a3c9e731-6881-4d7d-8136-a165bdd9ad00', 'PT26-00018', 'BM-CLL-BUN', '4ecc9c8e-f5fe-44c9-b560-75d2dc5428f1', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:28.418', '2026-12-02 05:51:28.529');
INSERT INTO public.test_session VALUES ('4bdbb610-7435-4501-a31f-ec0c98ba5fe1', 'PT26-00019', 'BM-CLL-NEN-DAP', 'ffc7c454-ca0d-43d3-9aaa-e8e0c8f90249', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:28.547', '2026-12-02 05:51:28.66');
INSERT INTO public.test_session VALUES ('7e2466b6-99a9-4639-8a92-67ad206698d2', 'PT26-00020', 'BM-CLL-LA', 'd082c0fe-bc4b-4cc0-aa6c-5e050d7b27ab', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:28.679', '2026-12-02 05:51:28.784');
INSERT INTO public.test_session VALUES ('a93d2f1e-3916-45d2-a909-a1ef109d3312', 'PT26-00021', 'BM-CLL-CL', 'b9dce39f-72a4-4a6a-88e8-876a784569cf', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:28.807', '2026-12-02 05:51:28.983');
INSERT INTO public.test_session VALUES ('f4247524-eee1-474d-839d-aff84750006a', 'PT26-00022', 'BM-GBT-KT', '13800ec3-1049-4cc1-9da9-1542bfdec603', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:29.102', '2026-12-02 05:51:29.341');
INSERT INTO public.test_session VALUES ('c25234e0-da80-4f27-8dd0-96dfb3a73f50', 'PT26-00023', 'BM-GBT-NEN', 'fdf99c5e-9ff4-4414-bf2c-3fe01343fd38', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:29.372', '2026-12-02 05:51:29.552');
INSERT INTO public.test_session VALUES ('44f50a8e-675c-41b7-b636-726a8197dd0d', 'PT26-00024', 'BM-GBT-HUT-NUOC', 'd09b8195-4341-4255-a8c5-67882c81b991', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:29.588', '2026-12-02 05:51:29.766');
INSERT INTO public.test_session VALUES ('cc22b2a6-1408-48bb-921f-778533dddb8d', 'PT26-00025', 'BM-GBT-THAM', 'f89ae42f-5690-4d17-8814-0212784df4b0', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:29.798', '2026-12-02 05:51:29.952');
INSERT INTO public.test_session VALUES ('37324179-610e-435c-96f1-3b2a8589eb95', 'PT26-00026', 'BM-GBT-RONG', '09977369-1088-4131-bb09-20407593685e', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:29.986', '2026-12-02 05:51:30.13');
INSERT INTO public.test_session VALUES ('bc0a534f-572b-4c0d-ad31-d95b0f462f2d', 'PT26-00027', 'BM-KEO-F1', '6369393c-6cfb-4b46-ac51-21049c3e7d83', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:30.447', '2026-12-02 05:51:30.607');
INSERT INTO public.test_session VALUES ('b2cec9bf-e741-4fbd-90d3-d164b19f82fd', 'PT26-00028', 'BM-KEO-F2', '3a23c4db-f9c2-4f26-98a6-c4f6c70f0891', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:30.633', '2026-12-02 05:51:30.778');
INSERT INTO public.test_session VALUES ('ce20e2c4-b2ca-4837-a378-52674c09a0f3', 'PT26-00029', 'BM-KEO-F3', '79aa7855-b967-470d-b557-73012b0b06ec', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:30.803', '2026-12-02 05:51:30.953');
INSERT INTO public.test_session VALUES ('35efc941-8706-4ba5-9405-bd1c39148e05', 'PT26-00030', 'BM-KEO-F4', '442dab6f-7659-4e2b-875c-5da7721f89cb', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:30.977', '2026-12-02 05:51:31.121');
INSERT INTO public.test_session VALUES ('0cabc28c-bc74-43d8-8af7-b5075deb32c4', 'PT26-00031', 'BM-KEO-TGM', '1f16df1a-1f54-4634-877d-a3b4e6e781d4', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:31.146', '2026-12-02 05:51:31.299');
INSERT INTO public.test_session VALUES ('1c1843d4-a7a4-4001-b40c-2ebff29d7ae9', 'PT26-00032', NULL, 'fb120040-2085-45e6-b72a-fe29a0533fbc', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:31.816', '2026-12-02 05:51:31.925');
INSERT INTO public.test_session VALUES ('b6749ec0-d2fe-40a9-9822-8bf66d9a14c1', 'PT26-00033', 'BM-ONG-KT', '8a50b777-461e-461a-9867-f6769e560db1', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:31.951', '2026-12-02 05:51:32.086');
INSERT INTO public.test_session VALUES ('66b800d2-8ca4-4652-87eb-d71499d1eafd', 'PT26-00034', 'BM-ONG-NEN', 'baf01f40-0b1b-45e3-9e9a-088058d2cea6', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:32.107', '2026-12-02 05:51:32.224');
INSERT INTO public.test_session VALUES ('7ed9cce2-22f6-41cc-8409-0fb2c20da8ef', 'PT26-00035', 'BM-ONG-VICAT', '0f906268-95f4-4cf7-9883-592eead29720', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:32.242', '2026-12-02 05:51:32.359');
INSERT INTO public.test_session VALUES ('2964facd-c613-4131-8c1d-cca2cca1a4e6', 'PT26-00036', 'BM-ONG-DIEN-AP', '4da07330-0586-4fea-9555-c84779846e0a', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:32.384', '2026-12-02 05:51:32.511');
INSERT INTO public.test_session VALUES ('f5554c18-cb5c-4f5a-8de0-dbbbec1cc65e', 'PT26-00037', 'BM-ONG-HUT', '582faeae-9ae0-4229-88d7-73aba7e166fb', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:32.535', '2026-12-02 05:51:32.665');
INSERT INTO public.test_session VALUES ('39b5dfce-3e12-4fb0-9933-2acdafe899b3', 'PT26-00038', 'BM-ONG-HOI-PHUC', 'f8c33d35-b643-413e-b862-22fb7dfc5a7c', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:32.696', '2026-12-02 05:51:32.828');
INSERT INTO public.test_session VALUES ('8b115588-6f48-484b-a1ec-abc601af9551', 'PT26-00039', 'BM-ONG-CHAY', '2dce5409-2069-4721-a529-372c6ebb0318', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:32.855', '2026-12-02 05:51:32.987');
INSERT INTO public.test_session VALUES ('ccc4d861-e5f2-430d-9ce0-9a662460ba72', 'PT26-00040', 'BM-ONG-BEN-MAU', '5b7e8e73-a9dc-4711-b837-332c82c5caa9', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:33.01', '2026-12-02 05:51:33.134');
INSERT INTO public.test_session VALUES ('bfa31858-8aed-4a39-9021-f5c29315ae5c', 'PT26-00041', 'BM-ONG-HOA-CHAT', 'e7f7926a-5259-4b29-b101-4dfacb95e362', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:33.154', '2026-12-02 05:51:33.278');
INSERT INTO public.test_session VALUES ('cca470ad-54ce-43f6-bc4e-3c5a8c053ee2', 'PT26-00042', 'BM-ONG-THUY-TINH', '2e0149df-e7b4-4e0a-9713-7ee1409ac3d1', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:33.301', '2026-12-02 05:51:33.429');
INSERT INTO public.test_session VALUES ('3774de08-351c-475c-b6d2-2343a2e28f26', 'PT26-00043', 'BM-ONG-UON', 'e3d30ffc-f1e6-4685-9db9-ad7fbe37964a', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:33.453', '2026-12-02 05:51:33.588');
INSERT INTO public.test_session VALUES ('b984e302-e833-4ca0-9f1d-25904df612dc', 'PT26-00044', 'BM-KEO-F1', '6369393c-6cfb-4b46-ac51-21049c3e7d83', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:33.954', '2026-12-02 05:51:34.123');
INSERT INTO public.test_session VALUES ('d473dadd-0c9f-4d5a-8807-879ead1fdf70', 'PT26-00045', NULL, 'dee048ce-3897-4e23-8cfb-2e64d3d6139c', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "7fc52922-1408-47de-8713-ea21aa6be993", "code": "VD-MK01", "name": "Máy kéo thép 1000 kN (ví dụ)", "dueOn": "2027-06-20", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:35.018', '2026-12-02 05:51:35.095');
INSERT INTO public.test_session VALUES ('7842e65f-4dee-4dba-a789-6ab79fd78b01', 'PT26-00046', NULL, 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:36.05', '2026-12-02 05:51:36.145');
INSERT INTO public.test_session VALUES ('7396e18e-e53c-4ad6-8768-5a6532ae5ca2', 'PT26-00047', NULL, 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:36.18', '2026-12-02 05:51:36.291');
INSERT INTO public.test_session VALUES ('6a4686e9-86c2-4486-9348-35d9ef31b8f0', 'PT26-00048', 'BM-GACH-HUT-NUOC', '517d7092-c3e8-4aeb-aa4a-b6f466559228', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:36.633', '2026-12-02 05:51:36.752');
INSERT INTO public.test_session VALUES ('63092142-2872-44ff-9c06-9690d0a712e3', 'PT26-00049', 'BM-GACH-HUT-NUOC', '517d7092-c3e8-4aeb-aa4a-b6f466559228', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:36.776', '2026-12-02 05:51:36.91');
INSERT INTO public.test_session VALUES ('2ae4515a-3606-4aa8-b187-fb9b278e3f2c', 'PT26-00050', NULL, 'dee048ce-3897-4e23-8cfb-2e64d3d6139c', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "7fc52922-1408-47de-8713-ea21aa6be993", "code": "VD-MK01", "name": "Máy kéo thép 1000 kN (ví dụ)", "dueOn": "2027-06-20", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:39.915', '2026-12-02 05:51:39.993');
INSERT INTO public.test_session VALUES ('5d611e8a-89b5-4d3d-8eed-88b80d3e07d7', 'PT26-00051', NULL, 'bb2ed50c-c953-470e-9c91-c8baaa9a0303', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "7fc52922-1408-47de-8713-ea21aa6be993", "code": "VD-MK01", "name": "Máy kéo thép 1000 kN (ví dụ)", "dueOn": "2027-06-20", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:40.014', '2026-12-02 05:51:40.095');
INSERT INTO public.test_session VALUES ('92f21c79-d981-4db9-8d93-83b92af4e365', 'PT26-00052', NULL, 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:40.933', '2026-12-02 05:51:41.027');
INSERT INTO public.test_session VALUES ('a1e45a09-1982-465d-8306-0d4244619305', 'PT26-00053', NULL, 'a1118b95-7faf-4b40-90a3-63d65ad9bd1e', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:41.593', '2026-12-02 05:51:41.671');
INSERT INTO public.test_session VALUES ('10f154c8-a321-41a0-8bcf-73b0f1e6d5f4', 'PT26-00054', NULL, 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:42.563', '2026-12-02 05:51:42.658');
INSERT INTO public.test_session VALUES ('eb9a277e-d551-4651-9c98-f77d9afdf24f', 'PT26-00055', NULL, 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:43.41', '2026-12-02 05:51:43.497');
INSERT INTO public.test_session VALUES ('569484f2-6012-4bc0-8ddc-4d930b44f4bd', 'PT26-00056', NULL, 'a0f73eb0-ae85-4c5d-afc7-e2cb683774f5', 'aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'truc_tiep', '[{"id": "6ac6b49b-3700-4fa2-a7f4-05f6c9a3dbde", "code": "VD-MN01", "name": "Máy nén 1500 kN (ví dụ)", "dueOn": "2027-05-01", "state": "con_han"}]', NULL, 25, 60, NULL, 'xong', '2026-12-02 05:51:44.115', '2026-12-02 05:51:44.168');


--
-- Data for Name: two_factor; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: user; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."user" VALUES ('lBCLFdBbdsRpsQi2BM1Wg9QgHPf31jPp', 'Quản trị hệ thống', 'quantri@asia.local', true, NULL, '2026-11-26 12:35:07.019', '2026-11-26 12:35:07.019', false, 'Quản trị hệ thống', true);
INSERT INTO public."user" VALUES ('oUKFJQeL4bL1fybkQK39QJhZHqFoiUAQ', 'Demo Quản trị', 'demo.quan_tri@asia.local', true, NULL, '2026-11-26 12:35:09.986', '2026-11-27 05:22:40.904', false, 'Quản trị hệ thống', true);
INSERT INTO public."user" VALUES ('GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'Demo Giám đốc', 'demo.giam_doc@asia.local', true, NULL, '2026-11-26 12:35:10.092', '2026-11-27 05:22:40.904', false, 'Giám đốc', true);
INSERT INTO public."user" VALUES ('W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'Demo Trưởng phòng', 'demo.truong_phong@asia.local', true, NULL, '2026-11-26 12:35:10.191', '2026-11-27 05:22:40.904', false, 'Trưởng phòng thí nghiệm', true);
INSERT INTO public."user" VALUES ('aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', 'Demo Thử nghiệm viên', 'demo.thu_nghiem_vien@asia.local', true, NULL, '2026-11-26 12:35:10.291', '2026-11-27 05:22:40.904', false, 'Thử nghiệm viên', true);
INSERT INTO public."user" VALUES ('0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', 'Demo Tiếp nhận', 'demo.tiep_nhan@asia.local', true, NULL, '2026-11-26 12:35:10.389', '2026-11-27 05:22:40.904', false, 'Nhân viên tiếp nhận mẫu', true);
INSERT INTO public."user" VALUES ('gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', 'Demo Kế toán', 'demo.ke_toan@asia.local', true, NULL, '2026-11-26 12:35:10.488', '2026-11-27 05:22:40.904', false, 'Kế toán', true);
INSERT INTO public."user" VALUES ('0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', 'Demo QL kỹ thuật', 'demo.ql_ky_thuat@asia.local', true, NULL, '2026-11-26 12:35:10.587', '2026-11-27 05:22:40.904', false, 'Quản lý kỹ thuật', true);
INSERT INTO public."user" VALUES ('Oo9VKHqoTa7VDuRl2c1Qlmm11LRk09A6', 'Demo Chỉ xem', 'demo.chi_xem@asia.local', true, NULL, '2026-11-26 12:35:10.687', '2026-11-27 05:22:40.904', false, 'Khách xem', true);
INSERT INTO public."user" VALUES ('2T16xunsW8WwxsKj3dMO85hiXfNhw39N', 'Demo Toàn quyền', 'demo.toan_quyen@asia.local', true, NULL, '2026-11-27 05:35:10.234', '2026-11-27 05:35:10.234', false, 'Toàn quyền (chỉ máy thử)', true);


--
-- Data for Name: user_role; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.user_role VALUES ('lBCLFdBbdsRpsQi2BM1Wg9QgHPf31jPp', '9db9a276-eb3b-4b3c-8573-d760c5dc119b');
INSERT INTO public.user_role VALUES ('oUKFJQeL4bL1fybkQK39QJhZHqFoiUAQ', '9db9a276-eb3b-4b3c-8573-d760c5dc119b');
INSERT INTO public.user_role VALUES ('GAVXqcLcsVhTx2iQ6uTKGqS8FbXM5S4x', 'cace681d-e480-4a77-9b9d-b8545b274d7b');
INSERT INTO public.user_role VALUES ('W1xRqiBDUj1A7pGSTUw0mYfTn7IQaKQu', 'f6a16d78-f9b9-448d-8a85-dca3a6e188cb');
INSERT INTO public.user_role VALUES ('aSgp0gAqJElgta8xOMwhvB3nydUzOFhk', '4cf47e9d-5bec-4cf9-b9f0-700e1ebd3bbf');
INSERT INTO public.user_role VALUES ('0MxfhulRE1qWpyPi2DKpbUIGgyPGcrzF', '0e5c49a4-c1cc-4853-977d-bdaf5166f650');
INSERT INTO public.user_role VALUES ('gobDPm33k2pLwPq8eFj9tBPsK2hkVmyk', 'a1ad4a1c-a459-4960-b717-de32f5270ada');
INSERT INTO public.user_role VALUES ('0zs3HIGD5y1N9qnGKJSD56zp2vfNuV4G', '3f348b8e-f4c3-4556-aa9b-f6cffa7aed13');
INSERT INTO public.user_role VALUES ('Oo9VKHqoTa7VDuRl2c1Qlmm11LRk09A6', '9cc52dee-2111-4a16-84b5-5be030255160');
INSERT INTO public.user_role VALUES ('2T16xunsW8WwxsKj3dMO85hiXfNhw39N', '514fee30-a575-4a2f-be28-4940fd4eeedb');


--
-- Data for Name: verification; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: verification_item; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.verification_item VALUES ('V01', 'Độ hút nước gạch: X = (m₁ − m₀)/m₀ × 100, TB 5 mẫu, 0,1 %; sấy, ngâm 24 h', 'TCVN 6355-4:2009 mục 2, 4, 5, 6', 'y', 'QLKT đối chiếu bản gốc, ký', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:01:36.037');
INSERT INTO public.verification_item VALUES ('V02', 'Nén gạch: S = TB hai mặt ép; loại 1 mẫu lệch > 35 %; 2 mẫu → thử lại; 0,1 MPa', 'TCVN 6355-2:2009 (trích dẫn CSDL)', 'y', 'Đối chiếu bản gốc', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:01:36.037');
INSERT INTO public.verification_item VALUES ('V03', 'Thời gian chờ lớp làm phẳng trước khi nén', 'Chưa có', 'r', 'Tra TCVN 6355-2', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:01:36.037');
INSERT INTO public.verification_item VALUES ('V04', 'Uốn gạch: công thức 3PL/(2bh²), khoảng gối, làm tròn', 'Excel + thông lệ', 'r', 'Tra TCVN 6355-3', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:01:36.037');
INSERT INTO public.verification_item VALUES ('V05', 'Mức yêu cầu gạch đất sét theo mác (nén, uốn); hút nước ≤ 16 %', 'Excel; QCVN 16:2023 Phụ lục F (nguồn thứ cấp)', 'y', 'Đối chiếu VBHN 138/2026, TCVN 1450:2009, 1451:1998', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:01:36.037');
INSERT INTO public.verification_item VALUES ('V06', 'Gạch bê tông: 3 viên nén, 0,1 MPa; mức theo mác 3,5/3,1 … 20/18', 'TCVN 6477:2016 (nguồn thứ cấp khớp Excel)', 'y', 'Đối chiếu bản gốc', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:01:36.037');
INSERT INTO public.verification_item VALUES ('V07', 'Hệ số hình dạng K – cách nội suy', 'Excel (mâu thuẫn L14)', 'r', 'TCVN 6477 Phụ lục A', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:01:36.037');
INSERT INTO public.verification_item VALUES ('V08', 'Gạch bê tông – độ thấm, độ rỗng, làm tròn', 'Excel', 'r', 'TCVN 6477', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:01:36.037');
INSERT INTO public.verification_item VALUES ('V09', 'Cốt liệu – khối lượng mẫu Bảng 2, Bảng 3', 'TCVN 7572-1:2006', 'y', 'Ký; chốt cách áp hệ số "4 lần"', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:01:36.037');
INSERT INTO public.verification_item VALUES ('V10', 'Cốt liệu – thành phần hạt, Mk, bùn bụi sét, thoi dẹt, LA, nén dập', 'Excel + thông lệ', 'y', 'TCVN 7572-2, -8, -11, -12, -13', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:01:36.037');
INSERT INTO public.verification_item VALUES ('V11', 'Cl⁻ = 0,0355 × (V₁N₁ − V₂N₂)/m × 100', 'Excel', 'r', 'TCVN 7572-15', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:01:36.037');
INSERT INTO public.verification_item VALUES ('V12', 'Kiềm-silic: Sc, Rc, đường ranh giới vùng', 'Excel', 'r', 'TCVN 7572-14', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:01:36.037');
INSERT INTO public.verification_item VALUES ('V13', 'Mác đá theo nén dập (Bảng 6), bao cấp phối, mức sỏi', 'Excel', 'r', 'TCVN 7570:2006', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:01:36.037');
INSERT INTO public.verification_item VALUES ('V14', 'Cát: bao cấp phối, lọt 140 µm, mức bùn/sét', 'Excel (mẫu phiếu cũ QCVN 16:2019)', 'r', 'TCVN 9205:2012, 7570, QCVN 16', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:01:36.037');
INSERT INTO public.verification_item VALUES ('V15', 'Keo dán gạch: quy tắc ±20 %, định nghĩa thời gian mở', 'TCVN 7899-2 (nguồn thứ cấp)', 'y', 'Đối chiếu bản gốc', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:01:36.037');
INSERT INTO public.verification_item VALUES ('V16', 'Keo dán gạch: mức C1/C2, điều kiện dưỡng hộ, môi trường thử', 'Excel', 'r', 'TCVN 7899-1, -2', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:01:36.037');
INSERT INTO public.verification_item VALUES ('V17', 'Ống HDPE: toàn bộ mức yêu cầu & phương pháp', 'Excel', 'r', 'TCVN 8699:2011 + tiêu chuẩn viện dẫn', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:01:36.037');
INSERT INTO public.verification_item VALUES ('V18', 'Làm tròn các chỉ tiêu ghi "đối chiếu" ở mục 5.3', 'Thông lệ', 'y', 'Theo từng tiêu chuẩn', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:01:36.037');
INSERT INTO public.verification_item VALUES ('V19', 'Số mẫu dự phòng, số mẫu lưu (mục 4.3)', 'Thiết kế đề xuất', 'k', 'Giám đốc duyệt', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:01:36.037');
INSERT INTO public.verification_item VALUES ('V20', 'Hạn lưu mẫu 30 ngày', 'Thiết kế đề xuất', 'k', 'Giám đốc duyệt', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:01:36.037');
INSERT INTO public.verification_item VALUES ('V21', 'Giới hạn % sửa giá theo vai trò', 'Chưa có', 'k', 'Giám đốc quyết', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:01:36.037');
INSERT INTO public.verification_item VALUES ('V22', 'Thoi dẹt nhiều cỡ hạt: trung bình có trọng số theo % sót riêng (Excel đang cộng thẳng)', 'TCVN 7572-13:2006 (đọc hiểu); Excel ASIA khác', 'r', 'QLKT đối chiếu TCVN 7572-13 mục tính kết quả, chốt L18', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:41:25.1');
INSERT INTO public.verification_item VALUES ('V23', 'Bộ sàng theo cỡ hạt & bảng Mác đá (Bảng 6) dạng bảng tra', 'Excel ASIA + TCVN 7570:2006 (soạn lại)', 'r', 'QLKT đối chiếu từng số trong bảng tra MAC_DA_* và bao cấp phối', NULL, NULL, NULL, NULL, NULL, '2026-11-26 13:41:25.1');


--
-- Name: __drizzle_migrations_id_seq; Type: SEQUENCE SET; Schema: drizzle; Owner: -
--

SELECT pg_catalog.setval('drizzle.__drizzle_migrations_id_seq', 495, true);


--
-- Name: __drizzle_migrations __drizzle_migrations_pkey; Type: CONSTRAINT; Schema: drizzle; Owner: -
--

ALTER TABLE ONLY drizzle.__drizzle_migrations
    ADD CONSTRAINT __drizzle_migrations_pkey PRIMARY KEY (id);


--
-- Name: account account_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.account
    ADD CONSTRAINT account_pkey PRIMARY KEY (id);


--
-- Name: activity_note activity_note_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.activity_note
    ADD CONSTRAINT activity_note_pkey PRIMARY KEY (id);


--
-- Name: app_meta app_meta_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.app_meta
    ADD CONSTRAINT app_meta_pkey PRIMARY KEY (key);


--
-- Name: assignment assignment_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.assignment
    ADD CONSTRAINT assignment_pkey PRIMARY KEY (id);


--
-- Name: attachment attachment_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attachment
    ADD CONSTRAINT attachment_pkey PRIMARY KEY (id);


--
-- Name: audit_log audit_log_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_log
    ADD CONSTRAINT audit_log_pkey PRIMARY KEY (id);


--
-- Name: calibration calibration_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.calibration
    ADD CONSTRAINT calibration_pkey PRIMARY KEY (id);


--
-- Name: config_version config_version_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.config_version
    ADD CONSTRAINT config_version_pkey PRIMARY KEY (id);


--
-- Name: contact contact_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contact
    ADD CONSTRAINT contact_pkey PRIMARY KEY (id);


--
-- Name: counter counter_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.counter
    ADD CONSTRAINT counter_pkey PRIMARY KEY (key);


--
-- Name: customer customer_code_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customer
    ADD CONSTRAINT customer_code_unique UNIQUE (code);


--
-- Name: customer customer_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customer
    ADD CONSTRAINT customer_pkey PRIMARY KEY (id);


--
-- Name: data_revision data_revision_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.data_revision
    ADD CONSTRAINT data_revision_pkey PRIMARY KEY (id);


--
-- Name: delegation delegation_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.delegation
    ADD CONSTRAINT delegation_pkey PRIMARY KEY (id);


--
-- Name: env_log env_log_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.env_log
    ADD CONSTRAINT env_log_pkey PRIMARY KEY (id);


--
-- Name: equipment equipment_code_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.equipment
    ADD CONSTRAINT equipment_code_unique UNIQUE (code);


--
-- Name: equipment equipment_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.equipment
    ADD CONSTRAINT equipment_pkey PRIMARY KEY (id);


--
-- Name: full_process_grant full_process_grant_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.full_process_grant
    ADD CONSTRAINT full_process_grant_pkey PRIMARY KEY (id);


--
-- Name: intake_batch intake_batch_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.intake_batch
    ADD CONSTRAINT intake_batch_pkey PRIMARY KEY (id);


--
-- Name: market_price market_price_parameter_id_competitor_pk; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.market_price
    ADD CONSTRAINT market_price_parameter_id_competitor_pk PRIMARY KEY (parameter_id, competitor);


--
-- Name: material_group material_group_no_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.material_group
    ADD CONSTRAINT material_group_no_unique UNIQUE (no);


--
-- Name: material_group material_group_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.material_group
    ADD CONSTRAINT material_group_pkey PRIMARY KEY (id);


--
-- Name: nonconformity nonconformity_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nonconformity
    ADD CONSTRAINT nonconformity_pkey PRIMARY KEY (id);


--
-- Name: note_mention note_mention_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.note_mention
    ADD CONSTRAINT note_mention_pkey PRIMARY KEY (id);


--
-- Name: payment payment_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment
    ADD CONSTRAINT payment_pkey PRIMARY KEY (id);


--
-- Name: report report_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.report
    ADD CONSTRAINT report_pkey PRIMARY KEY (id);


--
-- Name: request_line request_line_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.request_line
    ADD CONSTRAINT request_line_pkey PRIMARY KEY (id);


--
-- Name: request request_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.request
    ADD CONSTRAINT request_pkey PRIMARY KEY (id);


--
-- Name: role role_code_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role
    ADD CONSTRAINT role_code_unique UNIQUE (code);


--
-- Name: role_permission role_permission_role_id_permission_pk; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role_permission
    ADD CONSTRAINT role_permission_role_id_permission_pk PRIMARY KEY (role_id, permission);


--
-- Name: role role_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role
    ADD CONSTRAINT role_pkey PRIMARY KEY (id);


--
-- Name: room room_code_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.room
    ADD CONSTRAINT room_code_unique UNIQUE (code);


--
-- Name: room room_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.room
    ADD CONSTRAINT room_pkey PRIMARY KEY (id);


--
-- Name: sample sample_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sample
    ADD CONSTRAINT sample_pkey PRIMARY KEY (id);


--
-- Name: sample_transfer sample_transfer_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sample_transfer
    ADD CONSTRAINT sample_transfer_pkey PRIMARY KEY (id);


--
-- Name: saved_filter saved_filter_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_filter
    ADD CONSTRAINT saved_filter_pkey PRIMARY KEY (id);


--
-- Name: session session_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.session
    ADD CONSTRAINT session_pkey PRIMARY KEY (id);


--
-- Name: session session_token_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.session
    ADD CONSTRAINT session_token_unique UNIQUE (token);


--
-- Name: staff_certificate staff_certificate_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff_certificate
    ADD CONSTRAINT staff_certificate_pkey PRIMARY KEY (id);


--
-- Name: standard_doc standard_doc_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.standard_doc
    ADD CONSTRAINT standard_doc_pkey PRIMARY KEY (id);


--
-- Name: subcontract subcontract_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subcontract
    ADD CONSTRAINT subcontract_pkey PRIMARY KEY (id);


--
-- Name: subcontractor subcontractor_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subcontractor
    ADD CONSTRAINT subcontractor_pkey PRIMARY KEY (id);


--
-- Name: test_package test_package_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.test_package
    ADD CONSTRAINT test_package_pkey PRIMARY KEY (id);


--
-- Name: test_parameter test_parameter_code_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.test_parameter
    ADD CONSTRAINT test_parameter_code_unique UNIQUE (code);


--
-- Name: test_parameter test_parameter_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.test_parameter
    ADD CONSTRAINT test_parameter_pkey PRIMARY KEY (id);


--
-- Name: test_price test_price_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.test_price
    ADD CONSTRAINT test_price_pkey PRIMARY KEY (id);


--
-- Name: test_session test_session_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.test_session
    ADD CONSTRAINT test_session_pkey PRIMARY KEY (id);


--
-- Name: two_factor two_factor_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.two_factor
    ADD CONSTRAINT two_factor_pkey PRIMARY KEY (id);


--
-- Name: user user_email_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."user"
    ADD CONSTRAINT user_email_unique UNIQUE (email);


--
-- Name: user user_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."user"
    ADD CONSTRAINT user_pkey PRIMARY KEY (id);


--
-- Name: user_role user_role_user_id_role_id_pk; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_role
    ADD CONSTRAINT user_role_user_id_role_id_pk PRIMARY KEY (user_id, role_id);


--
-- Name: verification_item verification_item_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.verification_item
    ADD CONSTRAINT verification_item_pkey PRIMARY KEY (code);


--
-- Name: verification verification_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.verification
    ADD CONSTRAINT verification_pkey PRIMARY KEY (id);


--
-- Name: account_userId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "account_userId_idx" ON public.account USING btree (user_id);


--
-- Name: asg_form_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX asg_form_idx ON public.assignment USING btree (form_code);


--
-- Name: asg_sample_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX asg_sample_idx ON public.assignment USING btree (sample_id);


--
-- Name: asg_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX asg_status_idx ON public.assignment USING btree (status);


--
-- Name: audit_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX audit_at_idx ON public.audit_log USING btree (at);


--
-- Name: audit_entity_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX audit_entity_idx ON public.audit_log USING btree (entity, entity_id);


--
-- Name: calib_eq_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX calib_eq_idx ON public.calibration USING btree (equipment_id, performed_on);


--
-- Name: cfg_kind_code_ver_uq; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX cfg_kind_code_ver_uq ON public.config_version USING btree (kind, code, version);


--
-- Name: cfg_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX cfg_status_idx ON public.config_version USING btree (status);


--
-- Name: delegation_to_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX delegation_to_idx ON public.delegation USING btree (to_user_id);


--
-- Name: env_room_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX env_room_at_idx ON public.env_log USING btree (room_id, at);


--
-- Name: fpg_user_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX fpg_user_idx ON public.full_process_grant USING btree (user_id);


--
-- Name: intake_batch_code_uq; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX intake_batch_code_uq ON public.intake_batch USING btree (code);


--
-- Name: mention_user_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX mention_user_idx ON public.note_mention USING btree (user_id);


--
-- Name: note_entity_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX note_entity_idx ON public.activity_note USING btree (entity, entity_id);


--
-- Name: package_group_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX package_group_idx ON public.test_package USING btree (group_no);


--
-- Name: param_group_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX param_group_idx ON public.test_parameter USING btree (group_id, seq);


--
-- Name: payment_request_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payment_request_idx ON public.payment USING btree (request_id);


--
-- Name: price_param_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX price_param_idx ON public.test_price USING btree (parameter_id, effective_from);


--
-- Name: report_no_uq; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX report_no_uq ON public.report USING btree (no);


--
-- Name: report_sample_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX report_sample_idx ON public.report USING btree (sample_id);


--
-- Name: report_token_uq; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX report_token_uq ON public.report USING btree (verify_token);


--
-- Name: request_batch_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX request_batch_idx ON public.request USING btree (batch_id);


--
-- Name: request_customer_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX request_customer_idx ON public.request USING btree (customer_id);


--
-- Name: request_no_uq; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX request_no_uq ON public.request USING btree (no);


--
-- Name: request_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX request_status_idx ON public.request USING btree (status);


--
-- Name: revision_asg_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX revision_asg_idx ON public.data_revision USING btree (assignment_id);


--
-- Name: rline_req_param_uq; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX rline_req_param_uq ON public.request_line USING btree (request_id, parameter_id);


--
-- Name: sample_code_uq; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX sample_code_uq ON public.sample USING btree (code);


--
-- Name: sample_request_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sample_request_idx ON public.sample USING btree (request_id);


--
-- Name: sample_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sample_status_idx ON public.sample USING btree (status);


--
-- Name: saved_filter_user_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX saved_filter_user_idx ON public.saved_filter USING btree (user_id, list);


--
-- Name: session_code_uq; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX session_code_uq ON public.test_session USING btree (code);


--
-- Name: session_userId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "session_userId_idx" ON public.session USING btree (user_id);


--
-- Name: std_code_uq; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX std_code_uq ON public.standard_doc USING btree (code);


--
-- Name: subcontract_asg_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX subcontract_asg_idx ON public.subcontract USING btree (assignment_id);


--
-- Name: transfer_sample_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX transfer_sample_idx ON public.sample_transfer USING btree (sample_id);


--
-- Name: twoFactor_secret_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "twoFactor_secret_idx" ON public.two_factor USING btree (secret);


--
-- Name: twoFactor_userId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "twoFactor_userId_idx" ON public.two_factor USING btree (user_id);


--
-- Name: verification_identifier_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX verification_identifier_idx ON public.verification USING btree (identifier);


--
-- Name: account account_user_id_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.account
    ADD CONSTRAINT account_user_id_user_id_fk FOREIGN KEY (user_id) REFERENCES public."user"(id) ON DELETE CASCADE;


--
-- Name: activity_note activity_note_user_id_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.activity_note
    ADD CONSTRAINT activity_note_user_id_user_id_fk FOREIGN KEY (user_id) REFERENCES public."user"(id);


--
-- Name: assignment assignment_entered_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.assignment
    ADD CONSTRAINT assignment_entered_by_user_id_fk FOREIGN KEY (entered_by) REFERENCES public."user"(id);


--
-- Name: assignment assignment_form_config_id_config_version_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.assignment
    ADD CONSTRAINT assignment_form_config_id_config_version_id_fk FOREIGN KEY (form_config_id) REFERENCES public.config_version(id);


--
-- Name: assignment assignment_locked_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.assignment
    ADD CONSTRAINT assignment_locked_by_user_id_fk FOREIGN KEY (locked_by) REFERENCES public."user"(id);


--
-- Name: assignment assignment_parameter_id_test_parameter_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.assignment
    ADD CONSTRAINT assignment_parameter_id_test_parameter_id_fk FOREIGN KEY (parameter_id) REFERENCES public.test_parameter(id);


--
-- Name: assignment assignment_requirement_config_id_config_version_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.assignment
    ADD CONSTRAINT assignment_requirement_config_id_config_version_id_fk FOREIGN KEY (requirement_config_id) REFERENCES public.config_version(id);


--
-- Name: assignment assignment_reviewed_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.assignment
    ADD CONSTRAINT assignment_reviewed_by_user_id_fk FOREIGN KEY (reviewed_by) REFERENCES public."user"(id);


--
-- Name: assignment assignment_sample_id_sample_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.assignment
    ADD CONSTRAINT assignment_sample_id_sample_id_fk FOREIGN KEY (sample_id) REFERENCES public.sample(id) ON DELETE CASCADE;


--
-- Name: assignment assignment_technician_id_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.assignment
    ADD CONSTRAINT assignment_technician_id_user_id_fk FOREIGN KEY (technician_id) REFERENCES public."user"(id);


--
-- Name: attachment attachment_uploaded_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attachment
    ADD CONSTRAINT attachment_uploaded_by_user_id_fk FOREIGN KEY (uploaded_by) REFERENCES public."user"(id);


--
-- Name: calibration calibration_created_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.calibration
    ADD CONSTRAINT calibration_created_by_user_id_fk FOREIGN KEY (created_by) REFERENCES public."user"(id);


--
-- Name: calibration calibration_equipment_id_equipment_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.calibration
    ADD CONSTRAINT calibration_equipment_id_equipment_id_fk FOREIGN KEY (equipment_id) REFERENCES public.equipment(id) ON DELETE CASCADE;


--
-- Name: config_version config_version_approved_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.config_version
    ADD CONSTRAINT config_version_approved_by_user_id_fk FOREIGN KEY (approved_by) REFERENCES public."user"(id);


--
-- Name: config_version config_version_created_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.config_version
    ADD CONSTRAINT config_version_created_by_user_id_fk FOREIGN KEY (created_by) REFERENCES public."user"(id);


--
-- Name: config_version config_version_submitted_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.config_version
    ADD CONSTRAINT config_version_submitted_by_user_id_fk FOREIGN KEY (submitted_by) REFERENCES public."user"(id);


--
-- Name: contact contact_customer_id_customer_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contact
    ADD CONSTRAINT contact_customer_id_customer_id_fk FOREIGN KEY (customer_id) REFERENCES public.customer(id) ON DELETE CASCADE;


--
-- Name: data_revision data_revision_assignment_id_assignment_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.data_revision
    ADD CONSTRAINT data_revision_assignment_id_assignment_id_fk FOREIGN KEY (assignment_id) REFERENCES public.assignment(id);


--
-- Name: data_revision data_revision_user_id_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.data_revision
    ADD CONSTRAINT data_revision_user_id_user_id_fk FOREIGN KEY (user_id) REFERENCES public."user"(id);


--
-- Name: delegation delegation_created_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.delegation
    ADD CONSTRAINT delegation_created_by_user_id_fk FOREIGN KEY (created_by) REFERENCES public."user"(id);


--
-- Name: delegation delegation_from_user_id_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.delegation
    ADD CONSTRAINT delegation_from_user_id_user_id_fk FOREIGN KEY (from_user_id) REFERENCES public."user"(id);


--
-- Name: delegation delegation_role_id_role_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.delegation
    ADD CONSTRAINT delegation_role_id_role_id_fk FOREIGN KEY (role_id) REFERENCES public.role(id);


--
-- Name: delegation delegation_to_user_id_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.delegation
    ADD CONSTRAINT delegation_to_user_id_user_id_fk FOREIGN KEY (to_user_id) REFERENCES public."user"(id);


--
-- Name: env_log env_log_equipment_id_equipment_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.env_log
    ADD CONSTRAINT env_log_equipment_id_equipment_id_fk FOREIGN KEY (equipment_id) REFERENCES public.equipment(id);


--
-- Name: env_log env_log_room_id_room_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.env_log
    ADD CONSTRAINT env_log_room_id_room_id_fk FOREIGN KEY (room_id) REFERENCES public.room(id);


--
-- Name: env_log env_log_user_id_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.env_log
    ADD CONSTRAINT env_log_user_id_user_id_fk FOREIGN KEY (user_id) REFERENCES public."user"(id);


--
-- Name: equipment equipment_room_id_room_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.equipment
    ADD CONSTRAINT equipment_room_id_room_id_fk FOREIGN KEY (room_id) REFERENCES public.room(id);


--
-- Name: full_process_grant full_process_grant_granted_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.full_process_grant
    ADD CONSTRAINT full_process_grant_granted_by_user_id_fk FOREIGN KEY (granted_by) REFERENCES public."user"(id);


--
-- Name: full_process_grant full_process_grant_revoked_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.full_process_grant
    ADD CONSTRAINT full_process_grant_revoked_by_user_id_fk FOREIGN KEY (revoked_by) REFERENCES public."user"(id);


--
-- Name: full_process_grant full_process_grant_user_id_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.full_process_grant
    ADD CONSTRAINT full_process_grant_user_id_user_id_fk FOREIGN KEY (user_id) REFERENCES public."user"(id);


--
-- Name: intake_batch intake_batch_created_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.intake_batch
    ADD CONSTRAINT intake_batch_created_by_user_id_fk FOREIGN KEY (created_by) REFERENCES public."user"(id);


--
-- Name: intake_batch intake_batch_customer_id_customer_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.intake_batch
    ADD CONSTRAINT intake_batch_customer_id_customer_id_fk FOREIGN KEY (customer_id) REFERENCES public.customer(id);


--
-- Name: market_price market_price_parameter_id_test_parameter_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.market_price
    ADD CONSTRAINT market_price_parameter_id_test_parameter_id_fk FOREIGN KEY (parameter_id) REFERENCES public.test_parameter(id) ON DELETE CASCADE;


--
-- Name: nonconformity nonconformity_decided_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nonconformity
    ADD CONSTRAINT nonconformity_decided_by_user_id_fk FOREIGN KEY (decided_by) REFERENCES public."user"(id);


--
-- Name: nonconformity nonconformity_reported_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nonconformity
    ADD CONSTRAINT nonconformity_reported_by_user_id_fk FOREIGN KEY (reported_by) REFERENCES public."user"(id);


--
-- Name: note_mention note_mention_note_id_activity_note_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.note_mention
    ADD CONSTRAINT note_mention_note_id_activity_note_id_fk FOREIGN KEY (note_id) REFERENCES public.activity_note(id);


--
-- Name: note_mention note_mention_user_id_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.note_mention
    ADD CONSTRAINT note_mention_user_id_user_id_fk FOREIGN KEY (user_id) REFERENCES public."user"(id);


--
-- Name: payment payment_created_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment
    ADD CONSTRAINT payment_created_by_user_id_fk FOREIGN KEY (created_by) REFERENCES public."user"(id);


--
-- Name: payment payment_request_id_request_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment
    ADD CONSTRAINT payment_request_id_request_id_fk FOREIGN KEY (request_id) REFERENCES public.request(id);


--
-- Name: report report_approved_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.report
    ADD CONSTRAINT report_approved_by_user_id_fk FOREIGN KEY (approved_by) REFERENCES public."user"(id);


--
-- Name: report report_post_review_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.report
    ADD CONSTRAINT report_post_review_by_user_id_fk FOREIGN KEY (post_review_by) REFERENCES public."user"(id);


--
-- Name: report report_sample_id_sample_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.report
    ADD CONSTRAINT report_sample_id_sample_id_fk FOREIGN KEY (sample_id) REFERENCES public.sample(id);


--
-- Name: report report_sent_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.report
    ADD CONSTRAINT report_sent_by_user_id_fk FOREIGN KEY (sent_by) REFERENCES public."user"(id);


--
-- Name: request request_confirmed_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.request
    ADD CONSTRAINT request_confirmed_by_user_id_fk FOREIGN KEY (confirmed_by) REFERENCES public."user"(id);


--
-- Name: request request_contact_id_contact_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.request
    ADD CONSTRAINT request_contact_id_contact_id_fk FOREIGN KEY (contact_id) REFERENCES public.contact(id);


--
-- Name: request request_created_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.request
    ADD CONSTRAINT request_created_by_user_id_fk FOREIGN KEY (created_by) REFERENCES public."user"(id);


--
-- Name: request request_customer_id_customer_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.request
    ADD CONSTRAINT request_customer_id_customer_id_fk FOREIGN KEY (customer_id) REFERENCES public.customer(id);


--
-- Name: request_line request_line_parameter_id_test_parameter_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.request_line
    ADD CONSTRAINT request_line_parameter_id_test_parameter_id_fk FOREIGN KEY (parameter_id) REFERENCES public.test_parameter(id);


--
-- Name: request_line request_line_price_approved_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.request_line
    ADD CONSTRAINT request_line_price_approved_by_user_id_fk FOREIGN KEY (price_approved_by) REFERENCES public."user"(id);


--
-- Name: request_line request_line_request_id_request_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.request_line
    ADD CONSTRAINT request_line_request_id_request_id_fk FOREIGN KEY (request_id) REFERENCES public.request(id) ON DELETE CASCADE;


--
-- Name: role_permission role_permission_role_id_role_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role_permission
    ADD CONSTRAINT role_permission_role_id_role_id_fk FOREIGN KEY (role_id) REFERENCES public.role(id) ON DELETE CASCADE;


--
-- Name: sample sample_disposed_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sample
    ADD CONSTRAINT sample_disposed_by_user_id_fk FOREIGN KEY (disposed_by) REFERENCES public."user"(id);


--
-- Name: sample sample_request_id_request_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sample
    ADD CONSTRAINT sample_request_id_request_id_fk FOREIGN KEY (request_id) REFERENCES public.request(id) ON DELETE CASCADE;


--
-- Name: sample_transfer sample_transfer_recorded_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sample_transfer
    ADD CONSTRAINT sample_transfer_recorded_by_user_id_fk FOREIGN KEY (recorded_by) REFERENCES public."user"(id);


--
-- Name: sample_transfer sample_transfer_sample_id_sample_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sample_transfer
    ADD CONSTRAINT sample_transfer_sample_id_sample_id_fk FOREIGN KEY (sample_id) REFERENCES public.sample(id);


--
-- Name: saved_filter saved_filter_user_id_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_filter
    ADD CONSTRAINT saved_filter_user_id_user_id_fk FOREIGN KEY (user_id) REFERENCES public."user"(id) ON DELETE CASCADE;


--
-- Name: session session_user_id_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.session
    ADD CONSTRAINT session_user_id_user_id_fk FOREIGN KEY (user_id) REFERENCES public."user"(id) ON DELETE CASCADE;


--
-- Name: staff_certificate staff_certificate_user_id_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff_certificate
    ADD CONSTRAINT staff_certificate_user_id_user_id_fk FOREIGN KEY (user_id) REFERENCES public."user"(id) ON DELETE CASCADE;


--
-- Name: subcontract subcontract_assignment_id_assignment_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subcontract
    ADD CONSTRAINT subcontract_assignment_id_assignment_id_fk FOREIGN KEY (assignment_id) REFERENCES public.assignment(id);


--
-- Name: subcontract subcontract_received_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subcontract
    ADD CONSTRAINT subcontract_received_by_user_id_fk FOREIGN KEY (received_by) REFERENCES public."user"(id);


--
-- Name: subcontract subcontract_sent_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subcontract
    ADD CONSTRAINT subcontract_sent_by_user_id_fk FOREIGN KEY (sent_by) REFERENCES public."user"(id);


--
-- Name: test_package test_package_created_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.test_package
    ADD CONSTRAINT test_package_created_by_user_id_fk FOREIGN KEY (created_by) REFERENCES public."user"(id);


--
-- Name: test_parameter test_parameter_group_id_material_group_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.test_parameter
    ADD CONSTRAINT test_parameter_group_id_material_group_id_fk FOREIGN KEY (group_id) REFERENCES public.material_group(id);


--
-- Name: test_parameter test_parameter_subcontractor_id_subcontractor_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.test_parameter
    ADD CONSTRAINT test_parameter_subcontractor_id_subcontractor_id_fk FOREIGN KEY (subcontractor_id) REFERENCES public.subcontractor(id);


--
-- Name: test_price test_price_created_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.test_price
    ADD CONSTRAINT test_price_created_by_user_id_fk FOREIGN KEY (created_by) REFERENCES public."user"(id);


--
-- Name: test_price test_price_parameter_id_test_parameter_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.test_price
    ADD CONSTRAINT test_price_parameter_id_test_parameter_id_fk FOREIGN KEY (parameter_id) REFERENCES public.test_parameter(id) ON DELETE CASCADE;


--
-- Name: test_session test_session_parameter_id_test_parameter_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.test_session
    ADD CONSTRAINT test_session_parameter_id_test_parameter_id_fk FOREIGN KEY (parameter_id) REFERENCES public.test_parameter(id);


--
-- Name: test_session test_session_room_id_room_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.test_session
    ADD CONSTRAINT test_session_room_id_room_id_fk FOREIGN KEY (room_id) REFERENCES public.room(id);


--
-- Name: test_session test_session_technician_id_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.test_session
    ADD CONSTRAINT test_session_technician_id_user_id_fk FOREIGN KEY (technician_id) REFERENCES public."user"(id);


--
-- Name: two_factor two_factor_user_id_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.two_factor
    ADD CONSTRAINT two_factor_user_id_user_id_fk FOREIGN KEY (user_id) REFERENCES public."user"(id) ON DELETE CASCADE;


--
-- Name: user_role user_role_role_id_role_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_role
    ADD CONSTRAINT user_role_role_id_role_id_fk FOREIGN KEY (role_id) REFERENCES public.role(id) ON DELETE CASCADE;


--
-- Name: user_role user_role_user_id_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_role
    ADD CONSTRAINT user_role_user_id_user_id_fk FOREIGN KEY (user_id) REFERENCES public."user"(id) ON DELETE CASCADE;


--
-- Name: verification_item verification_item_verified_by_user_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.verification_item
    ADD CONSTRAINT verification_item_verified_by_user_id_fk FOREIGN KEY (verified_by) REFERENCES public."user"(id);


--
-- PostgreSQL database dump complete
--


