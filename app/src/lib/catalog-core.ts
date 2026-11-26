import { eq, inArray } from "drizzle-orm";
import type { Db } from "@/db/create";
import { appMeta, marketPrice, materialGroup, role, rolePermission, room, standardDoc, testParameter, testPrice } from "@/db/schema";
import { ALL_PERMISSIONS, DEFAULT_ROLES } from "./permissions";

/* ===== Ngày theo giờ Việt Nam (YYYY-MM-DD) ===== */
export function todayVN(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(now);
}
export function addDays(isoDate: string, days: number): string {
  const d = new Date(isoDate + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export function addMonths(isoDate: string, months: number): string {
  const d = new Date(isoDate + "T00:00:00Z");
  d.setUTCMonth(d.getUTCMonth() + months);
  return d.toISOString().slice(0, 10);
}
export function fmtDate(isoDate: string | null | undefined): string {
  if (!isoDate) return "—";
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
}
export function fmtMoney(v: number | null | undefined): string {
  return v == null ? "—" : v.toLocaleString("vi-VN");
}

/* ===== Đơn giá ===== */
export type PriceRow = { price: number; effectiveFrom: string };
/** Giá áp dụng tại ngày `on`: bản có ngày hiệu lực gần nhất nhưng không sau `on` */
export function priceOn(prices: PriceRow[], on: string): PriceRow | null {
  let best: PriceRow | null = null;
  for (const p of prices) if (p.effectiveFrom <= on && (!best || p.effectiveFrom > best.effectiveFrom)) best = p;
  return best;
}
/** Giá sắp có hiệu lực (sau `on`) – để hiện "giá mới từ ngày …" */
export function nextPrice(prices: PriceRow[], on: string): PriceRow | null {
  let best: PriceRow | null = null;
  for (const p of prices) if (p.effectiveFrom > on && (!best || p.effectiveFrom < best.effectiveFrom)) best = p;
  return best;
}

/* ===== Hiệu chuẩn thiết bị ===== */
export type CalibState = "con_han" | "sap_het_han" | "het_han" | "chua_co" | "khong_dat";
export type CalibRow = { kind: string; performedOn: string; dueOn: string | null; result: string };
/**
 * Trạng thái hiệu chuẩn/kiểm định tại ngày `today`:
 * lấy lần hiệu chuẩn/kiểm định gần nhất (bỏ qua kiểm tra giữa kỳ khi xét hạn).
 * - Lần gần nhất "không đạt" → khong_dat (phải chặn dùng)
 * - Quá hạn → het_han; còn ≤ warnDays ngày → sap_het_han
 */
export function calibrationState(rows: CalibRow[], today: string, warnDays = 30): { state: CalibState; dueOn: string | null; daysLeft: number | null } {
  const main = rows.filter((r) => r.kind !== "kiem_tra_giua_ky").sort((a, b) => (a.performedOn < b.performedOn ? 1 : -1));
  const last = main[0];
  if (!last) return { state: "chua_co", dueOn: null, daysLeft: null };
  if (last.result === "khong_dat") return { state: "khong_dat", dueOn: last.dueOn, daysLeft: null };
  if (!last.dueOn) return { state: "con_han", dueOn: null, daysLeft: null };
  const daysLeft = Math.round((Date.parse(last.dueOn) - Date.parse(today)) / 86400000);
  if (daysLeft < 0) return { state: "het_han", dueOn: last.dueOn, daysLeft };
  if (daysLeft <= warnDays) return { state: "sap_het_han", dueOn: last.dueOn, daysLeft };
  return { state: "con_han", dueOn: last.dueOn, daysLeft };
}
export const CALIB_LABEL: Record<CalibState, string> = {
  con_han: "Còn hạn",
  sap_het_han: "Sắp hết hạn",
  het_han: "Quá hạn",
  chua_co: "Chưa có hồ sơ",
  khong_dat: "Không đạt",
};
/** Thiết bị được phép chọn khi thử nghiệm */
export function usable(state: CalibState) {
  return state === "con_han" || state === "sap_het_han";
}

/* ===== Nạp danh mục chỉ tiêu từ tệp chuyển đổi Excel ===== */
export type CatalogJson = {
  groups: { no: number; name: string }[];
  items: { code: string; groupNo: number; seq: number; normCode: string | null; name: string; unit: string; price: number | null; note: string | null; standards: string | null; market: Record<string, number> }[];
};
/** Chữ viết tắt giữ nguyên in hoa khi đổi tên nhóm sang dạng thường */
const ACRONYMS = ["CPĐD", "TCVN", "QCVN"];
export function groupDisplayName(s: string) {
  if (s !== s.toUpperCase()) return s;
  let out = s.charAt(0) + s.slice(1).toLocaleLowerCase("vi");
  for (const a of ACRONYMS) out = out.replace(new RegExp(a.toLocaleLowerCase("vi"), "g"), a);
  return out;
}
const titleCase = groupDisplayName;

/** Chỉ thêm cái chưa có (theo mã) – không ghi đè chỉnh sửa trên phần mềm */
export async function importCatalog(db: Db, data: CatalogJson, effectiveFrom: string) {
  let groups = 0, params = 0;
  const gid = new Map<number, string>();
  for (const g of data.groups) {
    const ex = await db.query.materialGroup.findFirst({ where: eq(materialGroup.no, g.no) });
    if (ex) {
      gid.set(g.no, ex.id);
      // Sửa tên nhóm nạp bởi phiên bản cũ (mất chữ viết tắt) – chỉ khi chưa bị người dùng đổi tên
      const old = g.name.charAt(0) + g.name.slice(1).toLocaleLowerCase("vi");
      if (ex.name === old && old !== titleCase(g.name)) await db.update(materialGroup).set({ name: titleCase(g.name) }).where(eq(materialGroup.id, ex.id));
      continue;
    }
    const [row] = await db.insert(materialGroup).values({ no: g.no, name: titleCase(g.name) }).returning({ id: materialGroup.id });
    gid.set(g.no, row.id);
    groups++;
  }
  for (const it of data.items) {
    if (await db.query.testParameter.findFirst({ where: eq(testParameter.code, it.code) })) continue;
    const [p] = await db
      .insert(testParameter)
      .values({ code: it.code, groupId: gid.get(it.groupNo)!, seq: it.seq, normCode: it.normCode, name: it.name, unit: it.unit, standards: it.standards, note: it.note })
      .returning({ id: testParameter.id });
    if (it.price != null) await db.insert(testPrice).values({ parameterId: p.id, price: it.price, effectiveFrom, reason: "Nạp từ bảng đơn giá chốt (Excel)" });
    const m = Object.entries(it.market);
    if (m.length) await db.insert(marketPrice).values(m.map(([competitor, price]) => ({ parameterId: p.id, competitor, price, source: "Bảng đơn giá ASIA (Excel)" })));
    params++;
  }
  return { groups, params };
}

/* ===== Văn bản theo dõi ban đầu (Tài liệu 03 mục 21, tra VSQI 26/11/2026) ===== */
export const INITIAL_STANDARDS: { code: string; title: string; kind: string; status: string; note?: string }[] = [
  { code: "TCVN 6355-1:2009", title: "Gạch xây – Phương pháp thử – Phần 1: Xác định kích thước và khuyết tật ngoại quan", kind: "tcvn", status: "hieu_luc" },
  { code: "TCVN 6355-2:2009", title: "Gạch xây – Phương pháp thử – Phần 2: Xác định cường độ nén", kind: "tcvn", status: "hieu_luc" },
  { code: "TCVN 6355-3:2009", title: "Gạch xây – Phương pháp thử – Phần 3: Xác định cường độ uốn", kind: "tcvn", status: "hieu_luc" },
  { code: "TCVN 6355-4:2009", title: "Gạch xây – Phương pháp thử – Phần 4: Xác định độ hút nước", kind: "tcvn", status: "hieu_luc" },
  { code: "TCVN 91045", title: "Phương pháp thử viên xây (theo EN 772) – đang ban hành dần (phần 7, 16, 20 năm 2026)", kind: "tcvn", status: "theo_doi", note: "Khi có phần nén/hút nước có thể thay TCVN 6355" },
  { code: "TCVN 1450:2009", title: "Gạch rỗng đất sét nung", kind: "tcvn", status: "hieu_luc" },
  { code: "TCVN 1451:1998", title: "Gạch đặc đất sét nung", kind: "tcvn", status: "hieu_luc" },
  { code: "TCVN 6477:2016", title: "Gạch bê tông", kind: "tcvn", status: "hieu_luc" },
  { code: "TCVN 7570:2006", title: "Cốt liệu cho bê tông và vữa – Yêu cầu kỹ thuật", kind: "tcvn", status: "hieu_luc" },
  { code: "TCVN 7572:2006", title: "Cốt liệu cho bê tông và vữa – Phương pháp thử (phần 1–20; thêm phần 21, 22:2018)", kind: "tcvn", status: "hieu_luc" },
  { code: "TCVN 9205:2012", title: "Cát nghiền cho bê tông và vữa", kind: "tcvn", status: "hieu_luc" },
  { code: "TCVN 7899:2008", title: "Gạch gốm ốp lát – Vữa, keo chít mạch và dán gạch (phần 1–4)", kind: "tcvn", status: "hieu_luc" },
  { code: "TCVN 8699:2011", title: "Ống nhựa dùng cho tuyến cáp ngầm", kind: "tcvn", status: "hieu_luc" },
  { code: "QCVN 16:2023/BXD", title: "Quy chuẩn kỹ thuật quốc gia về sản phẩm, hàng hóa vật liệu xây dựng (sửa đổi bởi TT 41/2026; VBHN 138/2026)", kind: "qcvn", status: "hieu_luc", note: "Dự thảo QCVN 16:2026/BXD dự kiến hiệu lực 01/01/2027" },
  { code: "NĐ 62/2016/NĐ-CP", title: "Điều kiện hoạt động thí nghiệm chuyên ngành xây dựng (hợp nhất 54/VBHN-BXD 2026)", kind: "nghi_dinh", status: "hieu_luc", note: "NĐ 14/2026 bỏ mã LAS-XD, chuyển sang tự công bố năng lực" },
  { code: "ISO/IEC 17025:2017", title: "Yêu cầu chung về năng lực của phòng thử nghiệm và hiệu chuẩn", kind: "iso", status: "hieu_luc" },
];

export async function seedStandards(db: Db, checkedOn: string) {
  let n = 0;
  for (const s of INITIAL_STANDARDS) {
    if (await db.query.standardDoc.findFirst({ where: eq(standardDoc.code, s.code) })) continue;
    await db.insert(standardDoc).values({ ...s, lastCheckedOn: checkedOn });
    n++;
  }
  return n;
}

export async function seedRooms(db: Db) {
  if (await db.query.room.findFirst()) return 0;
  await db.insert(room).values({ code: "PTN1", name: "Phòng thí nghiệm 1", tempMin: 25, tempMax: 29, humMin: 60, humMax: 75 });
  return 1;
}

/**
 * Khi phần mềm thêm QUYỀN MỚI: tự gán cho vai trò định nghĩa sẵn theo mặc định – chỉ MỘT lần
 * (quyền đã biết trước đó mà quản trị viên gỡ bỏ thì không gán lại).
 */
export async function syncNewPermissions(db: Db) {
  const meta = await db.query.appMeta.findFirst({ where: eq(appMeta.key, "known_permissions") });
  // Lần đầu chạy: coi như đã biết các quyền có từ bước B1
  const known = new Set<string>(meta ? JSON.parse(meta.value) : B1_PERMISSIONS);
  const fresh = ALL_PERMISSIONS.filter((p) => !known.has(p));
  if (fresh.length) {
    const codes = DEFAULT_ROLES.map((r) => r.code);
    const roles = await db.select().from(role).where(inArray(role.code, codes));
    for (const r of roles) {
      const def = DEFAULT_ROLES.find((d) => d.code === r.code)!;
      const add = fresh.filter((p) => def.permissions.includes(p));
      if (add.length) await db.insert(rolePermission).values(add.map((permission) => ({ roleId: r.id, permission }))).onConflictDoNothing();
    }
  }
  const value = JSON.stringify(ALL_PERMISSIONS);
  if (meta) await db.update(appMeta).set({ value }).where(eq(appMeta.key, "known_permissions"));
  else await db.insert(appMeta).values({ key: "known_permissions", value });
  return fresh;
}

/** Danh mục quyền tại bước B1 (mốc để nhận biết quyền thêm sau này) */
const B1_PERMISSIONS = ALL_PERMISSIONS.filter((p) => p !== "tai_chinh.gia_thi_truong");
