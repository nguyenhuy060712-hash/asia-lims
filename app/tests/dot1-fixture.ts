/** Dữ liệu thử dùng chung cho kiểm thử Đợt 1 (mô hình theo việc) */
import { eq, inArray } from "drizzle-orm";
import type { Db } from "../src/db/create";
import { freshDb } from "./test-db";
import { assignment, configVersion, customer, request, requestLine, role, sample, subcontractor, testParameter, user, userRole, verificationItem } from "../src/db/schema";
import { bootstrapData } from "../src/lib/bootstrap";
import { confirmRequest, saveAssignmentData } from "../src/lib/lab-core";
import { approveConfig, submitConfig } from "../src/lib/config-core";
import type { ReportSnapshot } from "../src/lib/report-core";

/** Người thử: tn tiếp nhận · tnv thử nghiệm viên · tp trưởng phòng · gd giám đốc · solo (TP + GĐ, dùng cho làm trọn) · qlkt */
export const USERS: [string, string[]][] = [["tn", ["tiep_nhan"]], ["tnv", ["thu_nghiem_vien"]], ["tnv2", ["thu_nghiem_vien"]], ["tp", ["truong_phong"]], ["gd", ["giam_doc"]], ["solo", ["truong_phong", "giam_doc"]], ["qlkt", ["ql_ky_thuat"]]];
export const FACES = { a1: [105, 106, 103, 103, 105], b1: [95, 94, 94, 95, 93], a2: [105, 106, 103, 103, 105], b2: [95, 94, 94, 95, 93] };
export const GOOD = { ...FACES, P: [78.96, 83.21, 74.02, 89.88, 74.81] };
export const FAIL = { ...FACES, P: [50, 51, 52, 50, 51] };
export const OUTLIER = { ...FACES, P: [78.96, 83.21, 30, 89.88, 200] };
export const TICKS = ["doi_chieu", "canh_bao", "thong_tin"];
export const later = (min = 11) => new Date(Date.now() + min * 60_000);

export const snaps: ReportSnapshot[] = [];
export const deps = {
  render: async (s: ReportSnapshot) => { snaps.push(s); return Buffer.from("%PDF-1.4 thu"); },
  store: async (_: string[], __: string, b: Buffer) => ({ path: "/tmp/x.pdf", sha256: "h" + b.length + Math.random() }),
  baseUrl: "https://lims.example",
};
export const lastSnap = () => snaps.at(-1)!;
export const gd = { id: "gd", name: "Giám Đốc", title: "GIÁM ĐỐC" };
export const solo = { id: "solo", name: "Người Làm Trọn", title: "GIÁM ĐỐC" };

export async function setupLab(): Promise<{ db: Db; customerId: string; subId: string }> {
  const db = await freshDb();
  await bootstrapData(db);
  const now = new Date();
  await db.insert(user).values(USERS.map(([id]) => ({ id, name: id.toUpperCase(), email: `${id}@x.vn`, emailVerified: true, createdAt: now, updatedAt: now })));
  const roles = await db.select().from(role);
  for (const [id, codes] of USERS) await db.insert(userRole).values(codes.map((c) => ({ userId: id, roleId: roles.find((r) => r.code === c)!.id })));
  for (const code of ["YC-GACH-DAT-SET", "BM-GACH-NEN"]) {
    const c = await db.query.configVersion.findFirst({ where: eq(configVersion.code, code) });
    await submitConfig(db, c!.id, "qlkt");
    await approveConfig(db, c!.id, "gd", null);
  }
  await db.update(verificationItem).set({ level: "g", verifiedOn: "2026-11-26" }).where(inArray(verificationItem.code, ["V02", "V03", "V05"]));
  const [c] = await db.insert(customer).values({ code: "ICB", name: "ICB", address: "Hà Nội" }).returning();
  const [sub] = await db.insert(subcontractor).values({ name: "Thầu phụ LAS-XD 99" }).returning();
  return { db, customerId: c.id, subId: sub.id };
}

/** Tạo phiếu nhóm 7 (gạch) với các chỉ tiêu, nhận mẫu; việc có công đoạn chuẩn bị được đưa thẳng tới ③ để thử */
export async function newSample(db: Db, customerId: string, codes: string[], o: { outsourced?: string[]; qty?: number; printConclusion?: boolean; receivedOn?: string } = {}) {
  const [r] = await db.insert(request).values({ customerId, groupNo: 7, receivedOn: o.receivedOn ?? "2026-11-26", createdBy: "tn", printConclusion: o.printConclusion ?? false }).returning();
  const params = await db.select().from(testParameter);
  await db.insert(requestLine).values(codes.map((code) => ({ requestId: r.id, parameterId: params.find((p) => p.code === code)!.id, outsourced: !!o.outsourced?.includes(code), appliedPrice: 100_000 })));
  const [s] = await db.insert(sample).values({ requestId: r.id, seq: 1, nameRaw: "Gạch đất sét nung M75", attrs: { mac: 7.5 }, receivedQty: o.qty ?? 20 }).returning();
  const out = await confirmRequest(db, r.id, "tn", { allowShort: true });
  const asg = await db.select().from(assignment).where(eq(assignment.sampleId, s.id));
  for (const a of asg) if (a.status === "cho_chuan_bi") await db.update(assignment).set({ status: "den_han" }).where(eq(assignment.id, a.id));
  const id = (code: string) => asg.find((a) => a.parameterId === params.find((p) => p.code === code)!.id)!.id;
  return { rid: r.id, sid: s.id, id, confirm: out };
}

/** Nhập và bấm Xong: nén gạch (số đo) hoặc chỉ tiêu nhập trực tiếp */
export async function enter(db: Db, id: string, userId: string, data: "good" | "fail" | "outlier" | string = "good") {
  const a = await db.query.assignment.findFirst({ where: eq(assignment.id, id) });
  if (a!.formConfigId) return saveAssignmentData(db, id, userId, data === "fail" ? FAIL : data === "outlier" ? OUTLIER : GOOD, { final: true });
  return saveAssignmentData(db, id, userId, {}, { final: true, directResult: { value: data === "good" ? "Đạt" : data, unit: "-" } });
}
export const asgOf = (db: Db, id: string) => db.query.assignment.findFirst({ where: eq(assignment.id, id) });
export const sampleOf = (db: Db, id: string) => db.query.sample.findFirst({ where: eq(sample.id, id) });
