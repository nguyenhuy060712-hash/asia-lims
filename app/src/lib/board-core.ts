/**
 * BẢNG CÔNG VIỆC (M6 – Tài liệu 09 mục 11.6): kanban theo VIỆC.
 * Cột: Chờ chuẩn bị · Đang chuẩn bị · Tới hạn thử · Có kết quả · Đã kiểm · Thuê ngoài · Tạm dừng. Phát hành rồi thì rời bảng.
 * Kéo thả = bước tiếp theo, chỉ khi bước đó không cần nhập thêm; kéo không hợp lệ → thẻ bật về + lý do cụ thể (D02, S25).
 * Mỗi cột tải tối đa 50 thẻ theo bộ lọc, có "xem thêm" (D05); đếm mỗi cột bằng MỘT truy vấn gộp.
 */
import { and, asc, eq, ilike, inArray, isNotNull, isNull, lte, or, sql, type SQL } from "drizzle-orm";
import type { Db } from "@/db/create";
import { assignment, customer, request, sample, testParameter, user } from "@/db/schema";
import { addWorkingDays, dueOf, holidaysOf, lateState, type PauseInfo } from "./lab-core";
import { absentUsers } from "./mywork-core";

export { BOARD_COLS, COL_LIMIT, columnOf, moveCheck, type ColKey, type MoveOp, type MoveCheck, type CardLike } from "./board-rules";
import { BOARD_COLS, COL_LIMIT, type ColKey } from "./board-rules";
const ON_BOARD = ["cho_chuan_bi", "dang_chuan_bi", "den_han", "da_nhap", "da_soat_xet", "cho_gui", "da_gui"];
type St = { name: string; hours?: number; days?: number; startedAt?: string | null; doneAt?: string | null };

/* ===================== TẢI BẢNG ===================== */
export type BoardFilter = { mine?: boolean; test?: string; q?: string; urgent?: boolean; soon?: boolean; absent?: boolean };
export type BoardCard = {
  id: string; col: ColKey; status: string; sampleId: string; sampleCode: string; requestId: string; reqNo: string; cust: string; param: string; formCode: string | null;
  techId: string | null; tech: string | null; absent: boolean; due: string | null; late: "xanh" | "cam" | "do" | null; priority: string; attempt: number; reviewNote: string | null;
  pause: PauseInfo | null; outsourced: boolean; stages: St[]; enteredBy: string | null;
};

/** Điều kiện SQL cho từng cột (giống columnOf) */
function colWhere(k: ColKey): SQL {
  const live = isNull(assignment.pause);
  switch (k) {
    case "tam_dung": return and(isNotNull(assignment.pause), inArray(assignment.status, ON_BOARD))!;
    case "thue_ngoai": return and(live, or(inArray(assignment.status, ["cho_gui", "da_gui"]), and(eq(assignment.outsourced, true), inArray(assignment.status, ["cho_chuan_bi", "dang_chuan_bi", "den_han"]))))!;
    case "da_nhap": case "da_soat_xet": return and(live, eq(assignment.status, k))!;
    default: return and(live, eq(assignment.status, k), eq(assignment.outsourced, false))!;
  }
}

/**
 * Tải bảng theo bộ lọc: đếm mọi cột trong MỘT truy vấn; thẻ mỗi cột tối đa `limit` (cột mở rộng: `more`).
 * Thẻ sắp theo phiếu → mẫu → chỉ tiêu để các việc cùng mẫu nằm liền nhau.
 */
export async function loadBoard(db: Db, me: { id: string }, today: string, f: BoardFilter = {}, o: { limit?: number; more?: ColKey | null } = {}) {
  const limit = o.limit ?? COL_LIMIT;
  const holidays = await holidaysOf(db);
  const absent = await absentUsers(db, today, holidays);
  const conds: SQL[] = [eq(request.status, "da_tiep_nhan")];
  if (f.mine) conds.push(or(eq(assignment.technicianId, me.id), isNull(assignment.technicianId))!);
  if (f.test) conds.push(f.test.startsWith("p:") ? eq(assignment.parameterId, f.test.slice(2)) : eq(assignment.formCode, f.test));
  const q = f.q?.trim().slice(0, 60);
  if (q) conds.push(or(ilike(request.no, `%${q}%`), ilike(customer.name, `%${q}%`), ilike(sample.code, `%${q}%`))!);
  if (f.urgent) conds.push(eq(request.priority, "gap"));
  if (f.soon) conds.push(lte(sql`coalesce(${assignment.dueOn}, ${assignment.expectedOn})`, addWorkingDays(today, 1, holidays)));
  if (f.absent) conds.push(absent.size ? inArray(assignment.technicianId, [...absent]) : sql`false`);
  const base = and(...conds)!;
  // Đếm 7 cột trong một truy vấn
  const countExpr = (k: ColKey) => sql<number>`count(*) filter (where ${colWhere(k)})`.mapWith(Number);
  const [counts] = await db
    .select(Object.fromEntries(BOARD_COLS.map((c) => [c.key, countExpr(c.key)])) as Record<ColKey, ReturnType<typeof countExpr>>)
    .from(assignment).innerJoin(sample, eq(sample.id, assignment.sampleId)).innerJoin(request, eq(request.id, sample.requestId)).innerJoin(customer, eq(customer.id, request.customerId))
    .where(and(base, inArray(assignment.status, ON_BOARD)));

  const cols = await Promise.all(BOARD_COLS.map(async (c) => {
    const n = o.more === c.key ? 2000 : limit;
    const rows = await db
      .select({ a: assignment, code: sample.code, reqId: request.id, reqNo: request.no, reqPriority: request.priority, cust: customer.name, param: testParameter.name, tech: user.name })
      .from(assignment).innerJoin(sample, eq(sample.id, assignment.sampleId)).innerJoin(request, eq(request.id, sample.requestId)).innerJoin(customer, eq(customer.id, request.customerId))
      .innerJoin(testParameter, eq(testParameter.id, assignment.parameterId)).leftJoin(user, eq(user.id, assignment.technicianId))
      .where(and(base, colWhere(c.key)))
      .orderBy(asc(request.dueOn), asc(request.no), asc(sample.code), asc(testParameter.name))
      .limit(n);
    const cards: BoardCard[] = rows.map((r) => ({
      id: r.a.id, col: c.key, status: r.a.status, sampleId: r.a.sampleId, sampleCode: r.code ?? "", requestId: r.reqId, reqNo: r.reqNo ?? "", cust: r.cust, param: r.param, formCode: r.a.formCode,
      techId: r.a.technicianId, tech: r.tech, absent: !!r.a.technicianId && absent.has(r.a.technicianId), due: dueOf(r.a), late: lateState(r.a, today),
      priority: r.a.priority === "gap" || r.reqPriority === "gap" ? "gap" : "thuong", attempt: r.a.attempt, reviewNote: r.a.reviewNote, pause: r.a.pause as PauseInfo | null,
      outsourced: r.a.outsourced, stages: r.a.stages as St[], enteredBy: r.a.enteredBy,
    }));
    return { ...c, total: counts?.[c.key] ?? 0, cards };
  }));
  return { cols, absentCount: absent.size };
}
export type Board = Awaited<ReturnType<typeof loadBoard>>;

/** Danh sách phép thử để lọc (theo biểu mẫu, hoặc chỉ tiêu nếu nhập trực tiếp) */
export async function boardTests(db: Db) {
  const rows = await db.selectDistinct({ formCode: assignment.formCode, pid: assignment.parameterId, name: testParameter.name })
    .from(assignment).innerJoin(testParameter, eq(testParameter.id, assignment.parameterId)).where(inArray(assignment.status, ON_BOARD));
  const m = new Map<string, string>();
  for (const r of rows) {
    const k = r.formCode ?? `p:${r.pid}`;
    if (!m.has(k)) m.set(k, r.name);
  }
  return [...m.entries()].map(([key, name]) => ({ key, name })).sort((a, b) => a.name.localeCompare(b.name, "vi"));
}
