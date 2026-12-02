/**
 * BỘ DỮ LIỆU TRÌNH DIỄN – thêm vào CSDL máy thử các tình huống để khách hàng vào xem (không xóa, không sửa dữ liệu đã có).
 * Mọi bước đi qua đúng hàm nghiệp vụ thật (nhận mẫu, nhập, kiểm, duyệt, trả, thu) nên quy tắc bốn mắt và chặn 🔴 vẫn áp dụng.
 * KHÔNG đụng sổ xác minh: biểu mẫu còn căn cứ 🔴 thì mẫu dừng ở Chờ duyệt (bị chặn) – đúng như thực tế.
 * Số đo lấy từ ca kiểm tra của từng biểu mẫu (số liệu Excel cũ của ASIA); chỉ tiêu nhập trực tiếp dùng số ví dụ.
 */
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import type { Db } from "../src/db/create";
import { appMeta, assignment, calibration, configVersion, customer, equipment, nonconformity, payment, report, request, requestLine, sample, subcontractor, testParameter } from "../src/db/schema";
import type { FormSpec } from "../src/engine/types";
import { receiveFromSubcontractor, sendToSubcontractor } from "../src/lib/b13-core";
import { addDays, priceOn, todayVN } from "../src/lib/catalog-core";
import { openBatch, saveInBatch } from "../src/lib/batch-core";
import { cancelSample } from "../src/lib/change-core";
import { approveConfig, submitConfig } from "../src/lib/config-core";
import { createIntake } from "../src/lib/intake-core";
import { confirmRequest, markNotTestable, refreshSampleStatus, setAssignmentDue, type RunInputs } from "../src/lib/lab-core";
import { requestMoney } from "../src/lib/money-core";
import { writeAudit } from "../src/lib/rbac-core";
import { checkAssignments, issueReport, markReportsSent, reopenForReplacement, returnForRework, type Renderer, type Storer } from "../src/lib/report-core";
import { pauseAssignments } from "../src/lib/workflow-core";

export const DEMO_KEY = "du_lieu_trinh_dien";
type Who = { id: string; name: string };
export type DemoPeople = Record<"tn" | "tnv" | "tp" | "gd" | "qlkt" | "kt", Who>;
export type DemoDeps = { render: Renderer; store: Storer; baseUrl: string };

export async function seedDemoCases(db: Db, w: DemoPeople, deps: DemoDeps, log: (s: string) => void = () => {}) {
  if (await db.query.appMeta.findFirst({ where: eq(appMeta.key, DEMO_KEY) })) return { skipped: true as const };
  const today = todayVN();
  const d = (n: number) => addDays(today, n);
  const approver = { id: w.gd.id, name: w.gd.name, title: "GIÁM ĐỐC" };
  const params = await db.query.testParameter.findMany({ with: { prices: true } });
  const P = (code: string) => { const p = params.find((x) => x.code === code); if (!p) throw new Error(`Thiếu chỉ tiêu ${code}`); return p; };
  const P_OF = (id: string) => params.find((x) => x.id === id)!.code;
  const au = (p: Who, action: string, entity: string, entityId: string, reason?: string, after?: unknown) => writeAudit(db, { actorId: p.id, actorName: p.name, action, entity, entityId, reason, after });

  // Biểu mẫu duy nhất không còn căn cứ 🔴: hút nước gạch → QLKT trình, Giám đốc (tài khoản demo) duyệt để có phiếu đầy đủ số đo
  const hut = (await db.select().from(configVersion).where(and(eq(configVersion.kind, "bieu_mau"), eq(configVersion.code, "BM-GACH-HUT-NUOC"))).orderBy(desc(configVersion.version)));
  if (!hut.some((x) => x.status === "phat_hanh")) {
    const c = hut.find((x) => x.status === "nhap")!;
    await submitConfig(db, c.id, w.qlkt.id);
    await au(w.qlkt, "trinh_cau_hinh", "cau_hinh", c.id);
    await approveConfig(db, c.id, w.gd.id, "Dữ liệu trình diễn – duyệt bằng tài khoản demo, KHÔNG thay cho xác minh của QLKT");
    await au(w.gd, "duyet_cau_hinh", "cau_hinh", c.id);
  }

  // Thiết bị ví dụ (một cân quá hạn hiệu chuẩn, một tủ sấy sắp tới hạn, một bộ sàng tạm ngừng)
  const eqId: Record<string, string> = {};
  for (const [code, name, dueIn, status] of [["VD-TS01", "Tủ sấy 300 °C (ví dụ)", 20, "dang_dung"], ["VD-CAN01", "Cân kỹ thuật 30 kg (ví dụ)", -5, "dang_dung"], ["VD-MN01", "Máy nén 1500 kN (ví dụ)", 150, "dang_dung"], ["VD-MK01", "Máy kéo thép 1000 kN (ví dụ)", 200, "dang_dung"], ["VD-SANG", "Bộ sàng tiêu chuẩn (ví dụ)", 90, "tam_ngung"]] as const) {
    const e = (await db.insert(equipment).values({ code, name, status }).onConflictDoNothing().returning())[0];
    if (e) await db.insert(calibration).values({ equipmentId: e.id, kind: "hieu_chuan", performedOn: d(dueIn - 365), dueOn: d(dueIn), provider: "Đơn vị hiệu chuẩn ví dụ", certificateNo: `VD-${code}`, createdBy: w.qlkt.id });
    if (e) eqId[code] = e.id;
  }

  // Khách hàng ví dụ
  const cust = async (code: string, name: string, conclusion = false) =>
    (await db.insert(customer).values({ code, name: `${name} (ví dụ)`, address: "Địa chỉ ví dụ, Hà Nội", printConclusion: conclusion }).onConflictDoUpdate({ target: customer.code, set: { code } }).returning())[0].id;
  const A = await cust("VDXD", "Công ty TNHH Xây dựng Bình Minh", true);
  const B = await cust("VDBT", "Công ty CP Bê tông Sông Xanh");
  const C = await cust("VDGM", "Nhà máy Gạch Đồng Tâm Việt", true);
  const E = await cust("VDBQ", "Ban quản lý dự án Cầu Mới");

  type S = { name: string; attrs?: Record<string, string | number>; qty?: number };
  /** Điền một phiếu nháp: chỉ tiêu + mẫu; nhận mẫu nếu yêu cầu */
  async function fill(rid: string, codes: string[], samples: S[], o: { outsourced?: string[]; confirm?: boolean; price?: number } = {}) {
    await db.insert(requestLine).values(codes.map((code) => {
      const p = P(code), price = priceOn(p.prices, today)?.price ?? o.price ?? 300_000; // chỉ tiêu bổ sung chưa có giá danh mục → giá ví dụ
      return { requestId: rid, parameterId: p.id, catalogPrice: priceOn(p.prices, today)?.price ?? null, appliedPrice: price, outsourced: !!o.outsourced?.includes(code) };
    }));
    await db.insert(sample).values(samples.map((s, i) => ({ requestId: rid, seq: i + 1, nameRaw: s.name, attrs: s.attrs ?? {}, receivedQty: s.qty ?? 20, condition: "Nguyên vẹn" })));
    await au(w.tn, "tao_phieu_yc", "phieu_yc", rid);
    if (o.confirm !== false) { await confirmRequest(db, rid, w.tn.id, { allowShort: true }); await au(w.tn, "xac_nhan_tiep_nhan", "phieu_yc", rid); }
    return rid;
  }
  async function one(customerId: string, groupNo: number, codes: string[], samples: S[], o: { ago?: number; urgent?: boolean; project?: string } & Parameters<typeof fill>[3] = {}) {
    const r = await createIntake(db, { customerId, groupNos: [groupNo], receivedOn: d(-(o.ago ?? 0)), urgent: o.urgent, project: o.project }, w.tn.id);
    return fill(r.requestIds[0], codes, samples, o);
  }
  const tasks = async (rid: string) => (await db.select({ a: assignment, code: testParameter.code, seq: sample.seq }).from(assignment).innerJoin(sample, eq(sample.id, assignment.sampleId)).innerJoin(testParameter, eq(testParameter.id, assignment.parameterId)).where(eq(sample.requestId, rid)).orderBy(sample.seq, testParameter.code));
  const sids = async (rid: string) => (await db.select({ id: sample.id }).from(sample).where(eq(sample.requestId, rid)).orderBy(sample.seq)).map((x) => x.id);
  /** Nhập theo ca kiểm tra thứ `n` của biểu mẫu (số liệu Excel ASIA) hoặc giá trị đọc trực tiếp */
  async function enter(a: typeof assignment.$inferSelect, v: number | [string, string]) {
    // Nhập qua mẻ thử như trên màn hình: thiết bị, nhiệt độ – độ ẩm, ngày thử
    const b = await openBatch(db, { ids: [a.id], userId: w.tnv.id, userName: w.tnv.name, equipmentIds: [eqId[P_OF(a.parameterId).startsWith("CT-11") ? "VD-MK01" : "VD-MN01"]], temperature: 25, humidity: 60, envReason: "Phòng thử chung, sai khác không đáng kể (ví dụ)" });
    const save = (inputs: RunInputs, direct: { value: string; unit?: string } | null) => saveInBatch(db, { assignmentId: a.id, sessionId: b.id, userId: w.tnv.id, inputs, direct, final: true });
    if (a.formConfigId) {
      const f = (await db.query.configVersion.findFirst({ where: eq(configVersion.id, a.formConfigId) }))!.content as FormSpec;
      const cases = f.cases ?? [];
      const c = cases[typeof v === "number" ? Math.min(v, cases.length - 1) : 0];
      await save(c.inputs as RunInputs, null);
    } else await save({}, { value: Array.isArray(v) ? v[0] : "Phù hợp", unit: Array.isArray(v) ? v[1] : "-" });
    await au(w.tnv, "xong_mau", "chi_dinh_thu", a.id);
  }
  const check = async (ids: string[]) => { await checkAssignments(db, ids, w.tp.id, { ack: true }); for (const id of ids) await au(w.tp, "kiem_viec", "chi_dinh_thu", id); };
  const issue = async (sid: string, opts: Parameters<typeof issueReport>[4] = {}) => { await issueReport(db, sid, approver, deps, opts); await au(w.gd, opts.partialReason ? "phat_hanh_tung_phan" : "duyet_phat_hanh", "mau", sid, opts.partialReason ?? undefined); };
  const send = async (rid: string, via: string, recipient: string) => {
    const ids = (await db.select({ id: report.id }).from(report).innerJoin(sample, eq(sample.id, report.sampleId)).where(and(eq(sample.requestId, rid), eq(report.status, "hieu_luc"), sql`${report.sentAt} is null`))).map((x) => x.id);
    await markReportsSent(db, ids, { via, userId: w.tn.id, recipient });
    for (const s of await sids(rid)) await au(w.tn, "tra_ket_qua", "mau", s);
  };
  const pay = async (rid: string, part = 1) => {
    const m = (await requestMoney(db, [rid])).get(rid)!, amount = Math.round(m.due * part);
    await db.insert(payment).values({ requestId: rid, amount, paidOn: today, method: "chuyen_khoan", note: "Dữ liệu trình diễn", createdBy: w.kt.id });
    await au(w.kt, "thu_tien", "phieu_yc", rid, undefined, { amount });
  };
  const note: Record<string, string> = {};
  const mark = async (title: string, rid: string) => { const r = await db.query.request.findFirst({ where: eq(request.id, rid) }); note[title] = r?.no ?? "phiếu nháp"; log(`✓ ${title}: ${note[title]}`); };
  const NEN = "CT-04-25", STEEL_K = "CT-11-02", STEEL_U = "CT-11-07";
  const beTong = (n: number): S => ({ name: `Bê tông B25 – tổ mẫu ${n} (28 ngày)`, qty: 3 });

  /* ===== TẦNG PHIẾU ===== */
  let r = await one(E, 4, [NEN, "CT-04-04"], [beTong(1), beTong(2)], { confirm: false, project: "Cầu Mới – trụ T3" });
  await mark("Phiếu nháp – in được báo giá", r);

  r = await one(C, 7, ["CT-07-04", "CT-07-05"], [{ name: "Gạch đặc đất sét nung M100" }], { confirm: false });
  const line = (await db.query.requestLine.findFirst({ where: and(eq(requestLine.requestId, r), eq(requestLine.parameterId, P("CT-07-04").id)) }))!;
  await db.update(requestLine).set({ appliedPrice: Math.round((line.catalogPrice ?? 250_000) * 0.6), priceReason: "Khách thân thiết xin giảm 40 %", pricePending: true }).where(eq(requestLine.id, line.id));
  await au(w.tn, "sua_gia_phieu", "phieu_yc", r, "Khách thân thiết xin giảm 40 %");
  await mark("Giá chờ Giám đốc duyệt (chặn Nhận mẫu)", r);

  r = await one(E, 11, [STEEL_K], [{ name: "Thép D16 CB400-V", qty: 3 }], { ago: 2 });
  await db.update(request).set({ status: "huy", cancelReason: "Khách rút yêu cầu trước khi thử" }).where(eq(request.id, r));
  for (const s of await sids(r)) { await db.update(sample).set({ status: "huy" }).where(eq(sample.id, s)); await db.update(assignment).set({ status: "huy" }).where(eq(assignment.sampleId, s)); await refreshSampleStatus(db, s); }
  await au(w.tn, "huy_phieu_yc", "phieu_yc", r, "Khách rút yêu cầu trước khi thử");
  await mark("Phiếu hủy có lý do", r);

  /* ===== MỘT LẦN NHẬN NHIỀU NHÓM: cát · đá · gạch bê tông (có kết quả, chờ kiểm) ===== */
  const dot = await createIntake(db, { customerId: B, groupNos: [2, 3, 9], receivedOn: d(-4), project: "Trạm trộn số 2", customerRef: "VD-2026/118" }, w.tn.id);
  await fill(dot.requestIds[0], ["CT-02-01", "CT-02-04", "CT-02-05", "CT-02-14", "CT-02-15"], [{ name: "Cát nghiền mô đun nhỏ", attrs: { loai_cat: "nghien_min", muc_dich_cat: "bt_den_B30", muc_dich: "thong_thuong" } }]);
  await fill(dot.requestIds[1], ["CT-03-01", "CT-03-02", "CT-03-06", "CT-03-11", "CT-03-12", "CT-03-19", "CT-03-20"], [{ name: "Đá dăm 5-10", qty: 60, attrs: { co_hat: "5-10", cap_bt: "tren_B30", muc_dich: "ung_suat_truoc", loai: "da_dam", loai_da_goc: "tram_tich" } }]);
  await fill(dot.requestIds[2], ["CT-09-01", "CT-09-02", "CT-09-03", "CT-09-04", "CT-09-05"], [{ name: "Gạch bê tông rỗng M5", attrs: { mac: 5, cao_dn: 95, rong_dn: 135, xay_trat: "co_trat" } }]);
  for (const id of dot.requestIds) for (const t of await tasks(id)) if (t.code !== "CT-03-20") await enter(t.a, 0);
  await mark("Cát – có kết quả, chờ kiểm", dot.requestIds[0]);
  await mark("Đá dăm – còn 1 chỉ tiêu chờ thử", dot.requestIds[1]);
  await mark("Gạch bê tông – có kết quả, chờ kiểm", dot.requestIds[2]);

  /* ===== KEO, ỐNG: đã kiểm xong nhưng bị chặn phát hành (căn cứ 🔴) ===== */
  r = await one(A, 18, ["CT-18-01", "CT-18-02", "CT-18-03", "CT-18-04", "CT-18-05"], [{ name: "Keo dán gạch C2", attrs: { loai_keo: "C2", dac_tinh: "thuong" }, qty: 25 }], { ago: 10 });
  for (const t of await tasks(r)) await enter(t.a, 0);
  await check((await tasks(r)).map((t) => t.a.id));
  await mark("Keo dán gạch – đã kiểm, bị chặn phát hành vì căn cứ chưa xác minh", r);

  r = await one(B, 19, Array.from({ length: 12 }, (_, i) => `CT-19-${String(i + 1).padStart(2, "0")}`), [{ name: "Ống nhựa xoắn HDPE D195/150", attrs: { dn: 195 }, qty: 10 }], { ago: 9 });
  for (const t of await tasks(r)) await enter(t.a, t.a.formConfigId ? 0 : ["Màu đen đồng đều, bề mặt nhẵn", "-"]);
  await check((await tasks(r)).map((t) => t.a.id));
  await mark("Ống nhựa HDPE – đã kiểm, bị chặn phát hành vì căn cứ chưa xác minh", r);

  r = await one(A, 18, ["CT-18-01"], [{ name: "Keo dán gạch C2 – lô 2", attrs: { loai_keo: "C2", dac_tinh: "thuong" }, qty: 25 }], { ago: 5 });
  for (const t of await tasks(r)) await enter(t.a, 2); // ca Excel lệch quá ±20 % → máy yêu cầu thử lại
  await mark("Thử lại do số đo lệch quá giới hạn (máy tự tạo lần 2)", r);

  /* ===== TẦNG CHỈ TIÊU: hạn, gấp, tạm dừng, trả lại, không thử được, thuê ngoài, hủy ===== */
  r = await one(E, 4, [NEN], [beTong(1), beTong(2)], { ago: 25 });
  await mark("Quá hạn – bê tông chờ thử", r);

  r = await one(B, 4, [NEN], [beTong(3)], { ago: 3 });
  for (const t of await tasks(r)) { await setAssignmentDue(db, t.a.id, today, "Hẹn khách trả trong ngày"); await au(w.tn, "doi_han_viec", "chi_dinh_thu", t.a.id, "Hẹn khách trả trong ngày"); }
  await mark("Hạn hôm nay", r);

  r = await one(A, 11, [STEEL_K, STEEL_U], [{ name: "Thép D12 CB300-V", qty: 3 }], { urgent: true });
  await mark("Phiếu gấp – mới nhận", r);

  r = await one(A, 4, [NEN, "CT-04-19"], [beTong(4)], { ago: 4 });
  const pid = (await tasks(r)).find((t) => t.code === "CT-04-19")!.a.id;
  await pauseAssignments(db, [pid], { code: "vat_tu", note: "Chờ gioăng thử thấm", watcherId: w.tp.id, reviewOn: d(3) }, w.tp.id);
  await au(w.tp, "tam_dung", "chi_dinh_thu", pid, "Chờ gioăng thử thấm");
  await mark("Tạm dừng vì thiếu vật tư", r);

  r = await one(B, 11, [STEEL_K], [{ name: "Thép D18 CB400-V", qty: 3 }], { ago: 3 });
  const back = (await tasks(r))[0].a;
  await enter(back, ["Rm 612; Re 445; A5 18", "MPa; %"]);
  await returnForRework(db, [back.id], "Thiếu đơn vị và đơn trọng – ghi lại theo phiếu máy kéo", w.tp.id);
  await au(w.tp, "tra_lai_tnv", "chi_dinh_thu", back.id, "Thiếu đơn vị và đơn trọng – ghi lại theo phiếu máy kéo");
  await mark("Bị người kiểm trả lại", r);

  r = await one(E, 4, [NEN], [beTong(5)], { ago: 6 });
  const bad = (await tasks(r))[0].a;
  await markNotTestable(db, bad.id, "Viên mẫu vỡ góc khi tháo khuôn", w.tnv.id);
  await au(w.tnv, "khong_thu_duoc", "chi_dinh_thu", bad.id, "Viên mẫu vỡ góc khi tháo khuôn");
  await mark("Không thử được – tạo lần thử mới", r);

  const sub = (await db.insert(subcontractor).values({ name: "Phòng thí nghiệm thầu phụ 01 (ví dụ)", capability: "Hóa cốt liệu, thép" }).returning())[0];
  const out = ["CT-03-08", "CT-03-09", "CT-03-14"];
  r = await one(E, 3, out, [{ name: "Đá gốc granit", qty: 40 }], { ago: 5, outsourced: out });
  const ot = await tasks(r);
  await sendToSubcontractor(db, [ot[1].a.id, ot[2].a.id], sub.id, d(-3), w.tn.id);
  await au(w.tn, "gui_thau_phu", "chi_dinh_thu", ot[1].a.id);
  await receiveFromSubcontractor(db, ot[2].a.id, { result: "4,2", unit: "%", reportNo: "TP-VD-015", receivedOn: today }, w.tn.id);
  await au(w.tn, "nhan_thau_phu", "chi_dinh_thu", ot[2].a.id);
  await mark("Thuê ngoài – chờ gửi · đã gửi · đã nhận kết quả", r);

  r = await one(C, 7, ["CT-07-05"], [{ name: "Gạch đặc M75 – lô 1" }, { name: "Gạch đặc M75 – lô 2" }], { ago: 2 });
  await cancelSample(db, (await sids(r))[1], "Khách gửi nhầm lô");
  await au(w.tn, "huy_mau", "mau", (await sids(r))[1], "Khách gửi nhầm lô");
  await mark("Hủy một mẫu trong phiếu", r);

  /* ===== TẦNG MẪU: chờ duyệt, phát hành đủ, không đạt, từng phần, bổ sung, thay thế ===== */
  r = await one(B, 4, [NEN], [beTong(6), beTong(7)], { ago: 5 });
  for (const [i, t] of (await tasks(r)).entries()) await enter(t.a, [["31,4", "32,0"][i], "MPa"]);
  await check((await tasks(r)).map((t) => t.a.id));
  await mark("Chờ Giám đốc duyệt – duyệt được ngay", r);

  r = await one(C, 7, ["CT-07-04"], [{ name: "Gạch đặc đất sét nung M100 – lô A" }, { name: "Gạch đặc đất sét nung M100 – lô B" }], { ago: 0 });
  for (const t of await tasks(r)) await enter(t.a, t.seq - 1); // ca 1 đạt, ca 2 không đạt
  await check((await tasks(r)).map((t) => t.a.id));
  for (const s of await sids(r)) await issue(s);
  await send(r, "email", "Phòng KCS");
  await pay(r);
  await mark("Hút nước gạch – 1 đạt, 1 không đạt – đã trả, thu đủ (Hoàn tất)", r);

  r = await one(A, 11, [STEEL_K, STEEL_U], [{ name: "Thép D14 CB400-V", qty: 3 }], { ago: 4 });
  for (const t of await tasks(r)) await enter(t.a, t.code === STEEL_K ? ["Re 452; Rm 598; A5 19", "MPa; %"] : ["Không nứt", "-"]);
  await check((await tasks(r)).map((t) => t.a.id));
  for (const s of await sids(r)) await issue(s);
  await mark("Đã phát hành – chờ trả khách", r);

  r = await one(B, 4, [NEN, "CT-04-19"], [beTong(8)], { ago: 8 });
  const tp = await tasks(r), s8 = (await sids(r))[0];
  await enter(tp.find((t) => t.code === NEN)!.a, ["33,1", "MPa"]);
  await check([tp.find((t) => t.code === NEN)!.a.id]);
  await issue(s8, { partialReason: "Khách cần gấp kết quả nén; chống thấm thử sau" });
  await enter(tp.find((t) => t.code === "CT-04-19")!.a, ["Đạt B6", "-"]);
  await check([tp.find((t) => t.code === "CT-04-19")!.a.id]);
  await issue(s8);
  await send(r, "zalo", "Chỉ huy trưởng công trình");
  await pay(r, 0.5);
  await mark("Phát hành từng phần rồi bổ sung -B1 – đã trả, còn nợ một nửa", r);

  r = await one(B, 4, [NEN, "CT-04-19"], [beTong(9)], { ago: 8 });
  const t9 = (await tasks(r)).find((t) => t.code === NEN)!.a;
  await enter(t9, ["30,2", "MPa"]);
  await check([t9.id]);
  await issue((await sids(r))[0], { partialReason: "Chờ kết quả chống thấm" });
  await mark("Phát hành từng phần – còn chỉ tiêu đang thử", r);

  r = await one(E, 4, [NEN], [beTong(10)], { ago: 7 });
  const s10 = (await sids(r))[0], t10 = (await tasks(r))[0].a;
  await enter(t10, ["29,8", "MPa"]);
  await check([t10.id]);
  await issue(s10);
  await reopenForReplacement(db, s10, "Ghi nhầm số viên, nhập lại theo phiếu gốc", [t10.id]);
  await au(w.gd, "mo_lai_ban_thay_the", "mau", s10, "Ghi nhầm số viên, nhập lại theo phiếu gốc");
  await enter(t10, ["28,9", "MPa"]);
  await check([t10.id]);
  await issue(s10);
  await send(r, "ban_in", "Văn thư Ban quản lý");
  await mark("Bản thay thế -R1 – đã trả, chưa thu tiền", r);

  /* ===== CHẤT LƯỢNG ===== */
  const last = (await db.select({ no: nonconformity.no }).from(nonconformity).orderBy(desc(nonconformity.no)).limit(1))[0]?.no ?? 0;
  await db.insert(nonconformity).values([
    { no: last + 1, title: "Cân quá hạn hiệu chuẩn vẫn để trong khu thử (ví dụ)", description: "Dữ liệu trình diễn.", reportedBy: w.tnv.id },
    { no: last + 2, title: "Khách hỏi lại số viên trên phiếu (ví dụ)", description: "Dữ liệu trình diễn.", source: "khieu_nai", status: "da_xu_ly", decision: "ban_thay_the", action: "Đã phát hành bản thay thế -R1", reportedBy: w.tn.id, decidedBy: w.gd.id, decidedAt: new Date() },
  ]);

  await db.insert(appMeta).values({ key: DEMO_KEY, value: JSON.stringify({ at: new Date().toISOString(), cases: note }) });
  const n = (await db.select({ id: request.id }).from(request).where(inArray(request.customerId, [A, B, C, E]))).length;
  return { skipped: false as const, requests: n, cases: note };
}
