/**
 * GÓI CHỈ TIÊU (Tài liệu 12 mục 3 ⑥ – học "mẫu báo giá" Odoo 20): bộ chỉ tiêu hay dùng của một nhóm vật liệu / tiêu chuẩn.
 * Tiếp nhận chọn một gói → các chỉ tiêu của gói được thêm vào phiếu nháp (chỉ thêm, không bỏ chỉ tiêu đã có), giá theo danh mục.
 */
import { and, asc, eq, inArray } from "drizzle-orm";
import type { Db } from "@/db/create";
import { materialGroup, testPackage, testParameter } from "@/db/schema";
import { LabError } from "./lab-core";

export async function packagesOf(db: Db, groupNo?: number, onlyActive = true) {
  const conds = [...(groupNo != null ? [eq(testPackage.groupNo, groupNo)] : []), ...(onlyActive ? [eq(testPackage.active, true)] : [])];
  return db.select().from(testPackage).where(conds.length ? and(...conds) : undefined).orderBy(asc(testPackage.groupNo), asc(testPackage.name));
}

/** Lưu gói: chỉ nhận mã chỉ tiêu thuộc đúng nhóm vật liệu, tối thiểu 1 chỉ tiêu */
export async function savePackage(db: Db, d: { id?: string | null; groupNo: number; name: string; codes: string[]; active?: boolean }, userId: string) {
  const name = d.name.trim().slice(0, 80);
  if (!name) throw new LabError("Đặt tên gói (ví dụ: Gạch xây TCVN 6477 – đủ 4 chỉ tiêu).");
  const grp = await db.query.materialGroup.findFirst({ where: eq(materialGroup.no, d.groupNo) });
  if (!grp) throw new LabError("Nhóm vật liệu không hợp lệ.");
  const codes = [...new Set(d.codes.map((c) => c.trim()).filter(Boolean))];
  const ok = codes.length ? await db.select({ code: testParameter.code }).from(testParameter).where(and(eq(testParameter.groupId, grp.id), inArray(testParameter.code, codes))) : [];
  if (!ok.length) throw new LabError("Chọn ít nhất một chỉ tiêu của nhóm cho gói.");
  if (ok.length !== codes.length) throw new LabError("Có chỉ tiêu không thuộc nhóm vật liệu này.");
  const values = { groupNo: d.groupNo, name, parameterCodes: codes, active: d.active ?? true };
  if (d.id) {
    const [row] = await db.update(testPackage).set(values).where(eq(testPackage.id, d.id)).returning();
    if (!row) throw new LabError("Không tìm thấy gói.");
    return row;
  }
  const [row] = await db.insert(testPackage).values({ ...values, createdBy: userId }).returning();
  return row;
}

/** Mã chỉ tiêu của gói → id chỉ tiêu (đúng nhóm của phiếu) */
export async function packageParameterIds(db: Db, packageId: string, groupNo: number) {
  const p = await db.query.testPackage.findFirst({ where: eq(testPackage.id, packageId) });
  if (!p || !p.active) throw new LabError("Không tìm thấy gói chỉ tiêu.");
  if (p.groupNo !== groupNo) throw new LabError("Gói này thuộc nhóm vật liệu khác với phiếu.");
  const codes = p.parameterCodes as string[];
  const rows = codes.length ? await db.select({ id: testParameter.id }).from(testParameter).where(and(inArray(testParameter.code, codes), eq(testParameter.active, true))) : [];
  return { pkg: p, ids: rows.map((r) => r.id) };
}
