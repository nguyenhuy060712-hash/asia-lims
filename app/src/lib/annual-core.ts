/**
 * BÁO CÁO NĂM GỬI SỞ XÂY DỰNG (A11) – NĐ 62/2016 điểm đ khoản 1 Điều 14, sửa bởi Điều 11 NĐ 14/2026/NĐ-CP:
 * tổ chức thí nghiệm báo cáo hoạt động phòng thí nghiệm về Sở Xây dựng TRƯỚC 15/12 HẰNG NĂM.
 * Chưa có mẫu thống nhất toàn quốc (tra 27/11/2026) → xuất đủ số liệu thường hỏi; chỉnh cột khi có mẫu của Sở.
 */
import { and, eq, gte, inArray, lte, ne } from "drizzle-orm";
import type { Db } from "@/db/create";
import { assignment, calibration, equipment, materialGroup, nonconformity, report, request, sample, staffCertificate, subcontract, subcontractor, testParameter } from "@/db/schema";
import { calibrationState, fmtDate } from "./catalog-core";
import { companyInfo } from "./report-core";
import { usersWithPermission } from "./admin-core";

export type AnnualReport = Awaited<ReturnType<typeof annualReport>>;

export async function annualReport(db: Db, year: number, today: string) {
  const from = `${year}-01-01`;
  const to = today.startsWith(String(year)) ? today : `${year}-12-31`;
  const company = await companyInfo(db);
  const reqs = await db.select({ id: request.id, groupNo: request.groupNo, customerId: request.customerId }).from(request)
    .where(and(gte(request.receivedOn, from), lte(request.receivedOn, to), ne(request.status, "nhap"), ne(request.status, "huy")));
  const reqIds = reqs.map((r) => r.id);
  const samples = reqIds.length ? (await db.select({ id: sample.id, requestId: sample.requestId, status: sample.status }).from(sample).where(inArray(sample.requestId, reqIds))).filter((s) => s.status !== "huy") : [];
  const sIds = samples.map((s) => s.id);
  const asgs = sIds.length ? (await db.select({ id: assignment.id, sampleId: assignment.sampleId, parameterId: assignment.parameterId, status: assignment.status, attempt: assignment.attempt, outsourced: assignment.outsourced }).from(assignment).where(inArray(assignment.sampleId, sIds))).filter((a) => a.status !== "huy") : [];
  const reports = sIds.length ? await db.select({ id: report.id, sampleId: report.sampleId, revision: report.revision }).from(report).where(inArray(report.sampleId, sIds)) : [];
  const groups = await db.select().from(materialGroup);
  const params = await db.select().from(testParameter);
  const ncs = await db.select().from(nonconformity).where(and(gte(nonconformity.reportedAt, new Date(`${from}T00:00:00+07:00`)), lte(nonconformity.reportedAt, new Date(`${to}T23:59:59+07:00`))));
  const groupOfReq = (id: string) => reqs.find((r) => r.id === id)?.groupNo;

  const byGroup = groups.sort((a, b) => a.no - b.no).map((g) => {
    const ss = samples.filter((s) => groupOfReq(s.requestId) === g.no);
    const set = new Set(ss.map((s) => s.id));
    return { no: g.no, name: g.name, requests: reqs.filter((r) => r.groupNo === g.no).length, samples: ss.length, tests: asgs.filter((a) => set.has(a.sampleId)).length, reports: reports.filter((r) => set.has(r.sampleId) && r.revision === 0).length };
  }).filter((g) => g.requests > 0);

  const byParam = params.map((p) => {
    const list = asgs.filter((a) => a.parameterId === p.id);
    return { code: p.code, name: p.name, standards: p.standards ?? "", group: groups.find((g) => g.id === p.groupId)?.name ?? "", tests: list.length, retests: list.filter((a) => a.attempt > 1).length, outsourced: list.filter((a) => a.outsourced).length, selfDeclared: p.selfDeclared };
  }).filter((p) => p.tests > 0).sort((a, b) => a.code.localeCompare(b.code));

  const capability = params.filter((p) => p.active && p.selfDeclared && !p.outsourced).map((p) => ({ group: groups.find((g) => g.id === p.groupId)!, name: p.name, standards: p.standards ?? "", code: p.code }))
    .sort((a, b) => a.group.no - b.group.no || a.code.localeCompare(b.code));

  const techs = await usersWithPermission(db, "thu_nghiem.nhap");
  const certs = techs.length ? await db.select().from(staffCertificate).where(inArray(staffCertificate.userId, techs.map((t) => t.id))) : [];
  const staff = techs.map((t) => ({ name: t.name, certs: certs.filter((c) => c.userId === t.id) }));

  const eqs = await db.select().from(equipment).where(ne(equipment.status, "thanh_ly"));
  const cals = eqs.length ? await db.select().from(calibration).where(inArray(calibration.equipmentId, eqs.map((e) => e.id))) : [];
  const equip = eqs.map((e) => { const mine = cals.filter((c) => c.equipmentId === e.id); const st = calibrationState(mine, today); const last = mine.filter((c) => c.kind !== "kiem_tra_giua_ky").sort((a, b) => (a.performedOn < b.performedOn ? 1 : -1))[0]; return { e, st, last }; })
    .sort((a, b) => a.e.code.localeCompare(b.e.code));

  const subs = asgs.length ? await db.select({ s: subcontract, name: subcontractor.name }).from(subcontract).leftJoin(subcontractor, eq(subcontractor.id, subcontract.subcontractorId)).where(inArray(subcontract.assignmentId, asgs.map((a) => a.id))) : [];

  const summary = {
    requests: reqs.length, samples: samples.length, tests: asgs.length, retests: asgs.filter((a) => a.attempt > 1).length,
    outsourced: asgs.filter((a) => a.outsourced).length, reports: reports.filter((r) => r.revision === 0).length, replacements: reports.filter((r) => r.revision > 0).length,
    customers: new Set(reqs.map((r) => r.customerId)).size, nonconformities: ncs.length, staff: techs.length, equipment: eqs.length,
    equipmentExpired: equip.filter((x) => x.st.state === "het_han").length, pendingSamples: samples.filter((s) => !["da_phat_hanh", "da_tra"].includes(s.status)).length,
  };
  return { year, from, to, company, summary, byGroup, byParam, capability, staff, equip, subs, ncs };
}

/** Các trang tính để xuất Excel */
export function annualSheets(r: AnnualReport) {
  const s = r.summary;
  return [
    { name: "Tong hop", header: ["Nội dung", "Giá trị"], rows: [
      ["Tổ chức", r.company.name], ["Phòng thí nghiệm", r.company.lab], ["Địa chỉ", r.company.address], ["Điện thoại / email", [r.company.phone, r.company.email].filter(Boolean).join(" · ")],
      ["Kỳ báo cáo", `${fmtDate(r.from)} – ${fmtDate(r.to)}`],
      ["Số phiếu yêu cầu đã tiếp nhận", s.requests], ["Số khách hàng", s.customers], ["Số mẫu đã nhận", s.samples], ["Số mẫu đang thực hiện / chưa trả", s.pendingSamples],
      ["Số lượt chỉ tiêu thử nghiệm", s.tests], ["  trong đó thử lại", s.retests], ["  trong đó thuê thầu phụ", s.outsourced],
      ["Số phiếu kết quả phát hành", s.reports], ["Số bản thay thế (sửa phiếu đã phát hành)", s.replacements],
      ["Số sự không phù hợp ghi nhận", s.nonconformities], ["Số thử nghiệm viên", s.staff], ["Số thiết bị đang quản lý", s.equipment], ["Thiết bị quá hạn hiệu chuẩn (tại ngày lập)", s.equipmentExpired],
    ] },
    { name: "Theo nhom vat lieu", header: ["Nhóm", "Tên nhóm vật liệu", "Phiếu yêu cầu", "Mẫu", "Lượt chỉ tiêu", "Phiếu kết quả"], rows: r.byGroup.map((g) => [g.no, g.name, g.requests, g.samples, g.tests, g.reports]) },
    { name: "Theo chi tieu", header: ["Mã", "Chỉ tiêu", "Nhóm", "Tiêu chuẩn", "Lượt thử", "Thử lại", "Thuê ngoài", "Trong danh mục tự công bố"], rows: r.byParam.map((p) => [p.code, p.name, p.group, p.standards, p.tests, p.retests, p.outsourced, p.selfDeclared ? "Có" : "Không"]) },
    { name: "Nang luc cong bo", header: ["STT", "Nhóm vật liệu", "Chỉ tiêu thử nghiệm", "Tiêu chuẩn / phương pháp", "Mã nội bộ"], rows: r.capability.map((c, i) => [i + 1, c.group.name, c.name, c.standards, c.code]) },
    { name: "Nhan su", header: ["Họ tên", "Lĩnh vực", "Số chứng chỉ", "Nơi cấp", "Ngày cấp", "Hết hạn"], rows: r.staff.flatMap((p) => (p.certs.length ? p.certs.map((c) => [p.name, c.field, c.certificateNo, c.issuer, fmtDate(c.issuedOn), fmtDate(c.expiresOn)]) : [[p.name, "(chưa nhập chứng chỉ)", "", "", "", ""]])) },
    { name: "Thiet bi", header: ["Mã", "Tên thiết bị", "Số máy", "Hãng", "Phạm vi đo", "Trạng thái", "Hiệu chuẩn/kiểm định gần nhất", "Nơi thực hiện", "Số giấy chứng nhận", "Hạn lần tới", "Tình trạng hạn"], rows: r.equip.map(({ e, st, last }) => [e.code, e.name, e.serial, e.maker, e.measuringRange, e.status === "dang_dung" ? "Đang dùng" : e.status === "hong" ? "Hỏng" : "Tạm ngừng", fmtDate(last?.performedOn), last?.provider, last?.certificateNo, fmtDate(st.dueOn), st.state === "het_han" ? "Quá hạn" : st.state === "sap_het_han" ? "Sắp hết hạn" : st.state === "chua_co" ? "Chưa có" : "Còn hạn"]) },
    { name: "Thau phu", header: ["Đơn vị thầu phụ", "Ngày gửi", "Ngày nhận kết quả", "Số phiếu của thầu phụ"], rows: r.subs.map((x) => [x.name, fmtDate(x.s.sentOn), fmtDate(x.s.receivedOn), x.s.reportNo]) },
    { name: "Khong phu hop", header: ["Số", "Nội dung", "Ngày ghi nhận", "Trạng thái", "Hướng xử lý"], rows: r.ncs.map((n) => [n.no, n.title, n.reportedAt, n.status === "mo" ? "Đang mở" : "Đã xử lý", n.action]) },
  ];
}
