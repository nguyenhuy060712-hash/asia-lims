/**
 * VIỆC CỦA TÔI (Tài liệu 09 mục 11.1, 6.10, 13): mở ra là biết làm gì tiếp.
 * Làm ngay (gom theo phép thử) · Chờ tôi · Sắp tới · chỉ số (Giám đốc/Trưởng phòng).
 * Tài liệu 12: không giao việc (ai rảnh thì làm), không đếm giờ chuẩn bị. Không tự báo cho mình bước mình vừa làm (O09).
 */
import { and, eq, inArray, ne } from "drizzle-orm";
import type { Db } from "@/db/create";
import { assignment, calibration, customer, equipment, report, request, sample, session as authSession, testParameter, user } from "@/db/schema";
import type { Permission } from "./permissions";
import { addWorkingDays, dueOf, holidaysOf, lateState, priorityOf, readyOn, workOrder, workingDaysBetween, type PauseInfo } from "./lab-core";
import { calibrationState } from "./catalog-core";
import { debtByCustomer } from "./money-core";
import { activeGrant } from "./workflow-core";
import { dueKind } from "./due";
import { noticeCounts } from "./notify-core";

type Row = { a: typeof assignment.$inferSelect; s: { id: string; code: string | null; nameRaw: string; requestId: string; receivedQty: number | null; requiredQty: number | null }; reqNo: string | null; receivedOn: string; groupNo: number; cust: string; p: { name: string; code: string }; tech: string | null };
type St = { name: string; hours?: number; days?: number; startedAt?: string | null; doneAt?: string | null };
export type WorkItem = Row & { due: string | null; late: "xanh" | "cam" | "do" | null; absent: boolean; priority: "gap" | "thu_lai" | "thuong" };
export type TestGroup = { key: string; name: string; items: WorkItem[]; samples: number; requests: number; retests: number; returned: number; late: number; today: number; urgent: number; firstDue: string | null };
/** Đếm theo quy ước 3 màu hạn (lib/due.ts): đỏ quá hạn · vàng hôm nay · xanh còn hạn */
export type DueCount = { red: number; yellow: number; green: number };
export function dueCount(xs: { due: string | null }[], today: string): DueCount {
  const c = { red: 0, yellow: 0, green: 0 };
  for (const x of xs) { const k = dueKind(x.due, today); if (k === "qua_han") c.red++; else if (k === "hom_nay") c.yellow++; else if (k) c.green++; }
  return c;
}
/** Chờ thử (gồm chờ/đang chuẩn bị cũ) */
const WAITING = ["cho_chuan_bi", "dang_chuan_bi", "den_han"];

const vnDay = (d: Date) => new Date(d.getTime() + 7 * 3600_000).toISOString().slice(0, 10);

/** Người vắng: không đăng nhập từ ≥ 1 ngày làm việc trọn (chưa vào hôm nay và cũng không vào ngày làm việc trước) */
export async function absentUsers(db: Db, today: string, holidays?: string[]) {
  const hol = holidays ?? (await holidaysOf(db));
  const rows = await db.select({ userId: authSession.userId, at: authSession.updatedAt }).from(authSession);
  const last = new Map<string, Date>();
  for (const r of rows) if (!last.has(r.userId) || last.get(r.userId)! < r.at) last.set(r.userId, r.at);
  const users = await db.select({ id: user.id }).from(user).where(eq(user.active, true));
  return new Set(users.filter((u) => { const l = last.get(u.id); return !l || workingDaysBetween(vnDay(l), today, hol) >= 2; }).map((u) => u.id));
}

/** scope: giữ để tương thích – Tài liệu 12 bỏ giao việc, mọi người thử thấy chung một danh sách */
export type MyWorkOpts = { scope?: "toi" | "phong"; key?: string | null; now?: Date };

export async function myWork(db: Db, me: { id: string; perms: Set<Permission> }, today: string, o: MyWorkOpts = {}) {
  const holidays = await holidaysOf(db);
  const has = (p: Permission) => me.perms.has(p);
  const canTest = has("thu_nghiem.nhap");
  const lead = has("thu_nghiem.phan_cong") || has("ket_qua.duyet");
  const absent = await absentUsers(db, today, holidays);

  // Việc mở (①②③ + có kết quả/đã kiểm cho phần Chờ tôi)
  const rows: Row[] = await db
    .select({ a: assignment, s: { id: sample.id, code: sample.code, nameRaw: sample.nameRaw, requestId: sample.requestId, receivedQty: sample.receivedQty, requiredQty: sample.requiredQty }, reqNo: request.no, receivedOn: request.receivedOn, groupNo: request.groupNo, cust: customer.name, p: { name: testParameter.name, code: testParameter.code }, tech: user.name })
    .from(assignment).innerJoin(sample, eq(sample.id, assignment.sampleId)).innerJoin(request, eq(request.id, sample.requestId)).innerJoin(customer, eq(customer.id, request.customerId))
    .innerJoin(testParameter, eq(testParameter.id, assignment.parameterId)).leftJoin(user, eq(user.id, assignment.technicianId))
    .where(and(inArray(assignment.status, [...WAITING, "da_nhap", "da_soat_xet"]), eq(request.status, "da_tiep_nhan")));
  const items: WorkItem[] = rows.map((r) => ({ ...r, due: dueOf(r.a), late: lateState(r.a, today), absent: !!r.a.technicianId && absent.has(r.a.technicianId), priority: priorityOf(r.a) }));
  const keyOf = (x: WorkItem) => x.a.formCode ?? `p:${x.a.parameterId}`;
  // Tài liệu 12: không giao việc – ai rảnh thì làm, mọi người có quyền thử cùng thấy một danh sách Chờ thử.
  // "Làm ngay" chỉ gồm việc đã tới ngày thử theo kế hoạch (ngày nhận + số ngày chuẩn bị như dưỡng hộ 28 ngày); phần mềm không đếm giờ.
  const ready = (x: WorkItem) => readyOn(x.receivedOn, x.a.stages as St[]) <= today;
  const waiting = (x: WorkItem) => WAITING.includes(x.a.status) && !x.a.outsourced && !x.a.pause;
  // Theo vai (Tài liệu 12 mục 4): chỉ người thử (hoặc Trưởng phòng theo dõi) thấy Làm ngay / Sắp tới – Tiếp nhận, Kế toán, Giám đốc không
  const testerView = canTest; // Tài liệu 12: không giao việc – Làm ngay chỉ cho người thử và Trưởng phòng (có quyền nhập); Giám đốc xem Chờ tôi + chỉ số
  const work = testerView ? items.filter((x) => waiting(x) && ready(x) && (!o.key || keyOf(x) === o.key)) : [];
  const ordered = workOrder(work.map((x) => ({ ...x, ...x.a })), today).map((x) => work.find((w) => w.a.id === x.id)!);

  /* ===== 1. LÀM NGAY ===== */
  const due = ordered;
  const tests = new Map<string, TestGroup>();
  for (const x of due) {
    const k = keyOf(x);
    const g = tests.get(k) ?? { key: k, name: x.p.name, items: [], samples: 0, requests: 0, retests: 0, returned: 0, late: 0, today: 0, urgent: 0, firstDue: null };
    g.items.push(x);
    tests.set(k, g);
  }
  for (const g of tests.values()) {
    g.samples = new Set(g.items.map((x) => x.s.id)).size;
    g.requests = new Set(g.items.map((x) => x.s.requestId)).size;
    g.retests = g.items.filter((x) => x.a.attempt > 1).length;
    g.returned = g.items.filter((x) => x.a.reviewNote).length;
    const dc = dueCount(g.items, today);
    g.late = dc.red;
    g.today = dc.yellow;
    g.urgent = g.items.filter((x) => x.a.priority === "gap").length;
    g.firstDue = g.items.map((x) => x.due).filter((d): d is string => !!d).sort()[0] ?? null;
  }
  const testGroups = [...tests.values()].sort((a, b) => b.late - a.late || b.urgent - a.urgent || (a.firstDue ?? "9").localeCompare(b.firstDue ?? "9"));
  const returned = due.filter((x) => x.a.reviewNote);
  const retests = due.filter((x) => x.a.attempt > 1 && !x.a.reviewNote);
  /* ===== 3. CHỜ TÔI ===== */
  const open = items.filter((x) => !x.a.pause);
  // Việc cần tôi kiểm – không gồm việc chính tôi thử (O09, bốn mắt theo việc)
  const toCheck = has("ket_qua.soat_xet") ? open.filter((x) => x.a.status === "da_nhap" && x.a.enteredBy !== me.id) : [];
  // Việc tôi tự thử, có quyền Làm trọn → tự kiểm
  const ownDone = open.filter((x) => x.a.status === "da_nhap" && x.a.enteredBy === me.id);
  const selfCheck: WorkItem[] = [];
  if (ownDone.length && has("ket_qua.soat_xet") && has("ket_qua.duyet")) for (const x of ownDone) if (await activeGrant(db, me.id, x.groupNo, today)) selfCheck.push(x);
  // Mẫu cần tôi duyệt: mọi việc còn mở của mẫu đã kiểm
  let toApprove: { sampleId: string; code: string | null; reqNo: string | null; requestId: string; warn: boolean }[] = [];
  if (has("ket_qua.duyet")) {
    const bySample = new Map<string, WorkItem[]>();
    for (const x of items) bySample.set(x.s.id, [...(bySample.get(x.s.id) ?? []), x]);
    toApprove = [...bySample.values()].filter((l) => l.every((x) => x.a.status === "da_soat_xet") && !l.some((x) => x.a.enteredBy === me.id))
      .map((l) => ({ sampleId: l[0].s.id, code: l[0].s.code, reqNo: l[0].reqNo, requestId: l[0].s.requestId, warn: l.some((x) => ((x.a.result as { flags?: { level: string }[] } | null)?.flags ?? []).some((f) => f.level !== "thong_tin")) }));
  }
  // Việc tạm dừng tôi theo dõi (Trưởng phòng thấy hết) – màu theo hạn hẹn xem lại
  const paused = items.filter((x) => x.a.pause && ((x.a.pause as PauseInfo).watcherId === me.id || has("thu_nghiem.phan_cong"))).map((x) => {
    const p = x.a.pause as PauseInfo;
    const days = workingDaysBetween(vnDay(new Date(p.since)), today, holidays);
    const tone: "do" | "cam" | "xanh" = p.reviewOn ? (p.reviewOn < today ? "do" : p.reviewOn === today ? "cam" : "xanh") : days > 3 ? "do" : "xanh";
    return { ...x, pz: p, days, tone };
  }).sort((a, b) => (a.tone === "do" ? 0 : a.tone === "cam" ? 1 : 2) - (b.tone === "do" ? 0 : b.tone === "cam" ? 1 : 2));
  // Thiết bị sắp/đã hết hạn hiệu chuẩn (người quản lý thiết bị)
  let eqWarn: { id: string; code: string; name: string; state: string; daysLeft: number | null }[] = [];
  if (has("danh_muc.thiet_bi")) {
    const eqs = await db.select().from(equipment).where(eq(equipment.status, "dang_dung"));
    const cals = eqs.length ? await db.select().from(calibration).where(inArray(calibration.equipmentId, eqs.map((e) => e.id))) : [];
    eqWarn = eqs.map((e) => ({ e, st: calibrationState(cals.filter((c) => c.equipmentId === e.id), today) })).filter((x) => x.st.state === "sap_het_han" || x.st.state === "het_han").map((x) => ({ id: x.e.id, code: x.e.code, name: x.e.name, state: x.st.state, daysLeft: x.st.daysLeft }));
  }
  // Hậu kiểm (Tài liệu 12 mục 2.2): phiếu tự phát hành chờ người khác xem lại – nằm ở Chờ tôi, không cần mục menu riêng
  let postReview: { wait: number; late: number } | null = null;
  if (has("chat_luong.hau_kiem")) {
    const rs = await db.select({ due: report.postReviewDue }).from(report).where(and(eq(report.postReview, "cho"), ne(report.approvedBy, me.id)));
    postReview = { wait: rs.length, late: rs.filter((x) => x.due && x.due < today).length };
  }
  // Phiếu cần báo khách lùi hạn: có việc đã tạm dừng (hạn đã lùi) mà chưa phát hành
  let delay: { requestId: string; reqNo: string | null; cust: string; days: number }[] = [];
  if (has("tiep_nhan.tao")) {
    const m = new Map<string, { requestId: string; reqNo: string | null; cust: string; days: number }>();
    for (const x of items.filter((y) => y.a.pausedDays > 0 && !["da_soat_xet"].includes(y.a.status))) {
      const v = m.get(x.s.requestId) ?? { requestId: x.s.requestId, reqNo: x.reqNo, cust: x.cust, days: 0 };
      v.days = Math.max(v.days, x.a.pausedDays);
      m.set(x.s.requestId, v);
    }
    delay = [...m.values()];
  }

  /* ===== VIỆC THEO VAI (Tài liệu 12 mục 4): tiếp nhận · trả · thu tiền · duyệt giá – mỗi vai chỉ thấy phần mình ===== */
  const nc = await noticeCounts(db, me.id, today);
  const desk = {
    drafts: has("tiep_nhan.tao") ? (await db.select({ id: request.id }).from(request).where(eq(request.status, "nhap"))).length : 0,
    price: has("ket_qua.duyet") ? nc.price : 0,
    unsent: has("tiep_nhan.tao") || has("tai_chinh.cong_no") ? nc.unsent : 0,
    unsent7: has("tiep_nhan.tao") || has("tai_chinh.cong_no") ? nc.unsent7 : 0,
    overdue: has("tiep_nhan.tao") ? nc.overdue : 0,
    debt: null as null | { customers: number; amount: number; d30: number },
  };
  const debts = has("tai_chinh.cong_no") || has("ket_qua.duyet") ? await debtByCustomer(db, today) : [];
  if (has("tai_chinh.cong_no")) {
    const owe = debts.filter((c) => c.due > 0);
    desk.debt = { customers: owe.length, amount: owe.reduce((t, c) => t + c.due, 0), d30: owe.reduce((t, c) => t + c.aging.d60 + c.aging.d90 + c.aging.d90p, 0) };
  }

  /* ===== 4. SẮP TỚI: việc tới hạn ngày làm việc kế tiếp ===== */
  const tomorrow = addWorkingDays(today, 1, holidays);
  // Sắp tới: việc tới ngày thử vào ngày làm việc kế tiếp (ví dụ mẫu dưỡng hộ đủ ngày)
  const upcoming = (testerView ? items : []).filter((x) => waiting(x) && !ready(x) && readyOn(x.receivedOn, x.a.stages as St[]) <= tomorrow);

  /* ===== 5. CHỈ SỐ (Giám đốc, Trưởng phòng) ===== */
  let kpi: { latePct: number; late: number; openTasks: number; paused: number; waitApprove: number; debt30: number } | null = null;
  if (lead) {
    const openTasks = items.filter((x) => [...WAITING, "da_nhap"].includes(x.a.status));
    const late = openTasks.filter((x) => x.late === "do").length;
    kpi = {
      latePct: openTasks.length ? Math.round((late / openTasks.length) * 100) : 0, late, openTasks: openTasks.length,
      paused: items.filter((x) => x.a.pause).length,
      waitApprove: new Set(items.filter((x) => x.a.status === "da_soat_xet").map((x) => x.s.id)).size,
      debt30: debts.reduce((t, c) => t + c.aging.d60 + c.aging.d90 + c.aging.d90p, 0),
    };
  }
  // Việc tới hạn tiếp theo (cho trạng thái rỗng)
  const next = items.filter((x) => waiting(x) && !ready(x)).map((x) => readyOn(x.receivedOn, x.a.stages as St[])).sort()[0] ?? null;
  const testKeys = [...new Map(items.filter((x) => WAITING.includes(x.a.status) && !x.a.outsourced).map((x) => [keyOf(x), x.p.name])).entries()];

  return { testerView, desk, toCheckDue: dueCount(toCheck, today), selfCheckDue: dueCount(selfCheck, today), testGroups, returned, retests, toCheck, selfCheck, toApprove, postReview, paused, eqWarn, delay, upcoming, kpi, next, testKeys, absentNames: await namesOf(db, [...new Set(items.filter((x) => x.absent).map((x) => x.a.technicianId!))]) };
}
export type MyWork = Awaited<ReturnType<typeof myWork>>;

async function namesOf(db: Db, ids: string[]) {
  if (!ids.length) return new Map<string, string>();
  return new Map((await db.select({ id: user.id, name: user.name }).from(user).where(inArray(user.id, ids))).map((x) => [x.id, x.name]));
}
