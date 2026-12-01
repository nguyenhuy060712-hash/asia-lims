/**
 * DANH SÁCH CHỈ TIÊU (Tài liệu 12 mục 4 – học Odoo: một danh sách, nhiều bộ lọc sẵn):
 *  - "cho_thu"  → 2 · Chờ thử: việc chưa có kết quả, tick 1 hoặc nhiều mẫu cùng phép thử → Nhập kết quả
 *  - "cho_kiem" → 3 · Chờ kiểm: việc có kết quả, cũ nhất lên đầu, tick → Kiểm (người kiểm ≠ người nhập)
 *  - "tat_ca"   → Tra cứu chỉ tiêu: mọi bước
 * Phân trang ở máy chủ (50 dòng/trang). Chỉ đọc – thao tác đi qua các action có kiểm quyền.
 */
import { and, asc, count, desc, eq, ilike, inArray, isNotNull, isNull, ne, or, sql, type SQL } from "drizzle-orm";
import type { Db } from "@/db/create";
import { assignment, customer, request, sample, testParameter, user } from "@/db/schema";
import { readyOn, type StageState, type StoredResult } from "./lab-core";

export type TaskMode = "cho_thu" | "cho_kiem" | "tat_ca";
export const TASK_PAGE = 50;
const WAITING = ["cho_chuan_bi", "dang_chuan_bi", "den_han"];

/** Bộ lọc sẵn của từng danh sách */
export const TASK_PRESETS: Record<TaskMode, Record<string, string>> = {
  cho_thu: { qua_han: "Quá hạn", gap: "Gấp", thu_lai: "Thử lại / bị trả lại", tam_dung: "Tạm dừng" },
  cho_kiem: { canh_bao: "Có cờ cảnh báo", khong_dat: "Không đạt", cua_toi: "Tôi đã nhập" },
  tat_ca: { cho_thu: "Chờ thử", co_ket_qua: "Có kết quả", da_kiem: "Đã kiểm", da_phat_hanh: "Đã phát hành", tam_dung: "Tạm dừng", thue_ngoai: "Thuê ngoài", huy: "Đã hủy" },
};

export type TaskFilter = { q?: string; loc?: string; pt?: string; page?: number };

function modeWhere(mode: TaskMode, loc: string | undefined, me: string, today: string): SQL[] {
  const flagSql = sql`exists (select 1 from jsonb_array_elements(coalesce(${assignment.result}->'flags', '[]'::jsonb)) f where f->>'level' <> 'thong_tin')`;
  if (mode === "cho_thu") {
    const c: SQL[] = [inArray(assignment.status, WAITING), eq(assignment.outsourced, false)];
    if (loc === "tam_dung") c.push(isNotNull(assignment.pause));
    else c.push(isNull(assignment.pause));
    if (loc === "qua_han") c.push(sql`coalesce(${assignment.dueOn}, ${assignment.expectedOn}) < ${today}`);
    if (loc === "gap") c.push(eq(assignment.priority, "gap"));
    if (loc === "thu_lai") c.push(or(sql`${assignment.attempt} > 1`, isNotNull(assignment.reviewNote))!);
    return c;
  }
  if (mode === "cho_kiem") {
    const c: SQL[] = [eq(assignment.status, "da_nhap"), isNull(assignment.pause)];
    if (loc === "canh_bao") c.push(flagSql);
    if (loc === "khong_dat") c.push(sql`(${assignment.result}->>'pass') = 'false'`);
    if (loc === "cua_toi") c.push(eq(assignment.enteredBy, me));
    return c;
  }
  switch (loc) {
    case "cho_thu": return [inArray(assignment.status, WAITING), isNull(assignment.pause), eq(assignment.outsourced, false)];
    case "co_ket_qua": return [eq(assignment.status, "da_nhap")];
    case "da_kiem": return [eq(assignment.status, "da_soat_xet")];
    case "da_phat_hanh": return [eq(assignment.status, "da_phat_hanh")];
    case "tam_dung": return [isNotNull(assignment.pause), inArray(assignment.status, [...WAITING, "da_nhap", "cho_gui", "da_gui"])];
    case "thue_ngoai": return [eq(assignment.outsourced, true), ne(assignment.status, "huy")];
    case "huy": return [eq(assignment.status, "huy")];
    default: return [ne(assignment.status, "huy"), ne(assignment.status, "thu_lai")];
  }
}

export async function listTasks(db: Db, mode: TaskMode, f: TaskFilter, me: string, today: string) {
  const conds: SQL[] = [eq(request.status, "da_tiep_nhan"), ne(sample.status, "huy"), ...modeWhere(mode, f.loc, me, today)];
  if (f.pt) conds.push(f.pt.startsWith("p:") ? eq(assignment.parameterId, f.pt.slice(2)) : eq(assignment.formCode, f.pt));
  for (const w of (f.q ?? "").trim().split(/\s+/).filter(Boolean).slice(0, 6)) {
    const like = `%${w}%`;
    conds.push(or(ilike(sample.code, like), ilike(sample.nameRaw, like), ilike(request.no, like), ilike(customer.name, like), ilike(testParameter.name, like))!);
  }
  const where = and(...conds);
  const [{ n }] = await db.select({ n: count() }).from(assignment)
    .innerJoin(sample, eq(sample.id, assignment.sampleId)).innerJoin(request, eq(request.id, sample.requestId))
    .innerJoin(customer, eq(customer.id, request.customerId)).innerJoin(testParameter, eq(testParameter.id, assignment.parameterId))
    .where(where);
  const pages = Math.max(1, Math.ceil(n / TASK_PAGE));
  const page = Math.min(Math.max(1, f.page ?? 1), pages);
  const order = mode === "cho_thu"
    ? [sql`case when ${assignment.priority} = 'gap' then 0 else 1 end`, sql`coalesce(${assignment.dueOn}, ${assignment.expectedOn}) asc nulls last`, asc(sample.code)]
    : mode === "cho_kiem" ? [asc(assignment.enteredAt), asc(sample.code)] : [desc(assignment.createdAt), asc(sample.code)];
  const rows = await db.select({
    a: assignment, code: sample.code, sampleName: sample.nameRaw, sampleId: sample.id, reqId: request.id, reqNo: request.no, receivedOn: request.receivedOn,
    cust: customer.name, param: testParameter.name, by: user.name,
  }).from(assignment)
    .innerJoin(sample, eq(sample.id, assignment.sampleId)).innerJoin(request, eq(request.id, sample.requestId))
    .innerJoin(customer, eq(customer.id, request.customerId)).innerJoin(testParameter, eq(testParameter.id, assignment.parameterId))
    .leftJoin(user, eq(user.id, assignment.enteredBy))
    .where(where).orderBy(...order).limit(TASK_PAGE).offset((page - 1) * TASK_PAGE);
  return {
    total: n, page, pages,
    rows: rows.map((r) => {
      const res = r.a.result as StoredResult | null;
      return {
        ...r, res,
        values: (res?.results ?? []).map((y) => ({ key: y.key, label: y.label, value: y.values ? y.values.join(" · ") : y.published, unit: y.unit ?? "", checks: (res?.checks ?? []).filter((c) => c.result === y.key) })),
        flags: (res?.flags ?? []).filter((x) => x.level !== "thong_tin"),
        readyOn: readyOn(r.receivedOn, r.a.stages as StageState[]),
      };
    }),
  };
}
export type TaskRow = Awaited<ReturnType<typeof listTasks>>["rows"][number];

/** Các phép thử có việc trong danh sách (để lọc theo phép thử) */
export async function taskTests(db: Db, mode: TaskMode) {
  const st = mode === "cho_thu" ? WAITING : mode === "cho_kiem" ? ["da_nhap"] : null;
  const rows = await db.selectDistinct({ formCode: assignment.formCode, parameterId: assignment.parameterId, name: testParameter.name }).from(assignment)
    .innerJoin(testParameter, eq(testParameter.id, assignment.parameterId))
    .where(st ? inArray(assignment.status, st) : ne(assignment.status, "huy"));
  const m = new Map<string, string>();
  for (const r of rows) m.set(r.formCode ?? `p:${r.parameterId}`, r.name);
  return [...m.entries()].sort((a, b) => a[1].localeCompare(b[1], "vi"));
}
