import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { assignment, contact, materialGroup, payment, request, sample, testParameter, testPrice } from "@/db/schema";
import { PAY_STATUS, billedSamples, requestMoney } from "@/lib/money-core";
import { capabilityReview } from "@/lib/b13-core";
import { addPaymentAction } from "../../cong-no/actions";
import { requirePermission } from "@/lib/dal";
import { fmtDate, fmtMoney, priceOn, todayVN } from "@/lib/catalog-core";
import { ASG_STATUS, SAMPLE_STATUS, checkSufficiency, groupSetup, nameConflicts } from "@/lib/lab-core";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb } from "@/components/catalog-ui";
import { addExtraSampleAction, addParameterAction, addSamplesAction, cancelAssignmentsAction, cancelSampleAction, cancelRequestAction, confirmRequestAction, removeSampleAction, savePriceAction, saveRequestHeaderAction, saveSampleAction, setLinesAction, toggleOutsourceAction } from "../actions";

export const metadata: Metadata = { title: "Phiếu yêu cầu" };
const CH: Record<string, string> = { email: "Email", phan_mem: "Phần mềm", truc_tiep: "Trực tiếp", grab: "Grab / giao nhận" };
const SUF: Record<string, [string, string]> = { du: ["✓", "ok"], thieu_luu: ["◐", "warn"], khong_du: ["✗", "bad"], chua_ro: ["?", ""] };

async function Content({ params: routeParams }: { params: Promise<{ id: string }> }) {
  const u = await requirePermission("tiep_nhan.tao");
  const { id } = await routeParams;
  const r = await db.query.request.findFirst({ where: eq(request.id, id), with: { customer: true, lines: { with: { parameter: true } } } });
  if (!r) notFound();
  const samples = await db.select().from(sample).where(eq(sample.requestId, id)).orderBy(asc(sample.seq));
  const grp = await db.query.materialGroup.findFirst({ where: eq(materialGroup.no, r.groupNo) });
  const params = grp ? await db.select().from(testParameter).where(eq(testParameter.groupId, grp.id)).orderBy(asc(testParameter.code)) : [];
  const prices = params.length ? await db.select().from(testPrice).where(inArray(testPrice.parameterId, params.map((p) => p.id))) : [];
  const contacts = await db.select().from(contact).where(eq(contact.customerId, r.customerId));
  const setup = await groupSetup(db, r.groupNo);
  const draft = r.status === "nhap";
  const can = (p: "tiep_nhan.sua_gia" | "thu_nghiem.thue_ngoai") => u.access.permissions.has(p);
  const lineCodes = r.lines.map((l) => l.parameter.code);
  const asg = samples.length && !draft ? await db.query.assignment.findMany({ where: inArray(assignment.sampleId, samples.map((s) => s.id)), with: { parameter: { columns: { code: true, name: true } } } }) : [];
  const nOf = (l: { parameterId: string }) => (samples.length ? billedSamples(l, samples, asg) : 1);
  const total = r.lines.reduce((t, l) => t + (l.appliedPrice ?? 0) * l.qty * nOf(l), 0);
  const today = todayVN();
  const capIssues = draft && r.lines.length ? await capabilityReview(db, r.id, today) : [];
  const canMoney = u.access.permissions.has("tai_chinh.cong_no");
  const money = r.status === "da_tiep_nhan" ? (await requestMoney(db, [r.id])).get(r.id) : null;
  const pays = canMoney && money ? await db.select().from(payment).where(eq(payment.requestId, r.id)) : [];

  const sampleInfo = samples.map((s) => {
    const attrs = s.attrs as Record<string, unknown>;
    const suf = checkSufficiency(setup.sampling, lineCodes, attrs, s.receivedQty);
    const missing = lineCodes.flatMap((c) => setup.forms.get(c)?.spec.sampleParams ?? []).filter((p) => attrs[p.key] == null || attrs[p.key] === "").map((p) => p.label);
    return { s, attrs, suf, conflicts: nameConflicts(s.nameRaw, attrs), missing: [...new Set(missing)] };
  });
  const blocking = draft ? [
    ...(samples.length ? [] : ["Chưa khai mẫu"]), ...(r.lines.length ? [] : ["Chưa chọn chỉ tiêu"]),
    ...sampleInfo.filter((x) => x.missing.length).map((x) => `Mẫu ${x.s.seq}: chưa khai ${x.missing.join(", ").toLowerCase()}`),
  ] : [];
  const shorts = sampleInfo.filter((x) => x.suf.level === "khong_du");
  const attrLabel = (key: string, v: unknown) => setup.attrs.find((a) => a.key === key)?.options?.find((o) => o.value === v)?.label ?? String(v).replace(".", ",");

  return (
    <div className="page">
      <Crumb items={[["Tiếp nhận", "/tiep-nhan"], [r.no ?? "Phiếu nháp"]]} />
      <div className="phead">
        <div className="t">
          <h1>{r.no ?? "Phiếu yêu cầu (nháp)"}</h1>
          <p>{r.customer.name} · {grp?.name} · nhận {fmtDate(r.receivedOn)}{r.dueOn ? ` · hạn trả ${fmtDate(r.dueOn)}` : ""} · {CH[r.channel]}</p>
        </div>
        <div className="acts">
          {r.status === "nhap" && <span className="badge">Nháp</span>}
          {r.status === "da_tiep_nhan" && <><span className="badge ok">Đã tiếp nhận</span><Link className="btn" href={`/tiep-nhan/${r.id}/tem`}>🏷 In tem</Link></>}
          {r.status === "huy" && <span className="badge bad">Đã hủy: {r.cancelReason}</span>}
        </div>
      </div>

      <div className="grid g-2-1" style={{ alignItems: "start" }}>
        <div className="grid" style={{ alignContent: "start" }}>
          {/* ===== MẪU ===== */}
          <section className="card">
            <div className="card-h"><h2>Mẫu ({samples.length})</h2><span className="r sm muted">{setup.sampling ? `Số lượng cần nhận tính theo ${setup.sampling.standard}` : "Nhóm chưa cấu hình số mẫu"}</span></div>
            <div className="tbl-wrap"><table>
              <thead><tr><th>#</th><th>Mã mẫu</th><th>Tên mẫu (nguyên văn khách khai)</th>{setup.attrs.map((a) => <th key={a.key}>{a.label}</th>)}<th className="num">Nhận / cần</th><th>Số tem</th><th>Trạng thái</th></tr></thead>
              <tbody>
                {sampleInfo.length === 0 && <tr><td colSpan={7 + setup.attrs.length} className="muted">Chưa có mẫu – dán danh sách bên dưới.</td></tr>}
                {sampleInfo.map(({ s, attrs, suf, conflicts, missing }) => (
                  <tr key={s.id}>
                    <td className="sm">{s.seq}</td>
                    <td className="mono sm">{s.code ? <Link href={`/mau/${s.id}`}>{s.code}</Link> : "—"}</td>
                    <td className="wrap">
                      <details>
                        <summary style={{ cursor: "pointer" }}>{s.nameRaw}</summary>
                        <ActionForm action={saveSampleAction} className="form" >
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
                          <div className="acts"><button type="submit" className="btn sm pri">Lưu mẫu</button></div>
                        </ActionForm>
                        {draft && <ActionForm action={removeSampleAction} className=""><input type="hidden" name="sampleId" value={s.id} /><button type="submit" className="btn ghost sm" style={{ color: "var(--bad)" }}>Bỏ mẫu này</button></ActionForm>}
                      </details>
                      {conflicts.map((c, i) => <div key={i} className="sm" style={{ color: "var(--bad)" }}>⚠ K04: {c} – xác nhận với khách</div>)}
                      {missing.length > 0 && <div className="sm" style={{ color: "var(--warn)" }}>Chưa khai: {missing.join(", ").toLowerCase()}</div>}
                    </td>
                    {setup.attrs.map((a) => <td key={a.key} className="sm">{attrs[a.key] == null || attrs[a.key] === "" ? <span className="muted">—</span> : attrLabel(a.key, attrs[a.key])}</td>)}
                    <td className="num"><span className={`badge ${SUF[suf.level][1]}`} title={suf.message}>{SUF[suf.level][0]} {s.receivedQty == null ? "?" : String(s.receivedQty).replace(".", ",")} / {suf.required == null ? "?" : String(suf.required).replace(".", ",")}</span>{suf.level !== "du" && suf.level !== "chua_ro" && <div className="sm muted wrap" style={{ minWidth: 0 }}>{suf.message}</div>}</td>
                    <td className="sm mono">{s.sealNo ?? "—"}</td>
                    <td className="sm">{SAMPLE_STATUS[s.status] ?? s.status}</td>
                  </tr>
                ))}
              </tbody>
            </table></div>
            {draft && (
              <div className="card-b" style={{ borderTop: "1px solid var(--line)" }}>
                <ActionForm action={addSamplesAction} resetOnOk>
                  <input type="hidden" name="requestId" value={r.id} />
                  <div className="field">
                    <label htmlFor="paste">Dán danh sách mẫu (từ Excel/email) – mỗi dòng một mẫu, các cột cách nhau bằng Tab hoặc dấu ;</label>
                    <textarea id="paste" name="paste" className="inp mono" rows={4} placeholder={["Tên mẫu", ...setup.attrs.map((a) => a.label), "Số lượng nhận", "Số tem"].join(" ; ") + "\n" + (r.groupNo === 7 ? "Gạch đất sét nung 6 lỗ 200x75x115 M75 ; 7,5 ; 20 ; 13962GC" : r.groupNo === 3 ? "Đá dăm 1x2 (5-20 mm) ; 5-20 ; B15 đến B25 ; Đá dăm ; Trầm tích ; ; 35 ; 15069GC" : r.groupNo === 2 ? "Cát nghiền dùng cho bê tông và vữa ; Cát nghiền – thô ; Bê tông cấp ≤ B30 ; ; ; 20 ; 15063GC" : r.groupNo === 9 ? "Gạch bê tông rỗng 6 lỗ 200x135x95 M5 ; 5 ; 95 ; 135 ; Có trát ; 13 ; 14211GC" : "")} />
                    <span className="hint">Thứ tự cột: {["Tên mẫu", ...setup.attrs.map((a) => a.label + (a.options ? ` (${a.options.map((o) => o.label).join("/")})` : "")), `Số lượng nhận (${setup.sampling?.unit ?? "…"})`, "Số tem"].join(" · ")}. Mác gạch ghi 7,5 hoặc M75 đều được.</span>
                  </div>
                  <div className="acts"><button type="submit" className="btn">Thêm mẫu</button></div>
                </ActionForm>
              </div>
            )}
          </section>

          {/* ===== CHỈ TIÊU & GIÁ ===== */}
          <section className="card">
            <div className="card-h"><h2>Chỉ tiêu &amp; giá</h2><span className="r"><b>{fmtMoney(total)} đ</b> <span className="sm muted">({samples.length} mẫu)</span></span></div>
            {r.lines.length > 0 && (
              <div className="tbl-wrap"><table>
                <thead><tr><th>Chỉ tiêu</th><th className="num">Giá danh mục</th><th className="num">Giá áp dụng</th><th className="num">SL</th><th className="num">Thành tiền</th><th>Thuê ngoài</th></tr></thead>
                <tbody>
                  {r.lines.map((l) => {
                    const f = setup.forms.get(l.parameter.code);
                    return (
                      <tr key={l.id}>
                        <td className="wrap"><span className="mono sm">{l.parameter.code}</span> {l.parameter.name}{!f && <div className="sm" style={{ color: "var(--warn)" }}>Chưa có biểu mẫu tính – kết quả nhập trực tiếp</div>}</td>
                        <td className="num sm">{l.catalogPrice == null ? "—" : fmtMoney(l.catalogPrice)}</td>
                        <td className="num" style={{ minWidth: 220 }}>
                          {draft && can("tiep_nhan.sua_gia") ? (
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
                        </td>
                        <td className="num">{l.qty * nOf(l)}</td>
                        <td className="num">{fmtMoney((l.appliedPrice ?? 0) * l.qty * nOf(l))}</td>
                        <td>{draft && can("thu_nghiem.thue_ngoai") ? <ActionForm action={toggleOutsourceAction} className=""><input type="hidden" name="lineId" value={l.id} /><button type="submit" className={`btn sm ${l.outsourced ? "" : "ghost"}`}>{l.outsourced ? "☑ Thuê ngoài" : "☐"}</button></ActionForm> : l.outsourced ? <span className="badge info">Thuê ngoài</span> : ""}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table></div>
            )}
            {draft && (
              <div className="card-b" style={{ borderTop: r.lines.length ? "1px solid var(--line)" : 0 }}>
                <details open={r.lines.length === 0}>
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
                    <div className="acts"><button type="submit" className="btn pri">Cập nhật chỉ tiêu</button></div>
                  </ActionForm>
                </details>
              </div>
            )}
          </section>

          {!draft && asg.length > 0 && (
            <section className="card">
              <div className="card-h"><h2>Chỉ định thử</h2></div>
              {r.capabilityNote && <div className="card-b sm" style={{ borderBottom: "1px solid var(--line)" }}><span className="muted">Xem xét năng lực:</span> {r.capabilityNote}</div>}
              <div className="tbl-wrap"><table>
                <thead><tr><th>Mẫu</th><th>Chỉ tiêu</th><th>Phân viên</th><th>Lần</th><th>Trạng thái</th></tr></thead>
                <tbody>{asg.sort((a, b) => (a.sampleId + a.parameter.code).localeCompare(b.sampleId + b.parameter.code)).map((a) => (
                  <tr key={a.id}><td className="mono sm">{samples.find((s) => s.id === a.sampleId)?.code}</td><td className="wrap sm">{a.parameter.name}</td><td className="sm">{a.allocation ?? "—"}</td><td className="sm">{a.attempt}</td><td className="sm">{ASG_STATUS[a.status] ?? a.status}{a.cancelReason && <div className="muted wrap">Lý do hủy: {a.cancelReason}</div>}{a.addedNote && <div className="muted wrap">Bổ sung: {a.addedNote}</div>}</td></tr>
                ))}</tbody>
              </table></div>
            </section>
          )}

          {r.status === "da_tiep_nhan" && u.access.permissions.has("tiep_nhan.tao") && (() => {
            const live = samples.filter((x) => x.code && !["huy", "da_phat_hanh", "da_tra"].includes(x.status));
            const cancellable = asg.filter((a) => a.status !== "huy" && live.some((x) => x.id === a.sampleId));
            return (
              <section className="card">
                <div className="card-h"><h2>Thay đổi sau tiếp nhận</h2><span className="r sm muted">Mọi thay đổi bắt buộc lý do · không xóa · tiền phiếu tự tính lại</span></div>
                <div className="card-b" style={{ display: "grid", gap: 10 }}>
                  <details>
                    <summary style={{ cursor: "pointer", fontWeight: 500 }}>＋ Thêm chỉ tiêu</summary>
                    <ActionForm action={addParameterAction} resetOnOk>
                      <input type="hidden" name="requestId" value={r.id} />
                      <div className="field"><label htmlFor="add-p">Chỉ tiêu</label><select id="add-p" name="parameterId" className="inp" required defaultValue=""><option value="" disabled>— chọn —</option>{params.filter((p) => p.active).map((p) => <option key={p.id} value={p.id}>{p.name}{setup.forms.has(p.code) ? "" : " (chưa có biểu mẫu tính)"}</option>)}</select></div>
                      <span className="sm muted">Cho mẫu (không chọn = mọi mẫu còn hiệu lực):</span>
                      <div className="perm-grid" style={{ gap: 6 }}>{live.map((x) => <label key={x.id} className="check sm"><input type="checkbox" name="sampleId" value={x.id} /> <span className="mono">{x.code}</span></label>)}</div>
                      <div className="field"><label htmlFor="add-r">Lý do / theo yêu cầu của ai</label><input id="add-r" name="reason" className="inp" required minLength={5} placeholder="Khách bổ sung yêu cầu qua email ngày …" /></div>
                      <button type="submit" className="btn sm pri">Thêm chỉ tiêu</button>
                    </ActionForm>
                  </details>
                  <details>
                    <summary style={{ cursor: "pointer", fontWeight: 500 }}>✕ Hủy chỉ tiêu</summary>
                    <ActionForm action={cancelAssignmentsAction}>
                      <div className="perm-grid" style={{ gap: 6 }}>{cancellable.map((a) => <label key={a.id} className="check sm"><input type="checkbox" name="assignmentId" value={a.id} /> <span><span className="mono">{samples.find((x) => x.id === a.sampleId)?.code}</span> · {a.parameter.name}{a.attempt > 1 ? ` (lần ${a.attempt})` : ""}</span></label>)}</div>
                      <div className="field"><label htmlFor="cx-r">Lý do hủy</label><input id="cx-r" name="reason" className="inp" required minLength={5} placeholder="Khách rút yêu cầu / mẫu không đủ cho chỉ tiêu này" /></div>
                      <button type="submit" className="btn sm danger">Hủy chỉ tiêu đã chọn</button>
                    </ActionForm>
                  </details>
                  <details>
                    <summary style={{ cursor: "pointer", fontWeight: 500 }}>＋ Thêm mẫu bổ sung</summary>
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
                      <button type="submit" className="btn sm pri">Thêm mẫu &amp; cấp mã</button>
                      <span className="hint">Mẫu mới được thử tất cả chỉ tiêu của phiếu (hủy bớt nếu không cần).</span>
                    </ActionForm>
                  </details>
                  <details>
                    <summary style={{ cursor: "pointer", fontWeight: 500 }}>✕ Hủy mẫu</summary>
                    <ActionForm action={cancelSampleAction}>
                      <div className="field"><label htmlFor="cs-s">Mẫu</label><select id="cs-s" name="sampleId" className="inp" required defaultValue=""><option value="" disabled>— chọn —</option>{live.map((x) => <option key={x.id} value={x.id}>{x.code} · {x.nameRaw.slice(0, 60)}</option>)}</select></div>
                      <div className="field"><label htmlFor="cs-r">Lý do hủy</label><input id="cs-r" name="reason" className="inp" required minLength={5} /></div>
                      <button type="submit" className="btn sm danger">Hủy mẫu</button>
                      <span className="hint">Giữ nguyên mã mẫu và lịch sử; mẫu không tính tiền.</span>
                    </ActionForm>
                  </details>
                </div>
              </section>
            );
          })()}
        </div>

        {/* ===== CỘT PHẢI ===== */}
        <div className="grid" style={{ alignContent: "start" }}>
          {draft && (
            <section className="card">
              <div className="card-h"><h2>Xác nhận tiếp nhận</h2></div>
              <div className="card-b" style={{ display: "grid", gap: 10 }}>
                {blocking.map((b, i) => <div key={i} className="banner warn" style={{ margin: 0 }}><span>{b}</span></div>)}
                {shorts.length > 0 && <div className="banner bad" style={{ margin: 0 }}><span>{shorts.length} mẫu không đủ số lượng để thử (K05).</span></div>}
                {sampleInfo.some((x) => x.conflicts.length) && <div className="banner bad" style={{ margin: 0 }}><span>Có tên mẫu mâu thuẫn thuộc tính (K04) – xác nhận với khách trước khi nhận.</span></div>}
                <ActionForm action={confirmRequestAction}>
                  <input type="hidden" name="requestId" value={r.id} />
                  {capIssues.length > 0 && (
                    <div className="perm-grp" style={{ gap: 6 }}>
                      <b style={{ fontWeight: 600 }}>Xem xét năng lực (ISO/IEC 17025 mục 7.1)</b>
                      {capIssues.map((i, k) => <div key={k} className="sm" style={{ color: i.level === "canh_bao" ? "var(--warn)" : "var(--fg-2)" }}>{i.level === "canh_bao" ? "⚠" : "ℹ"} {i.text}</div>)}
                      {capIssues.some((i) => i.level === "canh_bao") && <div className="field"><label htmlFor="capabilityNote">Cách xử lý đã thống nhất với khách</label><input id="capabilityNote" name="capabilityNote" className="inp" placeholder="Khách đồng ý thuê ngoài chỉ tiêu …" /></div>}
                    </div>
                  )}
                  {shorts.length > 0 && <label className="check sm"><input type="checkbox" name="allowShort" /> Khách đồng ý nhận thiếu – ghi vào nhật ký</label>}
                  <button type="submit" className="btn pri" disabled={blocking.length > 0}>Xác nhận tiếp nhận</button>
                  <span className="hint">Cấp số phiếu, mã mẫu, chốt phiên bản biểu mẫu & mức yêu cầu, phân viên, lập công đoạn và hạn trả.</span>
                </ActionForm>
              </div>
            </section>
          )}

          {money && (
            <section className="card">
              <div className="card-h"><h2>Thanh toán</h2><span className={`r badge ${money.status === "da_thu" ? "ok" : money.status === "mot_phan" ? "warn" : ""}`}>{PAY_STATUS[money.status]}</span></div>
              <div className="card-b" style={{ display: "grid", gap: 10 }}>
                <div className="sm">Thành tiền <b>{fmtMoney(money.billed)} đ</b> · đã thu <b>{fmtMoney(money.paid)} đ</b> · còn <b style={{ color: money.due > 0 ? "var(--bad)" : undefined }}>{fmtMoney(money.due)} đ</b></div>
                {pays.map((p) => <div key={p.id} className="sm muted">{fmtDate(p.paidOn)} · {fmtMoney(p.amount)} đ · {p.method === "tien_mat" ? "tiền mặt" : p.method === "chuyen_khoan" ? "chuyển khoản" : "khác"}{p.note ? ` · ${p.note}` : ""}</div>)}
                {canMoney && money.due !== 0 && (
                  <ActionForm action={addPaymentAction} resetOnOk>
                    <input type="hidden" name="requestId" value={r.id} />
                    <div className="grid g-2" style={{ gap: 8 }}>
                      <div className="field"><label htmlFor="amount">Số tiền thu (đ)</label><input id="amount" name="amount" className="inp num" defaultValue={money.due > 0 ? fmtMoney(money.due) : ""} required /></div>
                      <div className="field"><label htmlFor="paidOn">Ngày thu</label><input id="paidOn" name="paidOn" type="date" className="inp" defaultValue={today} /></div>
                    </div>
                    <div className="grid g-2" style={{ gap: 8 }}>
                      <div className="field"><label htmlFor="method">Hình thức</label><select id="method" name="method" className="inp" defaultValue="chuyen_khoan"><option value="chuyen_khoan">Chuyển khoản</option><option value="tien_mat">Tiền mặt</option><option value="khac">Khác</option></select></div>
                      <div className="field"><label htmlFor="pnote">Ghi chú</label><input id="pnote" name="note" className="inp" placeholder="Số UNC, người nộp…" /></div>
                    </div>
                    <button type="submit" className="btn">Ghi thu</button>
                  </ActionForm>
                )}
              </div>
            </section>
          )}

          <section className="card">
            <div className="card-h"><h2>Thông tin phiếu</h2></div>
            <div className="card-b">
              <ActionForm action={saveRequestHeaderAction}>
                <input type="hidden" name="id" value={r.id} />
                <fieldset disabled={r.status === "huy"} style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 12 }}>
                  <div className="grid g-2" style={{ gap: 10 }}>
                    <div className="field"><label htmlFor="receivedOn">Ngày nhận</label><input id="receivedOn" name="receivedOn" type="date" className="inp" defaultValue={r.receivedOn} readOnly={!draft} /></div>
                    <div className="field"><label htmlFor="channel">Kênh nhận</label><select id="channel" name="channel" className="inp" defaultValue={r.channel}>{Object.entries(CH).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
                  </div>
                  <div className="field"><label htmlFor="contactId">Người liên hệ</label><select id="contactId" name="contactId" className="inp" defaultValue={r.contactId ?? ""}><option value="">—</option>{contacts.map((c) => <option key={c.id} value={c.id}>{c.name}{c.phone ? ` · ${c.phone}` : ""}</option>)}</select></div>
                  <div className="field"><label htmlFor="customerRef">Số tham chiếu của khách</label><input id="customerRef" name="customerRef" className="inp" defaultValue={r.customerRef ?? ""} /></div>
                  <div className="field"><label htmlFor="deliveryRecord">Biên bản giao mẫu</label><input id="deliveryRecord" name="deliveryRecord" className="inp" defaultValue={r.deliveryRecord ?? ""} /></div>
                  <div className="field"><label htmlFor="purpose">Mục đích thử</label><input id="purpose" name="purpose" className="inp" defaultValue={r.purpose ?? ""} /></div>
                  <div className="field"><label htmlFor="certNo">Số chứng nhận</label><input id="certNo" name="certNo" className="inp" defaultValue={r.certNo ?? ""} /></div>
                  <div className="field"><label htmlFor="printNote">Dòng ghi chú in trên phiếu</label><input id="printNote" name="printNote" className="inp" defaultValue={r.printNote ?? ""} /></div>
                  <label className="check"><input type="checkbox" name="printConclusion" defaultChecked={r.printConclusion} /> In câu kết luận trên phiếu</label>
                  <div className="field"><label htmlFor="note">Ghi chú nội bộ</label><input id="note" name="note" className="inp" defaultValue={r.note ?? ""} /></div>
                  <div className="acts"><button type="submit" className="btn">Lưu thông tin</button></div>
                </fieldset>
              </ActionForm>
            </div>
          </section>

          {r.status !== "huy" && (
            <section className="card">
              <div className="card-h"><h2>Hủy phiếu</h2></div>
              <div className="card-b">
                <ActionForm action={cancelRequestAction}>
                  <input type="hidden" name="requestId" value={r.id} />
                  <div className="field"><label htmlFor="reason">Lý do hủy</label><input id="reason" name="reason" className="inp" required /></div>
                  <button type="submit" className="btn danger sm">Hủy phiếu</button>
                  <span className="hint">Không xóa – giữ nguyên số phiếu và nhật ký.</span>
                </ActionForm>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Page(props: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
