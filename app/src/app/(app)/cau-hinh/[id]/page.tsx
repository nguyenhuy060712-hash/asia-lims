import { Fragment, Suspense } from "react";
import { fmtDate, todayVN } from "@/lib/catalog-core";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { configVersion, user, verificationItem } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { KIND_LABEL, checkConfig, usageOf, type ConfigKind } from "@/lib/config-core";
import type { FormSpec, LookupTable, RequirementSet } from "@/engine/types";
import type { SamplingSpec } from "@/engine/sampling";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb } from "@/components/catalog-ui";
import { LevelBadge, StatusBadge, UsageBadge } from "@/components/config-ui";
import { approveConfigAction, newDraftAction, returnConfigAction, submitConfigAction } from "../actions";
import { TrialCalc } from "./trial-calc";
import { RequirementEditor } from "./requirement-editor";
import { SamplingCalc } from "./sampling-calc";

export const metadata: Metadata = { title: "Cấu hình" };
const dt = (d: Date | null) => (d ? d.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" }) : "");
const dec = (n: number) => String(n).replace(".", ",");

async function Content({ params }: { params: Promise<{ id: string }> }) {
  const u = await requirePermission("cau_hinh.xem");
  const { id } = await params;
  const row = await db.query.configVersion.findFirst({ where: eq(configVersion.id, id) });
  if (!row) notFound();
  const kind = row.kind as ConfigKind;
  const versions = await db.select().from(configVersion).where(and(eq(configVersion.kind, row.kind), eq(configVersion.code, row.code))).orderBy(desc(configVersion.version));
  const userIds = [...new Set(versions.flatMap((v) => [v.createdBy, v.submittedBy, v.approvedBy]).filter((x): x is string => !!x))];
  const names = new Map((userIds.length ? await db.select({ id: user.id, name: user.name }).from(user).where(inArray(user.id, userIds)) : []).map((x) => [x.id, x.name]));
  const who = (x: string | null) => (x ? names.get(x) ?? "?" : "Hệ thống (nạp tệp)");
  const c = row.content as FormSpec & RequirementSet;
  const register = await db.select().from(verificationItem).where(inArray(verificationItem.code, c.verification?.length ? c.verification : ["_"]));
  const usage = usageOf(c.verification ?? [], register);
  const chk = await checkConfig(db, row);
  const can = (p: "cau_hinh.sua_bang" | "cau_hinh.duyet") => u.access.permissions.has(p);
  const hasDraft = versions.some((v) => (v.status === "nhap" || v.status === "cho_duyet") && v.id !== row.id);
  const isSelfApprove = row.submittedBy === u.id || row.createdBy === u.id;

  // Kết quả có thể đem so (cho bảng mức yêu cầu): lấy từ các biểu mẫu dùng bộ này
  const forms = kind === "muc_yeu_cau" ? (await db.select().from(configVersion).where(eq(configVersion.kind, "bieu_mau"))).filter((f) => (f.content as FormSpec).requirementSet === row.code) : [];
  const results = forms.flatMap((f) => (f.content as FormSpec).results.map((r) => ({ key: r.key, label: r.label })));

  return (
    <div className="page">
      <Crumb items={[["Cấu hình kỹ thuật", "/cau-hinh"], [KIND_LABEL[kind]], [row.code]]} />
      <div className="phead">
        <div className="t">
          <h1>{row.name}</h1>
          <p><span className="mono">{row.code}</span> · phiên bản {row.version} · {kind === "bieu_mau" ? <>{c.standard} · chỉ tiêu <span className="mono">{c.parameterCodes.join(", ")}</span></> : c.document}</p>
        </div>
        <div className="acts"><StatusBadge status={row.status} />{row.status === "phat_hanh" && <UsageBadge usage={usage.usage} blocking={usage.blocking} />}</div>
      </div>

      {row.status === "cho_hieu_luc" && row.effectiveFrom && (
        <div className="banner info"><b>Đã duyệt – chờ hiệu lực</b><span>Tự chuyển sang “Đang dùng” từ ngày {fmtDate(row.effectiveFrom)}. Mẫu nhận trước ngày đó vẫn dùng phiên bản đang dùng hiện tại.</span></div>
      )}
      {row.status === "cho_duyet" && (
        <div className="banner warn"><b>Chờ Giám đốc duyệt</b><span>Trình bởi {who(row.submittedBy)} lúc {dt(row.submittedAt)} · ca kiểm tra {(row.caseReport as { passed: number; total: number } | null)?.passed}/{(row.caseReport as { total: number } | null)?.total} khớp.</span></div>
      )}
      {row.status === "nhap" && row.reviewNote && <div className="banner bad"><b>Bị trả lại</b><span>{row.reviewNote}</span></div>}
      {row.status === "ngung" && <div className="banner info"><span>Phiên bản cũ – đã được thay thế. Phiếu kết quả lập trước đây vẫn ghi nhận phiên bản này.</span></div>}
      {usage.usage === "chay_thu" && <div className="banner bad"><b>⛔ {row.status === "phat_hanh" ? "Chưa dùng để phát hành phiếu" : "Duyệt xong cũng chỉ chạy thử"}</b><span>Căn cứ {usage.blocking.join(", ")} chưa được xác minh bản gốc. QLKT cập nhật trong <Link href="/cau-hinh/xac-minh">Sổ xác minh</Link>.</span></div>}
      {usage.usage === "co_dieu_kien" && <div className="banner warn"><b>◐ {row.status === "phat_hanh" ? "Dùng có điều kiện" : "Duyệt xong sẽ dùng có điều kiện"}</b><span>Căn cứ {usage.blocking.join(", ")} mới từ nguồn thứ cấp hoặc chờ Giám đốc xác nhận – phiếu vẫn qua soát xét bắt buộc.</span></div>}

      <div className="grid g-2-1" style={{ alignItems: "start" }}>
        <div className="grid" style={{ alignContent: "start" }}>
          {kind === "bieu_mau" && <FormView spec={c} id={row.id} />}
          {kind === "so_mau" && (
            <section className="card">
              <div className="card-h"><h2>Tính số mẫu cần nhận</h2><span className="r sm muted">{(row.content as SamplingSpec).standard}</span></div>
              <SamplingCalc spec={row.content as SamplingSpec} />
            </section>
          )}
          {kind === "bang_tra" && <TableView table={row.content as LookupTable} />}
          {kind === "muc_yeu_cau" && (
            <section className="card">
              <div className="card-h"><h2>Bảng mức yêu cầu</h2><span className="r sm muted">dùng cho {forms.map((f) => f.code).filter((x, i, a) => a.indexOf(x) === i).join(", ") || "—"}</span></div>
              <RequirementEditor key={row.id + row.hash} id={row.id} set={c} results={results} status={row.status} canEdit={can("cau_hinh.sua_bang") && (row.status === "nhap" || (row.status === "phat_hanh" && !hasDraft))} />
            </section>
          )}

          <section className="card">
            <div className="card-h"><h2>Ca kiểm tra</h2><span className="r">{chk.ok ? <span className="badge ok">✓ {chk.cases.length}/{chk.cases.length} khớp</span> : <span className="badge bad">✗ {chk.cases.filter((x) => !x.ok).length} ca lệch</span>}</span></div>
            {chk.problems.length > 0 && <div className="card-b">{chk.problems.map((p, i) => <div key={i} className="banner bad"><span>{p}</span></div>)}</div>}
            <div className="tbl-wrap"><table>
              <thead><tr><th>Ca</th><th>Nguồn số liệu</th><th>Kết quả máy tính</th><th>Khớp</th></tr></thead>
              <tbody>
                {chk.cases.map((x, i) => (
                  <tr key={i}>
                    <td className="wrap">{x.name}</td>
                    <td className="wrap sm muted">{x.source}</td>
                    <td className="wrap sm">
                      {x.out && <>
                        {x.out.retest ? "Phải thử lại" : x.out.results.map((r) => `${r.label}: ${r.published} ${r.unit ?? ""}`).join(" · ")}
                        {x.out.rejected.length > 0 && <> · loại {x.out.rejected.map((r) => r + 1).join(", ")}</>}
                        {x.out.flags.filter((f) => f.level === "canh_bao").map((f) => <span key={f.code}> · cờ {f.code}</span>)}
                        {x.out.pass !== null && <> · {x.out.pass ? "đạt" : "không đạt"}</>}
                      </>}
                      {!x.out && x.ok && "Khớp"}
                      {x.diffs.map((d, j) => <div key={j} style={{ color: "var(--bad)" }}>{d}</div>)}
                    </td>
                    <td>{x.ok ? <span className="badge ok">✓</span> : <span className="badge bad">✗</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          </section>
        </div>

        <div className="grid" style={{ alignContent: "start" }}>
          <section className="card">
            <div className="card-h"><h2>Duyệt</h2></div>
            <div className="card-b" style={{ display: "grid", gap: 12 }}>
              {row.changeNote && <div className="sm"><span className="muted">Thay đổi:</span> {row.changeNote}</div>}
              {row.status === "nhap" && can("cau_hinh.sua_bang") && (
                <ActionForm action={submitConfigAction}>
                  <input type="hidden" name="id" value={row.id} />
                  <button type="submit" className="btn pri" disabled={!chk.ok}>Trình Giám đốc duyệt</button>
                  {!chk.ok && <span className="hint">Phải hết lỗi và khớp mọi ca kiểm tra mới trình được.</span>}
                </ActionForm>
              )}
              {row.status === "cho_duyet" && can("cau_hinh.duyet") && (isSelfApprove ? <p className="sm muted">Bạn là người soạn/trình phiên bản này – cần người khác duyệt (nguyên tắc bốn mắt).</p> : (
                <>
                  <ActionForm action={approveConfigAction}>
                    <input type="hidden" name="id" value={row.id} />
                    <div className="field"><label htmlFor="eff">Hiệu lực từ ngày</label><input id="eff" name="effectiveFrom" type="date" className="inp" defaultValue={todayVN()} min={todayVN()} required />
                      <span className="hint">Mẫu nhận TRƯỚC ngày này vẫn tính theo phiên bản cũ; chọn ngày sau hôm nay nếu tiêu chuẩn mới chưa có hiệu lực.</span></div>
                    <div className="field"><label htmlFor="note-ok">Ý kiến (không bắt buộc)</label><input id="note-ok" name="note" className="inp" /></div>
                    <button type="submit" className="btn pri">Duyệt</button>
                  </ActionForm>
                  <ActionForm action={returnConfigAction}>
                    <input type="hidden" name="id" value={row.id} />
                    <div className="field"><label htmlFor="note-back">Lý do trả lại</label><input id="note-back" name="note" className="inp" required /></div>
                    <button type="submit" className="btn">Trả lại</button>
                  </ActionForm>
                </>
              ))}
              {row.status === "cho_duyet" && !can("cau_hinh.duyet") && <p className="sm muted">Đang chờ người có quyền duyệt cấu hình.</p>}
              {row.status === "phat_hanh" && kind === "bieu_mau" && can("cau_hinh.sua_bang") && !hasDraft && (
                <ActionForm action={newDraftAction}>
                  <input type="hidden" name="id" value={row.id} />
                  <input type="hidden" name="changeNote" value={`Sửa từ phiên bản ${row.version}`} />
                  <button type="submit" className="btn">Tạo bản nháp mới</button>
                  <span className="hint">Công thức do người phát triển sửa trong tệp cấu hình; bản nháp dùng để thử và trình lại.</span>
                </ActionForm>
              )}
              {hasDraft && <p className="sm">Đang có bản soạn mới: {versions.filter((v) => (v.status === "nhap" || v.status === "cho_duyet") && v.id !== row.id).map((v) => <Link key={v.id} href={`/cau-hinh/${v.id}`}>phiên bản {v.version}</Link>)}</p>}
              <dl className="sm" style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "4px 12px", margin: 0 }}>
                <dt className="muted">Soạn</dt><dd style={{ margin: 0 }}>{who(row.createdBy)} · {dt(row.createdAt)}</dd>
                {row.submittedAt && <><dt className="muted">Trình</dt><dd style={{ margin: 0 }}>{who(row.submittedBy)} · {dt(row.submittedAt)}</dd></>}
                {row.approvedAt && <><dt className="muted">Duyệt</dt><dd style={{ margin: 0 }}>{who(row.approvedBy)} · {dt(row.approvedAt)}{row.reviewNote ? ` · “${row.reviewNote}”` : ""}</dd></>}
                <dt className="muted">Mã băm</dt><dd style={{ margin: 0 }} className="mono">{row.hash}</dd>
              </dl>
            </div>
          </section>

          <section className="card">
            <div className="card-h"><h2>Căn cứ kỹ thuật</h2><Link href="/cau-hinh/xac-minh" className="r sm">Sổ xác minh</Link></div>
            <div className="tbl-wrap"><table><tbody>
              {(c.verification ?? []).map((code) => {
                const v = register.find((r) => r.code === code);
                return <tr key={code}><td className="mono sm">{code}</td><td className="wrap sm">{v?.title ?? "Không có trong sổ"}</td><td>{v ? <LevelBadge level={v.level} /> : <LevelBadge level="r" />}</td></tr>;
              })}
            </tbody></table></div>
          </section>

          <section className="card">
            <div className="card-h"><h2>Các phiên bản</h2></div>
            <div className="tbl-wrap"><table><tbody>
              {versions.map((v) => (
                <tr key={v.id} style={v.id === row.id ? { background: "var(--brand-soft)" } : undefined}>
                  <td><Link href={`/cau-hinh/${v.id}`}>Phiên bản {v.version}</Link></td>
                  <td><StatusBadge status={v.status} /></td>
                  <td className="sm muted">{dt(v.approvedAt ?? v.submittedAt ?? v.createdAt)}{v.effectiveFrom && <div>Hiệu lực từ {fmtDate(v.effectiveFrom)}</div>}</td>
                </tr>
              ))}
            </tbody></table></div>
          </section>
        </div>
      </div>
    </div>
  );
}

function bandText(b: { from?: number; to?: number }, upper: boolean) {
  if (b.from == null) return `${upper ? "≤" : "<"} ${dec(b.to!)}`;
  if (b.to == null) return `${upper ? ">" : "≥"} ${dec(b.from)}`;
  return upper ? `> ${dec(b.from)} đến ${dec(b.to)}` : `${dec(b.from)} đến < ${dec(b.to)}`;
}

function TableView({ table }: { table: LookupTable }) {
  return (
    <section className="card">
      <div className="card-h"><h2>Bảng tra</h2><span className="r sm muted">{table.xLabel}</span></div>
      <div className="tbl-wrap"><table>
        {table.kind === "khoang" && (<>
          <thead><tr><th>Khoảng</th><th className="num">Giá trị</th></tr></thead>
          <tbody>{table.bands.map((b, i) => <tr key={i}><td>{bandText(b, table.closed === "upper")}</td><td className="num">{typeof b.value === "number" ? dec(b.value) : b.value}</td></tr>)}</tbody>
        </>)}
        {table.kind === "1d" && (<>
          <thead><tr><th className="num">{table.xLabel}</th><th className="num">Giá trị</th></tr></thead>
          <tbody>{table.points.map(([x, y], i) => <tr key={i}><td className="num">{dec(x)}</td><td className="num">{dec(y)}</td></tr>)}</tbody>
        </>)}
        {table.kind === "2d" && (<>
          <thead><tr><th>{table.xLabel} / {table.yLabel}</th>{table.ys.map((y) => <th key={y} className="num">{dec(y)}</th>)}</tr></thead>
          <tbody>{table.xs.map((x, i) => <tr key={x}><td className="num">{dec(x)}</td>{table.values[i].map((v, j) => <td key={j} className="num">{v == null ? "—" : dec(v)}</td>)}</tr>)}</tbody>
        </>)}
      </table></div>
      <div className="card-b sm muted" style={{ borderTop: "1px solid var(--line)" }}>Giá trị trong bảng soạn theo tiêu chuẩn, QLKT đối chiếu bản gốc; đổi bảng phải chạy lại ca kiểm tra của mọi biểu mẫu dùng bảng.</div>
    </section>
  );
}

function FormView({ spec, id }: { spec: FormSpec; id: string }) {
  const stageText = (s: NonNullable<FormSpec["stages"]>[number]) => [s.days ? `${s.days} ngày` : "", s.hours ? `${s.hours} giờ` : ""].filter(Boolean).join(" ");
  return (
    <>
      <section className="card">
        <div className="card-h"><h2>Thử tính</h2><span className="r sm muted">{spec.rows.by ? `${spec.rows.label.toLowerCase()} theo ${spec.sampleParams?.find((p) => p.key === spec.rows.by)?.label.toLowerCase()}` : `${spec.rows.labels?.length ?? spec.rows.count} ${spec.rows.label.toLowerCase()}`} · không lưu dữ liệu</span></div>
        <TrialCalc id={id} spec={spec} example={spec.cases[0]} />
      </section>
      <section className="card">
        <div className="card-h"><h2>Cách tính</h2></div>
        <div className="tbl-wrap"><table>
          <thead><tr><th>Bước</th><th>Ký hiệu</th><th>Nội dung</th><th>Công thức / quy tắc</th></tr></thead>
          <tbody>
            {spec.inputs.map((f) => <tr key={f.key}><td className="sm muted">Số đo{f.perRow ? " từng viên" : ""}</td><td className="mono">{f.key}</td><td className="wrap">{f.label}{f.unit ? ` (${f.unit})` : ""}</td><td className="sm muted">{f.range ? `Dải hợp lý ${dec(f.range[0])}–${dec(f.range[1])}` : "—"}</td></tr>)}
            {spec.formulas.map((f) => (
              <Fragment key={f.key}>
                <tr><td className="sm muted">{f.perRow ? `Tính từng ${spec.rows.label.toLowerCase()}` : "Tính chung"}</td><td className="mono">{f.key}</td><td className="wrap">{f.label ?? "—"}{f.unit ? ` (${f.unit})` : ""}</td><td className="mono sm wrap">{f.expr}</td></tr>
                {spec.outlier?.var === f.key && <tr><td className="sm muted">Loại mẫu lệch</td><td className="mono">{spec.outlier.var}_hop_le</td><td className="wrap">Viên lệch &gt; {spec.outlier.thresholdPct} % so với trung bình bị loại; loại quá {spec.outlier.maxReject} viên → thử lại</td><td className="wrap sm muted">{spec.outlier.basis}</td></tr>}
              </Fragment>
            ))}
            {spec.results.map((r) => <tr key={r.key}><td className="sm"><b style={{ fontWeight: 600 }}>Kết quả</b></td><td className="mono">{r.key}</td><td className="wrap">{r.label}{r.unit ? ` (${r.unit})` : ""}</td><td className="sm wrap"><span className="mono">{r.expr}</span> · làm tròn {dec(r.step)}{r.perRow ? " · theo từng hàng" : ""}</td></tr>)}
            {spec.warnings?.map((w) => <tr key={w.code}><td className="sm muted">Cảnh báo {w.code}</td><td className="mono sm">khi</td><td className="wrap sm">{w.message}</td><td className="mono sm wrap">{w.when}</td></tr>)}
          </tbody>
        </table></div>
        {spec.notes && <div className="card-b sm muted" style={{ borderTop: "1px solid var(--line)" }}>{spec.notes}</div>}
      </section>
      {spec.stages?.length ? (
        <section className="card">
          <div className="card-h"><h2>Công đoạn &amp; thời gian</h2><span className="r sm muted">dùng cho lịch “Hôm nay” ở B5</span></div>
          <div className="card-b"><ol style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 6 }}>{spec.stages.map((s, i) => <li key={i}>{s.name}{stageText(s) && <span className="badge" style={{ marginLeft: 8 }}>{stageText(s)}</span>}</li>)}</ol></div>
        </section>
      ) : null}
    </>
  );
}

export default function Page(props: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
