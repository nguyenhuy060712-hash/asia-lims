import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { subcontractor, testParameter, testPrice } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { fmtDate, fmtMoney, priceOn, todayVN } from "@/lib/catalog-core";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb } from "@/components/catalog-ui";
import { addPriceAction, saveParameterAction } from "../../actions";

export const metadata: Metadata = { title: "Chỉ tiêu" };

async function Content({ params }: { params: Promise<{ id: string }> }) {
  const u = await requirePermission("danh_muc.chi_tieu.xem");
  const { id } = await params;
  const p = await db.query.testParameter.findFirst({ where: eq(testParameter.id, id), with: { group: true, market: true } });
  if (!p) notFound();
  const prices = await db.select().from(testPrice).where(eq(testPrice.parameterId, id)).orderBy(desc(testPrice.effectiveFrom));
  const subs = await db.select({ id: subcontractor.id, name: subcontractor.name }).from(subcontractor).where(eq(subcontractor.active, true)).orderBy(asc(subcontractor.name));
  const today = todayVN();
  const cur = priceOn(prices, today);
  const canEdit = u.access.permissions.has("danh_muc.chi_tieu");
  const canMarket = u.access.permissions.has("tai_chinh.gia_thi_truong");

  return (
    <div className="page">
      <Crumb items={[["Danh mục"], ["Chỉ tiêu & đơn giá", "/danh-muc/chi-tieu"], [p.code]]} />
      <div className="phead">
        <div className="t"><h1>{p.name}</h1><p><span className="mono">{p.code}</span>{p.normCode && <> · mã định mức <span className="mono">{p.normCode}</span></>} · {p.group.no}. {p.group.name}</p></div>
        <div className="acts"><span className="badge brand" style={{ fontSize: 14, height: 28 }}>{cur ? `${fmtMoney(cur.price)} đ / ${p.unit}` : "Chưa có giá"}</span></div>
      </div>
      <div className="grid g-2-1" style={{ alignItems: "start" }}>
        <section className="card">
          <div className="card-h"><h2>Thông tin chỉ tiêu</h2></div>
          <div className="card-b">
            <ActionForm action={saveParameterAction}>
              <input type="hidden" name="id" value={p.id} />
              <fieldset disabled={!canEdit} style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 14 }}>
                <div className="field"><label htmlFor="name">Tên chỉ tiêu</label><input id="name" name="name" className="inp" defaultValue={p.name} required /></div>
                <div className="grid g-3">
                  <div className="field"><label htmlFor="normCode">Mã định mức</label><input id="normCode" name="normCode" className="inp mono" defaultValue={p.normCode ?? ""} /></div>
                  <div className="field"><label htmlFor="unit">Đơn vị tính tiền</label><input id="unit" name="unit" className="inp" defaultValue={p.unit} list="units" /></div>
                  <div className="field"><label htmlFor="turnaroundDays">Thời gian thực hiện (ngày làm việc)</label><input id="turnaroundDays" name="turnaroundDays" className="inp num" inputMode="numeric" defaultValue={p.turnaroundDays ?? ""} placeholder="ASIA điền" /></div>
                </div>
                <datalist id="units"><option value="Mẫu" /><option value="Tổ mẫu" /><option value="Lần" /><option value="Vị trí" /><option value="Cấu kiện" /><option value="Cọc" /><option value="Cấp phối" /><option value="Viên" /></datalist>
                <div className="field"><label htmlFor="standards">Tiêu chuẩn / phương pháp thử</label><input id="standards" name="standards" className="inp" defaultValue={p.standards ?? ""} /></div>
                <div className="grid g-2">
                  <div className="field"><label htmlFor="reportPrecision">Độ chính xác báo cáo</label><input id="reportPrecision" name="reportPrecision" className="inp num" defaultValue={p.reportPrecision != null ? String(p.reportPrecision).replace(".", ",") : ""} placeholder="ví dụ 0,1" /><span className="hint">Cấu hình chi tiết theo từng kết quả ở bước B3.</span></div>
                  <div className="field"><label htmlFor="note">Ghi chú</label><input id="note" name="note" className="inp" defaultValue={p.note ?? ""} /></div>
                </div>
                <div className="perm-grp" style={{ gap: 10 }}>
                  <label className="check"><input type="checkbox" name="outsourced" defaultChecked={p.outsourced} /><span><b style={{ fontWeight: 500 }}>Thuê ngoài</b><span className="sm muted" style={{ display: "block" }}>Phiếu kết quả sẽ ghi chú chỉ tiêu do đơn vị thầu phụ thực hiện.</span></span></label>
                  <div className="field"><label htmlFor="subcontractorId">Đơn vị thầu phụ</label>
                    <select id="subcontractorId" name="subcontractorId" className="inp" defaultValue={p.subcontractorId ?? ""}><option value="">— Chọn —</option>{subs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
                </div>
                <label className="check"><input type="checkbox" name="selfDeclared" defaultChecked={p.selfDeclared} /><span>Có trong danh mục <b style={{ fontWeight: 500 }}>tự công bố năng lực</b> (NĐ 14/2026)</span></label>
                <label className="check"><input type="checkbox" name="active" defaultChecked={p.active} /> Đang nhận thử</label>
                {canEdit && <div className="acts"><button type="submit" className="btn pri">Lưu chỉ tiêu</button></div>}
              </fieldset>
            </ActionForm>
          </div>
        </section>

        <div className="grid" style={{ alignContent: "start" }}>
          <section className="card">
            <div className="card-h"><h2>Đơn giá</h2></div>
            <div className="tbl-wrap">
              <table>
                <thead><tr><th>Áp dụng từ</th><th className="num">Đơn giá (đ)</th><th>Căn cứ</th></tr></thead>
                <tbody>
                  {prices.length === 0 && <tr><td colSpan={3} className="muted">Chưa có giá.</td></tr>}
                  {prices.map((x) => (
                    <tr key={x.id}>
                      <td className="mono sm">{fmtDate(x.effectiveFrom)} {x.effectiveFrom > today ? <span className="badge info">Sắp áp dụng</span> : x === cur ? <span className="badge ok">Hiện hành</span> : null}</td>
                      <td className="num">{fmtMoney(x.price)}</td>
                      <td className="wrap sm">{x.reason ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {canEdit && (
              <div className="card-b" style={{ borderTop: "1px solid var(--line)" }}>
                <ActionForm action={addPriceAction} resetOnOk>
                  <input type="hidden" name="parameterId" value={p.id} />
                  <div className="grid g-2" style={{ gap: 10 }}>
                    <div className="field"><label htmlFor="price">Đơn giá mới (đ)</label><input id="price" name="price" className="inp num" inputMode="numeric" required placeholder="150.000" /></div>
                    <div className="field"><label htmlFor="effectiveFrom">Áp dụng từ ngày</label><input id="effectiveFrom" name="effectiveFrom" type="date" className="inp" defaultValue={today} required /></div>
                  </div>
                  <div className="field"><label htmlFor="reason">Căn cứ / lý do</label><input id="reason" name="reason" className="inp" required placeholder="Bảng giá 2027 được Giám đốc duyệt" /></div>
                  <div className="acts"><button type="submit" className="btn">Đặt giá mới</button></div>
                  <span className="hint">Giá cũ được giữ trong lịch sử; phiếu đã lập không bị ảnh hưởng.</span>
                </ActionForm>
              </div>
            )}
          </section>

          {canMarket && (
            <section className="card">
              <div className="card-h"><h2>Giá tham khảo đơn vị khác</h2><span className="r badge">Nội bộ</span></div>
              <div className="tbl-wrap"><table><tbody>
                {p.market.length === 0 && <tr><td className="muted">Không có dữ liệu.</td></tr>}
                {[...p.market].sort((a, b) => a.price - b.price).map((m) => (
                  <tr key={m.competitor}><td>{m.competitor}</td><td className="num">{fmtMoney(m.price)}</td><td className="num sm">{cur ? `${m.price >= cur.price ? "+" : ""}${Math.round(((m.price - cur.price) / cur.price) * 100)} %` : ""}</td></tr>
                ))}
              </tbody></table></div>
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
