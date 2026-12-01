/**
 * Các thẻ của bàn làm việc phiếu (M3): Mẫu · Chỉ tiêu và giá · Phiếu kết quả · Tiền · Tệp,
 * và các hộp thoại của menu ⋯ (thêm mẫu, thêm/hủy chỉ tiêu, hủy mẫu, tạm dừng cả phiếu, Gấp, hủy phiếu).
 * Giữ nguyên mọi thao tác của trang phiếu cũ; quyền vẫn kiểm ở từng Server Action.
 */
import Link from "next/link";
import { fmtDate, fmtMoney, priceOn } from "@/lib/catalog-core";
import { PAY_STATUS, type RequestMoney } from "@/lib/money-core";
import { REPORT_KIND, type ReportKind } from "@/lib/report-core";
import { SAMPLE_STATUS, type GroupSetup, type Sufficiency } from "@/lib/lab-core";
import type { assignment, contact, payment, report, request, requestLine, sample, testParameter, testPrice } from "@/db/schema";
import { ActionForm } from "@/components/action-form";
import { PauseForm, SegBar } from "@/components/workbench-ui";
import { addPaymentAction } from "../../cong-no/actions";
import { noteAction } from "../../ket-qua/activity-actions";
import { pauseAction, priorityAction } from "../../ket-qua/workflow-actions";
import { addExtraSampleAction, addParameterAction, applyPackageAction, approvePriceAction, addSamplesAction, cancelAssignmentsAction, cancelRequestAction, cancelSampleAction, removeSampleAction, savePriceAction, saveRequestHeaderAction, saveSampleAction, setLinesAction, toggleOutsourceAction } from "../actions";
import { SampleGrid } from "./sample-grid";

type Req = typeof request.$inferSelect & { lines: (typeof requestLine.$inferSelect & { parameter: typeof testParameter.$inferSelect })[] };
type Smp = typeof sample.$inferSelect;
type Asg = typeof assignment.$inferSelect & { parameter: { code: string; name: string } };
export type SampleInfo = { s: Smp; attrs: Record<string, unknown>; suf: Sufficiency; conflicts: string[]; missing: string[] };
const SUF: Record<string, [string, string]> = { du: ["✓", "ok"], thieu_luu: ["◐", "warn"], khong_du: ["✗", "bad"], chua_ro: ["?", ""] };
const VIA: Record<string, string> = { email: "Email", tai_ve: "Khách tải về", ban_in: "Bản in", zalo: "Zalo" };
const dt = (d: Date) => d.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });

/* ===================== THẺ MẪU ===================== */
export function SamplesTab({ r, info, setup, draft, asg, contacts }: { r: Req; info: SampleInfo[]; setup: GroupSetup; draft: boolean; asg: Asg[]; contacts: (typeof contact.$inferSelect)[] }) {
  const attrLabel = (key: string, v: unknown) => setup.attrs.find((a) => a.key === key)?.options?.find((o) => o.value === v)?.label ?? String(v).replace(".", ",");
  return (
    <div className="grid" style={{ alignContent: "start" }}>
      <section className="card">
        <div className="card-h"><h2>Mẫu ({info.length})</h2><span className="r sm muted">{setup.sampling ? `Số lượng cần nhận tính theo ${setup.sampling.standard}` : "Nhóm chưa cấu hình số mẫu"}</span></div>
        <div className="tbl-wrap"><table>
          <thead><tr><th>#</th><th>Mã mẫu</th><th>Tên mẫu (nguyên văn khách khai)</th>{setup.attrs.map((a) => <th key={a.key}>{a.label}</th>)}<th className="num">Nhận / cần</th><th>Số tem</th><th>Tiến độ</th></tr></thead>
          <tbody>
            {info.length === 0 && <tr><td colSpan={7 + setup.attrs.length} className="muted">Chưa có mẫu – dán danh sách từ Excel vào lưới bên dưới.</td></tr>}
            {info.map(({ s, attrs, suf, conflicts, missing }) => (
              <tr key={s.id}>
                <td className="sm">{s.seq}</td>
                <td className="mono sm">{s.code ? <Link href={`/mau/${s.id}`}>{s.code}</Link> : "—"}{s.code && asg.some((a) => a.sampleId === s.id && (a.inputs || a.result)) && <div><a className="sm" href={`/api/bien-ban/${s.id}`} target="_blank" rel="noopener">Biên bản</a></div>}</td>
                <td className="wrap">
                  <details>
                    <summary style={{ cursor: "pointer" }}>{s.nameRaw}</summary>
                    <ActionForm action={saveSampleAction} className="form">
                      <input type="hidden" name="sampleId" value={s.id} />
                      <div className="field"><label htmlFor={`n-${s.id}`}>Tên mẫu nguyên văn</label><input id={`n-${s.id}`} name="nameRaw" className="inp" defaultValue={s.nameRaw} /></div>
                      <div className="grid g-2" style={{ gap: 8 }}>
                        {setup.attrs.map((a) => (
                          <div className="field" key={a.key}><label htmlFor={`a-${s.id}-${a.key}`}>{a.label}{a.unit ? ` (${a.unit})` : ""}</label>
                            {a.options ? <select id={`a-${s.id}-${a.key}`} name={`attr_${a.key}`} className="inp" defaultValue={String(attrs[a.key] ?? "")} disabled={!draft}><option value="">—</option>{a.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
                              : <input id={`a-${s.id}-${a.key}`} name={`attr_${a.key}`} className="inp num" defaultValue={attrs[a.key] == null ? "" : String(attrs[a.key]).replace(".", ",")} disabled={!draft} />}
                          </div>
                        ))}
                        <div className="field"><label htmlFor={`q-${s.id}`}>Số lượng nhận ({setup.sampling?.unit ?? "đơn vị"})</label><input id={`q-${s.id}`} name="receivedQty" className="inp num" defaultValue={s.receivedQty == null ? "" : String(s.receivedQty).replace(".", ",")} disabled={!draft} /></div>
                        <div className="field"><label htmlFor={`t-${s.id}`}>Số tem niêm phong</label><input id={`t-${s.id}`} name="sealNo" className="inp" defaultValue={s.sealNo ?? ""} /></div>
                        <div className="field"><label htmlFor={`o-${s.id}`}>Nguồn gốc (nhà sản xuất)</label><input id={`o-${s.id}`} name="origin" className="inp" defaultValue={s.origin ?? ""} /></div>
                        <div className="field"><label htmlFor={`p-${s.id}`}>Nơi lấy mẫu</label><input id={`p-${s.id}`} name="samplingPlace" className="inp" defaultValue={s.samplingPlace ?? ""} /></div>
                      </div>
                      <div className="field"><label htmlFor={`c-${s.id}`}>Tình trạng mẫu khi nhận</label><input id={`c-${s.id}`} name="condition" className="inp" defaultValue={s.condition ?? ""} placeholder="Nguyên vẹn, niêm phong tốt" /></div>
                      <div className="acts"><button type="submit" className="btn sm">Lưu mẫu</button>{!draft && <span className="hint">Sau khi nhận chỉ sửa thông tin in (có nhật ký).</span>}</div>
                    </ActionForm>
                    {draft && <ActionForm action={removeSampleAction} className=""><input type="hidden" name="sampleId" value={s.id} /><button type="submit" className="btn ghost sm" style={{ color: "var(--bad)" }}>Bỏ mẫu này</button></ActionForm>}
                  </details>
                  {conflicts.map((c, i) => <div key={i} className="sm" style={{ color: "var(--bad)" }}>⚠ K04: {c} – xác nhận với khách</div>)}
                  {missing.length > 0 && <div className="sm" style={{ color: "var(--warn)" }}>Chưa khai: {missing.join(", ").toLowerCase()}</div>}
                </td>
                {setup.attrs.map((a) => <td key={a.key} className="sm">{attrs[a.key] == null || attrs[a.key] === "" ? <span className="muted">—</span> : attrLabel(a.key, attrs[a.key])}</td>)}
                <td className="num"><span className={`badge ${SUF[suf.level][1]}`} title={suf.message}>{SUF[suf.level][0]} {s.receivedQty == null ? "?" : String(s.receivedQty).replace(".", ",")} / {suf.required == null ? "?" : String(suf.required).replace(".", ",")}</span>{suf.level !== "du" && suf.level !== "chua_ro" && <div className="sm muted wrap" style={{ minWidth: 0 }}>{suf.message}</div>}</td>
                <td className="sm mono">{s.sealNo ?? "—"}</td>
                <td className="sm" style={{ minWidth: 140 }}>{draft ? SAMPLE_STATUS[s.status] : <><SegBar tasks={asg.filter((a) => a.sampleId === s.id)} legend={false} /><span className="muted">{SAMPLE_STATUS[s.status] ?? s.status}</span></>}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
        {draft && (
          <div className="card-b" style={{ borderTop: "1px solid var(--line)" }}>
            <ActionForm action={addSamplesAction} resetOnOk>
              <input type="hidden" name="requestId" value={r.id} />
              <SampleGrid attrs={setup.attrs} unit={setup.sampling?.unit ?? "…"} example={r.groupNo === 7 ? "Gạch đất sét nung 6 lỗ 200x75x115 M75" : r.groupNo === 3 ? "Đá dăm 1x2 (5-20 mm)" : r.groupNo === 2 ? "Cát nghiền dùng cho bê tông và vữa" : r.groupNo === 9 ? "Gạch bê tông rỗng 6 lỗ 200x135x95 M5" : "Tên mẫu"} />
            </ActionForm>
          </div>
        )}
      </section>
      <section className="card">
        <details open={draft}>
          <summary className="card-h" style={{ cursor: "pointer", borderBottom: 0 }}><h2>Thông tin phiếu (in trên phiếu kết quả)</h2></summary>
          <div className="card-b" style={{ borderTop: "1px solid var(--line)" }}>
            <ActionForm action={saveRequestHeaderAction}>
              <input type="hidden" name="id" value={r.id} />
              <fieldset disabled={r.status === "huy"} style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 12 }}>
                <div className="grid g-2" style={{ gap: 10 }}>
                  <div className="field"><label htmlFor="receivedOn">Ngày nhận</label><input id="receivedOn" name="receivedOn" type="date" className="inp" defaultValue={r.receivedOn} readOnly={!draft} /></div>
                  <div className="field"><label htmlFor="customerRef">Số phiếu giấy của khách</label><input id="customerRef" name="customerRef" className="inp" defaultValue={r.customerRef ?? ""} /></div>
                </div>
                <div className="field"><label htmlFor="contactId">Người liên hệ</label><select id="contactId" name="contactId" className="inp" defaultValue={r.contactId ?? ""}><option value="">—</option>{contacts.map((c) => <option key={c.id} value={c.id}>{c.name}{c.phone ? ` · ${c.phone}` : ""}</option>)}</select></div>
                <details><summary className="sm" style={{ cursor: "pointer" }}>Thông tin in thêm (mục đích, hợp đồng, chứng nhận, biên bản giao mẫu, người lấy mẫu, ghi chú in)</summary>
                <div className="grid g-2" style={{ gap: 10, marginTop: 10 }}>
                  <div className="field"><label htmlFor="deliveryRecord">Biên bản giao mẫu</label><input id="deliveryRecord" name="deliveryRecord" className="inp" defaultValue={r.deliveryRecord ?? ""} /></div>
                  <div className="field"><label htmlFor="purpose">Mục đích thử</label><input id="purpose" name="purpose" className="inp" defaultValue={r.purpose ?? ""} /></div>
                  <div className="field"><label htmlFor="certNo">Số chứng nhận</label><input id="certNo" name="certNo" className="inp" defaultValue={r.certNo ?? ""} /></div>
                  <div className="field"><label htmlFor="contractNo">Số hợp đồng / đơn đặt hàng</label><input id="contractNo" name="contractNo" className="inp" defaultValue={r.contractNo ?? ""} /></div>
                  <div className="field"><label htmlFor="sampledBy">Người / đơn vị lấy mẫu</label><input id="sampledBy" name="sampledBy" className="inp" defaultValue={r.sampledBy ?? ""} placeholder="Để trống = Khách hàng lấy và gửi mẫu" /></div>
                </div>
                <div className="field"><label htmlFor="printNote">Dòng ghi chú in trên phiếu</label><input id="printNote" name="printNote" className="inp" defaultValue={r.printNote ?? ""} /></div>
                <label className="check"><input type="checkbox" name="printConclusion" defaultChecked={r.printConclusion} /> In câu kết luận trên phiếu (mặc định theo hồ sơ khách)</label>
                </details>
                <div className="field"><label htmlFor="note">Ghi chú nội bộ</label><input id="note" name="note" className="inp" defaultValue={r.note ?? ""} /></div>
                <div className="acts"><button type="submit" className="btn">Lưu thông tin</button></div>
              </fieldset>
            </ActionForm>
          </div>
        </details>
      </section>
    </div>
  );
}

/* ===================== THẺ CHỈ TIÊU VÀ GIÁ ===================== */
export function LinesTab({ r, setup, draft, params, prices, nOf, total, sampleCount, canPrice, canOutsource, today, packages, issuedOf, canApprovePrice }: {
  r: Req; setup: GroupSetup; draft: boolean; params: (typeof testParameter.$inferSelect)[]; prices: (typeof testPrice.$inferSelect)[];
  nOf: (l: { parameterId: string }) => number; total: number; sampleCount: number; canPrice: boolean; canOutsource: boolean; today: string;
  packages: { id: string; name: string; parameterCodes: unknown }[]; canApprovePrice: boolean;
  /** Số mẫu đã phát hành của từng chỉ tiêu (đếm "đặt / đã phát hành" – học Odoo) */ issuedOf: (parameterId: string) => number;
}) {
  return (
    <section className="card">
      <div className="card-h"><h2>Chỉ tiêu và giá</h2><span className="r"><b>{fmtMoney(total)} đ</b> <span className="sm muted">({sampleCount} mẫu)</span></span></div>
      {draft && r.lines.some((l) => l.pricePending) && (
        <div className="banner warn" style={{ margin: "10px 16px" }}>
          <span>⏳ Có giá lệch giá danh mục quá giới hạn – cần Giám đốc duyệt trước khi Nhận mẫu.</span>
          {canApprovePrice && <ActionForm action={approvePriceAction} className=""><input type="hidden" name="requestId" value={r.id} /><button type="submit" className="btn sm pri">Duyệt giá</button></ActionForm>}
        </div>
      )}
      {r.capabilityNote && <div className="card-b sm" style={{ borderBottom: "1px solid var(--line)" }}><span className="muted">Xem xét năng lực:</span> {r.capabilityNote}</div>}
      {r.lines.length > 0 && (
        <div className="tbl-wrap"><table>
          <thead><tr><th>Chỉ tiêu</th><th className="num">Giá danh mục</th><th className="num">Giá áp dụng</th><th className="num">SL</th><th className="num">Thành tiền</th>{!draft && <th className="num" title="Số mẫu đặt / đã phát hành phiếu kết quả">Đặt / đã phát hành</th>}<th>Thuê ngoài</th></tr></thead>
          <tbody>
            {r.lines.map((l) => {
              const f = setup.forms.get(l.parameter.code);
              return (
                <tr key={l.id}>
                  <td className="wrap"><span className="mono sm">{l.parameter.code}</span> {l.parameter.name}{!f && <div className="sm" style={{ color: "var(--warn)" }}>Chưa có biểu mẫu tính – kết quả nhập trực tiếp</div>}</td>
                  <td className="num sm">{l.catalogPrice == null ? "—" : fmtMoney(l.catalogPrice)}</td>
                  <td className="num" style={{ minWidth: 220 }}>
                    {draft && canPrice ? (
                      <details><summary style={{ cursor: "pointer" }}>{l.appliedPrice == null ? "Chưa có giá" : fmtMoney(l.appliedPrice)} ✎</summary>
                        <ActionForm action={savePriceAction}>
                          <input type="hidden" name="lineId" value={l.id} />
                          <div className="grid g-2" style={{ gap: 8 }}>
                            <div className="field"><label htmlFor={`pr-${l.id}`}>Giá áp dụng</label><input id={`pr-${l.id}`} name="appliedPrice" className="inp num" defaultValue={l.appliedPrice == null ? "" : fmtMoney(l.appliedPrice)} /></div>
                            <div className="field"><label htmlFor={`qt-${l.id}`}>Số lần / mẫu</label><input id={`qt-${l.id}`} name="qty" className="inp num" defaultValue={l.qty} /></div>
                          </div>
                          <div className="field"><label htmlFor={`rs-${l.id}`}>Lý do điều chỉnh</label><input id={`rs-${l.id}`} name="priceReason" className="inp" defaultValue={l.priceReason ?? ""} placeholder="Khách quen, hợp đồng khung…" /></div>
                          <button type="submit" className="btn sm pri">Lưu giá</button>
                        </ActionForm>
                      </details>
                    ) : <>{l.appliedPrice == null ? "—" : fmtMoney(l.appliedPrice)}</>}
                    {l.priceReason && <div className="sm muted wrap" style={{ minWidth: 0 }}>{l.priceReason}</div>}
                    {l.pricePending && <div><span className="st t-orange"><b aria-hidden="true">⏳</b>Chờ Giám đốc duyệt giá</span></div>}
                  </td>
                  <td className="num">{l.qty * nOf(l)}</td>
                  <td className="num">{fmtMoney((l.appliedPrice ?? 0) * l.qty * nOf(l))}</td>
                  {!draft && <td className="num sm">{nOf(l)} / {issuedOf(l.parameterId)}</td>}
                  <td>{draft && canOutsource ? <ActionForm action={toggleOutsourceAction} className=""><input type="hidden" name="lineId" value={l.id} /><button type="submit" className={`btn sm ${l.outsourced ? "" : "ghost"}`}>{l.outsourced ? "☑ Thuê ngoài" : "☐"}</button></ActionForm> : l.outsourced ? <span className="badge info">Thuê ngoài</span> : ""}</td>
                </tr>
              );
            })}
          </tbody>
        </table></div>
      )}
      {draft && packages.length > 0 && (
        <div className="card-b acts" style={{ borderTop: r.lines.length ? "1px solid var(--line)" : 0, alignItems: "center" }}>
          <b className="sm">Chọn gói:</b>
          {packages.map((p) => (
            <ActionForm key={p.id} action={applyPackageAction} className="">
              <input type="hidden" name="requestId" value={r.id} /><input type="hidden" name="packageId" value={p.id} />
              <button type="submit" className="btn sm" title={`${(p.parameterCodes as string[]).length} chỉ tiêu`}>📦 {p.name}</button>
            </ActionForm>
          ))}
          <span className="hint">Thêm các chỉ tiêu của gói còn thiếu; bỏ bớt ở danh sách dưới.</span>
        </div>
      )}
      {draft && (
        <div className="card-b" style={{ borderTop: r.lines.length ? "1px solid var(--line)" : 0 }}>
          <details open={r.lines.length === 0 && packages.length === 0}>
            <summary style={{ cursor: "pointer", fontWeight: 500 }}>Chọn chỉ tiêu ({params.length} chỉ tiêu của nhóm)</summary>
            <ActionForm action={setLinesAction}>
              <input type="hidden" name="requestId" value={r.id} />
              <div className="perm-grid" style={{ marginTop: 10 }}>
                {params.filter((p) => p.active).map((p) => {
                  const pr = priceOn(prices.filter((x) => x.parameterId === p.id), today);
                  return (
                    <label key={p.id} className="check"><input type="checkbox" name="parameterId" value={p.id} defaultChecked={r.lines.some((l) => l.parameterId === p.id)} />
                      <span>{p.name} <span className="sm muted">· {pr ? `${fmtMoney(pr.price)} đ` : "chưa có giá"}{setup.forms.has(p.code) ? " · có biểu mẫu tính" : ""}</span></span></label>
                  );
                })}
              </div>
              <div className="acts"><button type="submit" className="btn">Cập nhật chỉ tiêu</button></div>
            </ActionForm>
          </details>
        </div>
      )}
    </section>
  );
}

/* ===================== THẺ PHIẾU KẾT QUẢ ===================== */
export function ReportsTab({ reports, samples, requestId, canSend }: { reports: (typeof report.$inferSelect)[]; samples: Smp[]; requestId: string; canSend: boolean }) {
  const unsent = reports.filter((x) => x.status === "hieu_luc" && !x.sentAt).length;
  return (
    <section className="card">
      <div className="card-h"><h2>Phiếu kết quả ({reports.length})</h2>{canSend && unsent > 0 && <Link className="r btn sm" href={`/tiep-nhan/${requestId}/tra`}>Trả kết quả ({unsent})</Link>}</div>
      {reports.length === 0 ? <div className="card-b muted">Chưa phát hành phiếu nào. Phiếu đủ / từng phần / bổ sung / bản thay thế sẽ hiện ở đây.</div> : (
        <div className="tbl-wrap"><table className="stack-sm">
          <thead><tr><th>Số phiếu</th><th>Mẫu</th><th>Loại</th><th>Phát hành</th><th>Trạng thái</th><th>Trả khách</th></tr></thead>
          <tbody>{reports.map((x) => (
            <tr key={x.id}>
              <td className="mono"><a href={`/api/phieu/${x.id}`} target="_blank" rel="noopener">{x.no}.pdf</a></td>
              <td className="mono sm"><Link href={`/mau/${x.sampleId}`}>{samples.find((s) => s.id === x.sampleId)?.code}</Link></td>
              <td className="sm">{x.revision ? "Bản thay thế" : REPORT_KIND[x.kind as ReportKind]}{x.selfIssued ? " · tự phát hành" : ""}</td>
              <td className="sm">{dt(x.issuedAt)} · {x.approverTitle}</td>
              <td className="sm">{x.status === "hieu_luc" ? <span className="st t-green"><b aria-hidden="true">✓</b>Hiệu lực</span> : <span className="st"><b aria-hidden="true">✕</b>Đã bị thay thế</span>}</td>
              <td className="sm">{x.sentAt ? <>{VIA[x.sentVia ?? ""] ?? x.sentVia} · {dt(x.sentAt)}{x.sentTo ? ` · ${x.sentTo}` : ""}</> : x.status === "hieu_luc" ? <span className="st t-yellow"><b aria-hidden="true">◆</b>Chưa trả</span> : "—"}</td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </section>
  );
}

/* ===================== THẺ TIỀN ===================== */
export function MoneyTab({ requestId, money, pays, canMoney, today }: { requestId: string; money: RequestMoney | null | undefined; pays: (typeof payment.$inferSelect)[]; canMoney: boolean; today: string }) {
  if (!money) return <section className="card card-b muted">Tiền tính sau khi nhận mẫu.</section>;
  return (
    <section className="card">
      <div className="card-h"><h2>Tiền</h2><span className={`r badge ${money.status === "da_thu" ? "ok" : money.status === "mot_phan" ? "warn" : ""}`}>{PAY_STATUS[money.status]}</span></div>
      <div className="card-b" style={{ display: "grid", gap: 10 }}>
        <div>Thành tiền <b>{fmtMoney(money.billed)} đ</b> · đã thu <b>{fmtMoney(money.paid)} đ</b> · còn <b style={{ color: money.due > 0 ? "var(--bad)" : undefined }}>{fmtMoney(money.due)} đ</b></div>
        {pays.length > 0 && <div className="tbl-wrap"><table><thead><tr><th>Ngày thu</th><th className="num">Số tiền</th><th>Hình thức</th><th>Ghi chú</th></tr></thead><tbody>{pays.map((p) => <tr key={p.id}><td className="sm">{fmtDate(p.paidOn)}</td><td className="num">{fmtMoney(p.amount)}</td><td className="sm">{p.method === "tien_mat" ? "Tiền mặt" : p.method === "chuyen_khoan" ? "Chuyển khoản" : "Khác"}</td><td className="sm">{p.note}</td></tr>)}</tbody></table></div>}
        {canMoney && money.due !== 0 && (
          <ActionForm action={addPaymentAction} resetOnOk>
            <input type="hidden" name="requestId" value={requestId} />
            <div className="grid g-2" style={{ gap: 8 }}>
              <div className="field"><label htmlFor="amount">Số tiền thu (đ)</label><input id="amount" name="amount" className="inp num" defaultValue={money.due > 0 ? fmtMoney(money.due) : ""} required /></div>
              <div className="field"><label htmlFor="paidOn">Ngày thu</label><input id="paidOn" name="paidOn" type="date" className="inp" defaultValue={today} /></div>
              <div className="field"><label htmlFor="method">Hình thức</label><select id="method" name="method" className="inp" defaultValue="chuyen_khoan"><option value="chuyen_khoan">Chuyển khoản</option><option value="tien_mat">Tiền mặt</option><option value="khac">Khác</option></select></div>
              <div className="field"><label htmlFor="pnote">Ghi chú</label><input id="pnote" name="note" className="inp" placeholder="Số UNC, người nộp…" /></div>
            </div>
            <button type="submit" className="btn">Ghi thu</button>
          </ActionForm>
        )}
      </div>
    </section>
  );
}

/* ===================== THẺ TỆP ===================== */
export function FilesTab({ requestId, files, samples }: { requestId: string; files: { f: { id: string; name: string; size: number; entity: string; entityId: string; createdAt: Date }; who: string | null }[]; samples: Smp[] }) {
  return (
    <section className="card">
      <div className="card-h"><h2>Tệp ({files.length})</h2><span className="r sm muted">Email khách, ảnh Zalo, biên bản giao mẫu…</span></div>
      <div className="card-b" style={{ borderBottom: "1px solid var(--line)" }}>
        <ActionForm action={noteAction} resetOnOk>
          <input type="hidden" name="entity" value="request" /><input type="hidden" name="entityId" value={requestId} />
          <div className="acts" style={{ alignItems: "flex-end" }}>
            <div className="field" style={{ flex: 1, minWidth: 220 }}><label htmlFor="up-f">Tệp (≤ 10 MB)</label><input id="up-f" name="file" type="file" required className="inp" style={{ paddingTop: 6 }} accept="image/*,application/pdf,.eml,.msg,.txt,.doc,.docx,.xls,.xlsx" /></div>
            <div className="field" style={{ flex: 1, minWidth: 200 }}><label htmlFor="up-n">Ghi chú (không bắt buộc)</label><input id="up-n" name="body" className="inp" placeholder="Email khách xác nhận lùi hạn" /></div>
            <button type="submit" className="btn">Đính tệp</button>
          </div>
        </ActionForm>
      </div>
      {files.length === 0 ? <div className="card-b muted">Chưa có tệp.</div> : (
        <div className="tbl-wrap"><table className="stack-sm"><tbody>{files.map(({ f, who }) => (
          <tr key={f.id}><td className="wrap"><a href={`/api/tep/${f.id}`} target="_blank" rel="noopener">📎 {f.name}</a></td><td className="sm muted">{f.entity === "sample" ? samples.find((s) => s.id === f.entityId)?.code : "Phiếu"}</td><td className="sm muted">{who ?? "—"} · {dt(f.createdAt)}</td></tr>
        ))}</tbody></table></div>
      )}
    </section>
  );
}

/* ===================== HỘP THOẠI CỦA MENU ⋯ ===================== */
export function ChangeForm({ kind, r, live, cancellable, params, setup, staff, me, pausableIds }: {
  kind: string; r: Req; live: Smp[]; cancellable: Asg[]; params: (typeof testParameter.$inferSelect)[]; setup: GroupSetup;
  staff: { id: string; name: string }[]; me: string; pausableIds: string[];
}) {
  const code = (sid: string) => live.find((x) => x.id === sid)?.code;
  switch (kind) {
    case "them-ct": return (
      <ActionForm action={addParameterAction} resetOnOk>
        <input type="hidden" name="requestId" value={r.id} />
        <div className="field"><label htmlFor="add-p">Chỉ tiêu</label><select id="add-p" name="parameterId" className="inp" required defaultValue=""><option value="" disabled>— chọn —</option>{params.filter((p) => p.active).map((p) => <option key={p.id} value={p.id}>{p.name}{setup.forms.has(p.code) ? "" : " (chưa có biểu mẫu tính)"}</option>)}</select></div>
        <span className="sm muted">Cho mẫu (không chọn = mọi mẫu còn hiệu lực):</span>
        <div className="perm-grid" style={{ gap: 6 }}>{live.map((x) => <label key={x.id} className="check sm"><input type="checkbox" name="sampleId" value={x.id} /> <span className="mono">{x.code}</span></label>)}</div>
        <div className="field"><label htmlFor="add-r">Lý do / theo yêu cầu của ai</label><input id="add-r" name="reason" className="inp" required minLength={5} placeholder="Khách bổ sung yêu cầu qua email ngày …" /></div>
        <button type="submit" className="btn pri">Thêm chỉ tiêu</button>
      </ActionForm>);
    case "huy-ct": return (
      <ActionForm action={cancelAssignmentsAction}>
        <div className="perm-grid" style={{ gap: 6 }}>{cancellable.map((a) => <label key={a.id} className="check sm"><input type="checkbox" name="assignmentId" value={a.id} /> <span><span className="mono">{code(a.sampleId)}</span> · {a.parameter.name}{a.attempt > 1 ? ` (lần ${a.attempt})` : ""}</span></label>)}</div>
        <div className="field"><label htmlFor="cx-r">Lý do hủy</label><input id="cx-r" name="reason" className="inp" required minLength={5} placeholder="Khách rút yêu cầu / mẫu không đủ cho chỉ tiêu này" /></div>
        <button type="submit" className="btn danger">Hủy chỉ tiêu đã chọn</button>
        <span className="hint">Tiền tự giảm; phiếu kết quả ghi “không thực hiện – lý do”.</span>
      </ActionForm>);
    case "them-mau": return (
      <ActionForm action={addExtraSampleAction} resetOnOk>
        <input type="hidden" name="requestId" value={r.id} />
        <div className="field"><label htmlFor="xs-n">Tên mẫu (nguyên văn khách khai)</label><input id="xs-n" name="nameRaw" className="inp" required /></div>
        <div className="grid g-2" style={{ gap: 8 }}>
          {setup.attrs.map((a) => (
            <div className="field" key={a.key}><label htmlFor={`xs-${a.key}`}>{a.label}{a.unit ? ` (${a.unit})` : ""}</label>
              {a.options ? <select id={`xs-${a.key}`} name={`attr_${a.key}`} className="inp" defaultValue=""><option value="">—</option>{a.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
                : <input id={`xs-${a.key}`} name={`attr_${a.key}`} className="inp" />}</div>
          ))}
          <div className="field"><label htmlFor="xs-q">Số lượng nhận{setup.sampling ? ` (${setup.sampling.unit})` : ""}</label><input id="xs-q" name="receivedQty" className="inp num" inputMode="decimal" /></div>
          <div className="field"><label htmlFor="xs-s">Số tem niêm phong</label><input id="xs-s" name="sealNo" className="inp" /></div>
        </div>
        <div className="field"><label htmlFor="xs-r">Lý do bổ sung</label><input id="xs-r" name="reason" className="inp" required minLength={5} placeholder="Khách gửi thêm mẫu ngày …" /></div>
        <button type="submit" className="btn pri">Thêm mẫu và cấp mã</button>
        <span className="hint">Mẫu mới được thử tất cả chỉ tiêu của phiếu (hủy bớt nếu không cần).</span>
      </ActionForm>);
    case "huy-mau": return (
      <ActionForm action={cancelSampleAction}>
        <div className="field"><label htmlFor="cs-s">Mẫu</label><select id="cs-s" name="sampleId" className="inp" required defaultValue=""><option value="" disabled>— chọn —</option>{live.map((x) => <option key={x.id} value={x.id}>{x.code} · {x.nameRaw.slice(0, 60)}</option>)}</select></div>
        <div className="field"><label htmlFor="cs-r">Lý do hủy</label><input id="cs-r" name="reason" className="inp" required minLength={5} /></div>
        <button type="submit" className="btn danger">Hủy mẫu</button>
        <span className="hint">Giữ nguyên mã mẫu và lịch sử; mẫu không tính tiền.</span>
      </ActionForm>);
    case "tam-dung": return pausableIds.length
      ? <PauseForm action={pauseAction} hidden={{ assignmentId: pausableIds }} staff={staff} me={me} title={`Tạm dừng cả phiếu – ${pausableIds.length} việc chưa có kết quả`} submitLabel="Tạm dừng cả phiếu" />
      : <p className="muted">Không còn việc nào tạm dừng được (chỉ dừng việc chưa có kết quả và chưa dừng).</p>;
    case "gap": return (
      <ActionForm action={priorityAction}>
        <input type="hidden" name="requestId" value={r.id} /><input type="hidden" name="priority" value={r.priority === "gap" ? "thuong" : "gap"} />
        <p className="sm">{r.priority === "gap" ? "Phiếu đang gắn nhãn Gấp – mọi việc của phiếu được ưu tiên trên các danh sách." : "Khách yêu cầu gấp: gắn nhãn Gấp cho phiếu và mọi việc của phiếu (đứng đầu Việc của tôi)."}</p>
        <button type="submit" className="btn pri">{r.priority === "gap" ? "Bỏ nhãn Gấp" : "Gắn nhãn Gấp"}</button>
      </ActionForm>);
    case "huy-phieu": return (
      <ActionForm action={cancelRequestAction}>
        <input type="hidden" name="requestId" value={r.id} />
        <div className="field"><label htmlFor="reason">Lý do hủy phiếu</label><input id="reason" name="reason" className="inp" required /></div>
        <button type="submit" className="btn danger">Hủy phiếu</button>
        <span className="hint">Không xóa – giữ nguyên số phiếu và nhật ký. Chỉ hủy được khi chưa có số liệu thử nghiệm.</span>
      </ActionForm>);
    default: return null;
  }
}
export const CHANGE_TITLE: Record<string, string> = { "them-ct": "Thêm chỉ tiêu", "huy-ct": "Hủy chỉ tiêu", "them-mau": "Thêm mẫu bổ sung", "huy-mau": "Hủy mẫu", "tam-dung": "Tạm dừng cả phiếu", gap: "Nhãn Gấp", "huy-phieu": "Hủy phiếu yêu cầu" };
