/**
 * Đợt 3 – 3.6 Hiệu năng (Tài liệu 09 mục 16.3; D05, S31, S32): dữ liệu giả lập MỘT NĂM = 24.000 mẫu (6.000 phiếu × 4 mẫu × 5 việc
 * = 120.000 việc, ~22.000 phiếu kết quả, 150.000 dòng nhật ký) trên CSDL PGlite RIÊNG (mặc định ../.lims-perf – không đụng CSDL máy thử).
 * Đo phần tải dữ liệu của các màn hình chính, mỗi màn hình chạy 3 lần lấy lần chậm nhất; yêu cầu < 1 giây.
 * Chạy: npm run perf   (PERF_DB=pglite:<thư mục> để đổi chỗ; PERF_MOI=1 để tạo lại dữ liệu)
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { rmSync } from "node:fs";
import { asc, eq, inArray, sql } from "drizzle-orm";
import { createDb, type Db } from "../../src/db/create";
import { migrateDb } from "../../src/db/migrate";
import { assignment, configVersion, materialGroup, report, request, role, sample, testParameter, user, userRole } from "../../src/db/schema";
import { bootstrapData } from "../../src/lib/bootstrap";
import { approveConfig, submitConfig } from "../../src/lib/config-core";
import { getAccess } from "../../src/lib/rbac-core";
import { groupSetup, todayVN } from "../../src/lib/lab-core";
import { addDays } from "../../src/lib/catalog-core";

const URL0 = process.env.PERF_DB ?? "pglite:../.lims-perf";
if (URL0.includes(".lims-data")) throw new Error("Không đo trên CSDL máy thử – đặt PERF_DB khác.");
let db: Db;
const today = todayVN();
const results: { name: string; ms: number; note: string }[] = [];
const USERS: [string, string[]][] = [["tn", ["tiep_nhan"]], ["tnv", ["thu_nghiem_vien"]], ["tnv2", ["thu_nghiem_vien"]], ["tp", ["truong_phong"]], ["gd", ["giam_doc"]], ["qlkt", ["ql_ky_thuat"]], ["kt", ["ke_toan"]]];

async function seed() {
  await bootstrapData(db);
  const now = new Date();
  await db.insert(user).values(USERS.map(([id]) => ({ id, name: id.toUpperCase(), email: `${id}@perf.vn`, emailVerified: true, createdAt: now, updatedAt: now })));
  const roles = await db.select().from(role);
  for (const [id, codes] of USERS) await db.insert(userRole).values(codes.filter((c) => roles.some((r) => r.code === c)).map((c) => ({ userId: id, roleId: roles.find((r) => r.code === c)!.id })));
  for (const code of ["YC-GACH-DAT-SET", "BM-GACH-NEN"]) {
    const c = await db.query.configVersion.findFirst({ where: eq(configVersion.code, code) });
    await submitConfig(db, c!.id, "qlkt");
    await approveConfig(db, c!.id, "gd", null);
  }
  const params = (await db.select().from(testParameter).where(inArray(testParameter.code, ["CT-07-01", "CT-07-02", "CT-07-03", "CT-07-04", "CT-07-05"]))).map((p) => p.id);
  const P = `array[${params.map((p) => `'${p}'`).join(",")}]`;
  const t0 = Date.now();
  // 300 khách · 6.000 phiếu rải đều 365 ngày · 4 mẫu/phiếu · 5 việc/mẫu
  await db.execute(sql.raw(`insert into customer (id, code, name, address, phone) select 'c'||g, 'KH'||g, 'Khách hàng '||g, 'Hà Nội', '09'||lpad(g::text, 8, '0') from generate_series(1, 300) g`));
  await db.execute(sql.raw(`insert into request (id, no, customer_id, group_no, received_on, due_on, status, priority, created_by, created_at, confirmed_at)
    select 'r'||g, lpad(g::text, 5, '0')||'.26/VLXD.ASIA-KH'||(1 + g % 300), 'c'||(1 + g % 300), 7, (date '${today}' - (365 - (g * 365 / 6000)))::date, (date '${today}' - (365 - (g * 365 / 6000)) + 7)::date,
      'da_tiep_nhan', case when g % 37 = 0 then 'gap' else 'thuong' end, 'tn', (timestamp '${today}' - ((365 - (g * 365 / 6000)) || ' days')::interval), now()
    from generate_series(1, 6000) g`));
  await db.execute(sql.raw(`insert into request_line (id, request_id, parameter_id, qty, applied_price) select 'l'||g||'-'||k, 'r'||g, (${P})[k], 1, 150000 from generate_series(1, 6000) g, generate_series(1, 5) k`));
  // Tuổi phiếu (ngày) quyết định bước: > 20 ngày đã phát hành; 10–20 chờ kiểm/đã kiểm; < 10 đang chuẩn bị/tới hạn
  await db.execute(sql.raw(`insert into sample (id, request_id, seq, code, name_raw, attrs, received_qty, status)
    select 's'||g||'-'||k, 'r'||g, k, 'M26-'||lpad(((g - 1) * 4 + k)::text, 6, '0'), 'Gạch đất sét nung M75', '{"mac":7.5}'::jsonb, 20,
      case when 365 - (g * 365 / 6000) > 20 then (case when g % 9 = 0 then 'da_phat_hanh' else 'da_tra' end) when 365 - (g * 365 / 6000) > 10 then 'cho_soat_xet' else 'dang_thuc_hien' end
    from generate_series(1, 6000) g, generate_series(1, 4) k`));
  await db.execute(sql.raw(`insert into assignment (id, sample_id, parameter_id, attempt, outsourced, status, priority, technician_id, entered_by, expected_on, pause, stages)
    select 'a'||g||'-'||k||'-'||j, 's'||g||'-'||k, (${P})[j], 1, (j = 5 and g % 11 = 0),
      case when 365 - (g * 365 / 6000) > 20 then 'da_phat_hanh'
           when 365 - (g * 365 / 6000) > 15 then 'da_soat_xet'
           when 365 - (g * 365 / 6000) > 10 then 'da_nhap'
           else (array['cho_chuan_bi','dang_chuan_bi','den_han','den_han'])[1 + (g + j) % 4] end,
      'thuong', case when j % 2 = 0 then 'tnv' when j = 3 then 'tnv2' else null end,
      case when 365 - (g * 365 / 6000) > 10 then (case when j % 2 = 0 then 'tnv' else 'tnv2' end) else null end,
      (date '${today}' - (365 - (g * 365 / 6000)) + 7)::date,
      case when 365 - (g * 365 / 6000) <= 10 and g % 50 = 0 then '{"code":"vat_tu","label":"Thiếu hóa chất, vật tư","watcherId":"tp","since":"${today}T00:00:00Z","byId":"tp"}'::jsonb else null end,
      '[{"name":"Ngâm","hours":24},{"name":"Thử"}]'::jsonb
    from generate_series(1, 6000) g, generate_series(1, 4) k, generate_series(1, 5) j`));
  await db.execute(sql.raw(`insert into report (id, no, sample_id, kind, approved_by, approver_title, issued_at, snapshot, pdf_path, sha256, verify_token, sent_at, sent_via, assignment_ids)
    select 'rp'||s.id, 'KQ26-'||lpad(row_number() over (order by s.id)::text, 6, '0'), s.id, 'du', 'gd', 'GIÁM ĐỐC', r.created_at + interval '8 days', '{}'::jsonb, '/perf/x.pdf', 'h', md5(s.id),
      case when s.status = 'da_tra' then r.created_at + interval '9 days' else null end, case when s.status = 'da_tra' then 'email' else null end, '[]'::jsonb
    from sample s join request r on r.id = s.request_id where s.status in ('da_phat_hanh','da_tra')`));
  await db.execute(sql.raw(`insert into payment (id, request_id, amount, paid_on, method) select 'p'||g, 'r'||g, 3000000, (date '${today}' - (365 - (g * 365 / 6000)) + 10)::date, 'chuyen_khoan' from generate_series(1, 6000) g where g % 3 <> 0`));
  await db.execute(sql.raw(`insert into audit_log (id, at, actor_id, actor_name, action, entity, entity_id) select 'al'||g, now() - (g || ' minutes')::interval, 'tnv', 'TNV', (array['luu_so_lieu','kiem_viec','duyet_phat_hanh','tra_ket_qua'])[1 + g % 4], 'chi_dinh_thu', 'a'||(1 + g % 6000)||'-1-1' from generate_series(1, 150000) g`));
  await db.execute(sql.raw(`analyze`));
  console.log(`Tạo dữ liệu giả lập: ${((Date.now() - t0) / 1000).toFixed(1)} giây`);
}

async function measure(name: string, fn: () => Promise<unknown>, note = "") {
  let worst = 0;
  let out: unknown;
  for (let i = 0; i < 3; i++) {
    const t = performance.now();
    out = await fn();
    worst = Math.max(worst, performance.now() - t);
  }
  results.push({ name, ms: Math.round(worst), note });
  return out;
}

beforeAll(async () => {
  if (process.env.PERF_MOI === "1" && URL0.startsWith("pglite:")) rmSync(URL0.slice(7), { recursive: true, force: true });
  db = createDb(URL0);
  await migrateDb(db, URL0);
  (globalThis as unknown as { __asiaDb?: Db }).__asiaDb = db; // các hàm dùng db chung (queue-data) đọc CSDL đo
  const [{ n }] = (await db.execute(sql`select count(*)::int as n from ${sample}`) as unknown as { rows: { n: number }[] }).rows;
  if (n < 24_000) await seed();
}, 900_000);

afterAll(() => {
  console.log("\n| Màn hình | Thời gian (ms, lần chậm nhất/3) | Ghi chú |\n|---|---:|---|");
  for (const r of results) console.log(`| ${r.name} | ${r.ms} | ${r.note} |`);
});

describe("3.6 Hiệu năng – dữ liệu một năm (24.000 mẫu)", () => {
  it("đủ dữ liệu", async () => {
    const c = (await db.execute(sql`select (select count(*) from ${sample})::int as s, (select count(*) from ${assignment})::int as a, (select count(*) from ${report})::int as r, (select count(*) from audit_log)::int as l`) as unknown as { rows: { s: number; a: number; r: number; l: number }[] }).rows[0];
    console.log(`Mẫu ${c.s} · việc ${c.a} · phiếu KQ ${c.r} · nhật ký ${c.l}`);
    expect(c.s).toBeGreaterThanOrEqual(24_000);
  });

  it("mọi màn hình chính dưới 1 giây", async () => {
    const acc = async (id: string) => ({ id, perms: (await getAccess(db, id)).permissions });
    const { myWork } = await import("../../src/lib/mywork-core");
    const { listTasks } = await import("../../src/lib/task-list");
    const { queue, queueCounts } = await import("../../src/lib/queue-data");
    const { noticesFor, noticeCounts } = await import("../../src/lib/notify-core");
    const { listRequests } = await import("../../src/lib/request-list");
    const { searchSamples } = await import("../../src/lib/search-core");
    const { requestMoney, debtByCustomer } = await import("../../src/lib/money-core");
    const { timeline } = await import("../../src/lib/activity-core");
    const { kpis } = await import("../../src/lib/kpi-core");
    const tnv = await acc("tnv"), gd = await acc("gd"), tn = await acc("tn");

    await measure("Việc của tôi – thử nghiệm viên", () => myWork(db, tnv, today));
    await measure("Việc của tôi – Giám đốc (Chờ tôi + chỉ số)", () => myWork(db, gd, today, { scope: "phong" }));
    await measure("Chuông – một truy vấn đếm", () => noticeCounts(db, "gd", today));
    await measure("Chuông – đầy đủ (Giám đốc)", () => noticesFor(db, "gd", gd.perms, today));
    await measure("Chuông – đầy đủ (Tiếp nhận)", () => noticesFor(db, "tn", tn.perms, today));
    await measure("2 · Chờ thử – trang 1", () => listTasks(db, "cho_thu", {}, "tnv", today), "50 chỉ tiêu/trang");
    await measure("3 · Chờ kiểm – lọc Có cờ cảnh báo", () => listTasks(db, "cho_kiem", { loc: "canh_bao" }, "tp", today));
    await measure("Tra cứu chỉ tiêu – trang 100", () => listTasks(db, "tat_ca", { page: 100 }, "gd", today));
    await measure("Kiểm – hàng đợi", async () => { await queue("kiem"); await queueCounts(); }, "50 mẫu/trang");
    await measure("Duyệt phát hành – hàng đợi", () => queue("phat_hanh"), "50 mẫu/trang");
    await measure("Phiếu yêu cầu – trang 1", () => listRequests(db, {}), "50 phiếu/trang");
    await measure("Phiếu yêu cầu – trang 60", () => listRequests(db, { page: 60 }));
    await measure("Phiếu yêu cầu – lọc Còn nợ", () => listRequests(db, { loc: "no" }));
    await measure("Phiếu yêu cầu – lọc Chờ trả", () => listRequests(db, { loc: "cho_tra" }));
    await measure("Phiếu yêu cầu – tìm theo khách", () => listRequests(db, { q: "Khách hàng 17" }));
    await measure("Tra cứu – từ khóa", () => searchSamples(db, { q: "M26-0123" }, 300));
    await measure("Tra cứu – theo số điện thoại", () => searchSamples(db, { q: "0900000123" }, 300));
    await measure("Công nợ theo khách", () => debtByCustomer(db, today));
    await measure("Chỉ số tháng (Giám đốc)", () => kpis(db, addDays(today, -30), today, today));

    // S31 – bàn làm việc phiếu 30 mẫu × 10 chỉ tiêu: các truy vấn của trang (theo số phiếu, có chỉ mục)
    const big = "rq-s31-big"; // mã riêng – "s31-…" trùng mẫu giả lập (phiếu 31)
    const grp = await db.query.materialGroup.findFirst({ where: eq(materialGroup.no, 7) });
    const p10 = (await db.select().from(testParameter).where(eq(testParameter.groupId, grp!.id)).limit(10)).map((p) => p.id);
    if (!(await db.query.request.findFirst({ where: eq(request.id, big) }))) {
      await db.insert(request).values({ id: big, no: "99998.26/VLXD.ASIA-S31", customerId: "c1", groupNo: 7, receivedOn: today, status: "da_tiep_nhan" });
      await db.insert(sample).values(Array.from({ length: 30 }, (_, i) => ({ id: `big31-s${i}`, requestId: big, seq: i + 1, code: `M26-S31${String(i).padStart(3, "0")}`, nameRaw: "Gạch", status: "dang_thuc_hien" })));
      await db.insert(assignment).values(Array.from({ length: 300 }, (_, i) => ({ id: `big31-a${i}`, sampleId: `big31-s${Math.floor(i / 10)}`, parameterId: p10[i % p10.length], status: "den_han" })));
    }
    await measure("Bàn làm việc phiếu 30 mẫu × 10 chỉ tiêu (S31)", async () => {
      const r = await db.query.request.findFirst({ where: eq(request.id, big), with: { customer: true, lines: { with: { parameter: true } } } });
      const ss = await db.select().from(sample).where(eq(sample.requestId, big)).orderBy(asc(sample.seq));
      await db.select().from(testParameter).where(eq(testParameter.groupId, grp!.id));
      await groupSetup(db, r!.groupNo);
      await db.query.assignment.findMany({ where: inArray(assignment.sampleId, ss.map((s) => s.id)), with: { parameter: { columns: { code: true, name: true } } } });
      await db.select().from(report).where(inArray(report.sampleId, ss.map((s) => s.id)));
      await requestMoney(db, [big]);
      await timeline(db, "request", big);
    }, "300 việc");

    // Tiền tính trong CSDL (công nợ cả năm) phải khớp cách tính từng phiếu
    const { moneyOfConfirmed } = await import("../../src/lib/money-core");
    const all = await moneyOfConfirmed(db);
    const pick = [...all.keys()].filter((_, i) => i % 20 === 0).concat(big);
    const one = await requestMoney(db, pick);
    for (const id of pick) expect(all.get(id), id).toEqual(one.get(id));

    const slow = results.filter((r) => r.ms >= 1000);
    expect(slow, `Màn hình chậm: ${slow.map((s) => `${s.name} ${s.ms} ms`).join(", ")}`).toHaveLength(0);
  }, 600_000);
});
