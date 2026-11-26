import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { asc, desc, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { configVersion, equipment } from "@/db/schema";
import { requireUser } from "@/lib/dal";
import { todayVN, addDays } from "@/lib/catalog-core";
import { traceConfig, traceEquipment } from "@/lib/trace-core";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb, Empty } from "@/components/catalog-ui";
import { redirect } from "next/navigation";
import { reportNcAction } from "../actions";

export const metadata: Metadata = { title: "Truy vết ảnh hưởng" };
type SP = { loai?: string; sai?: string; dung?: string; tu?: string; tb?: string };
const dt = (d: Date) => d.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });

/** Tài liệu 03 mục 23.2 – cấu hình/thiết bị có vấn đề từ ngày X → phiếu nào bị ảnh hưởng, kết luận có đổi không */
async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requireUser();
  if (!u.access.permissions.has("cau_hinh.sua_bang") && !u.access.permissions.has("ket_qua.duyet")) redirect("/khong-co-quyen");
  const f = await searchParams;
  const loai = f.loai === "thiet_bi" ? "thiet_bi" : "cau_hinh";
  const tu = f.tu && /^\d{4}-\d{2}-\d{2}$/.test(f.tu) ? f.tu : addDays(todayVN(), -90);
  const cfgs = await db.select({ id: configVersion.id, kind: configVersion.kind, code: configVersion.code, version: configVersion.version, name: configVersion.name, status: configVersion.status }).from(configVersion).where(inArray(configVersion.kind, ["bieu_mau", "muc_yeu_cau"])).orderBy(asc(configVersion.code), desc(configVersion.version));
  const eqs = await db.select().from(equipment).orderBy(asc(equipment.code));
  const bad = f.sai ? cfgs.find((c) => c.id === f.sai) : null;
  const goods = bad ? cfgs.filter((c) => c.code === bad.code && c.id !== bad.id) : [];
  const cfgTrace = loai === "cau_hinh" && bad ? await traceConfig(db, bad.id, f.dung || null, tu) : null;
  const eqTrace = loai === "thiet_bi" && f.tb ? await traceEquipment(db, f.tb, tu) : null;
  const affected = cfgTrace?.rows.filter((r) => r.changed) ?? [];

  return (
    <div className="page">
      <Crumb items={[["Chất lượng"], ["Truy vết ảnh hưởng"]]} />
      <div className="phead"><div className="t"><h1>Truy vết phiếu bị ảnh hưởng</h1><p>Khi phát hiện cấu hình hoặc thiết bị có vấn đề từ một ngày: liệt kê phiếu đã phát hành liên quan, tính lại bằng cấu hình đúng, xem kết luận có thay đổi không – rồi ghi sự không phù hợp để Giám đốc quyết định.</p></div></div>
      <form className="card card-b" style={{ display: "grid", gap: 12, marginBottom: 16 }}>
        <div className="acts">
          <label className="check"><input type="radio" name="loai" value="cau_hinh" defaultChecked={loai === "cau_hinh"} /> Cấu hình (biểu mẫu tính / mức yêu cầu)</label>
          <label className="check"><input type="radio" name="loai" value="thiet_bi" defaultChecked={loai === "thiet_bi"} /> Thiết bị</label>
        </div>
        <div className="grid g-3" style={{ gap: 10 }}>
          <div className="field"><label htmlFor="sai">Phiên bản cấu hình có vấn đề</label><select id="sai" name="sai" className="inp" defaultValue={f.sai ?? ""}><option value="">—</option>{cfgs.filter((c) => c.status !== "nhap").map((c) => <option key={c.id} value={c.id}>{c.code} · phiên bản {c.version} ({c.status === "phat_hanh" ? "đang dùng" : c.status})</option>)}</select></div>
          <div className="field"><label htmlFor="dung">Tính lại bằng phiên bản đúng</label><select id="dung" name="dung" className="inp" defaultValue={f.dung ?? ""}><option value="">— (chỉ liệt kê)</option>{goods.map((c) => <option key={c.id} value={c.id}>{c.code} · phiên bản {c.version}</option>)}</select>{bad && !goods.length && <span className="hint">Chưa có phiên bản khác – tạo bản sửa trong Cấu hình trước.</span>}</div>
          <div className="field"><label htmlFor="tb">Thiết bị</label><select id="tb" name="tb" className="inp" defaultValue={f.tb ?? ""}><option value="">—</option>{eqs.map((e) => <option key={e.id} value={e.id}>{e.code} · {e.name}</option>)}</select></div>
        </div>
        <div className="acts" style={{ alignItems: "flex-end" }}>
          <div className="field"><label htmlFor="tu">Có vấn đề từ ngày</label><input id="tu" name="tu" type="date" className="inp" defaultValue={tu} /></div>
          <button className="btn pri">Truy vết</button>
        </div>
      </form>

      {cfgTrace && (
        <section className="card tbl-wrap" style={{ marginBottom: 16 }}>
          <div className="card-h"><h2>{cfgTrace.rows.length} phiếu còn hiệu lực dùng {cfgTrace.bad.code} phiên bản {cfgTrace.bad.version}</h2><span className="r">{cfgTrace.good ? (affected.length ? <span className="badge bad">{affected.length} phiếu thay đổi khi tính lại</span> : <span className="badge ok">Tính lại không thay đổi</span>) : <span className="badge">Chưa chọn phiên bản đúng</span>}</span></div>
          {cfgTrace.rows.length === 0 ? <Empty>Không có phiếu liên quan từ {tu}.</Empty> : (
            <table><thead><tr><th>Phiếu</th><th>Mẫu</th><th>Phát hành</th><th>Thay đổi khi tính lại</th><th>Kết luận</th></tr></thead>
              <tbody>{cfgTrace.rows.map((r) => (
                <tr key={r.reportId} style={r.changed ? { background: "var(--bad-soft)" } : undefined}>
                  <td className="mono sm"><a href={`/api/phieu/${r.reportId}`} target="_blank" rel="noopener">{r.reportNo}</a></td>
                  <td className="mono sm"><Link href={`/mau/${r.sampleId}`}>{r.sampleCode}</Link></td>
                  <td className="sm">{dt(r.issuedAt)}</td>
                  <td className="wrap sm">{r.changes.length ? r.changes.join(" · ") : "—"}</td>
                  <td className="sm">{r.passBefore === r.passAfter ? "Không đổi" : <b style={{ color: "var(--bad)" }}>{r.passBefore ? "Đạt" : "Không đạt"} → {r.passAfter ? "Đạt" : "Không đạt"}</b>}</td>
                </tr>
              ))}</tbody>
            </table>
          )}
        </section>
      )}
      {eqTrace && (
        <section className="card" style={{ marginBottom: 16 }}>
          <div className="card-h"><h2>Thiết bị đã dùng trong {eqTrace.sessions.length} phiên thử từ {tu}</h2></div>
          <div className="card-b sm" style={{ display: "grid", gap: 6 }}>
            <div><b>Phiếu đã phát hành ({eqTrace.reports.length}):</b> {eqTrace.reports.map((r) => <a key={r.id} className="mono" style={{ marginRight: 8 }} href={`/api/phieu/${r.id}`} target="_blank" rel="noopener">{r.no}</a>)}{!eqTrace.reports.length && "không có"}</div>
            <div><b>Mẫu chưa phát hành ({eqTrace.pending.length}):</b> {eqTrace.pending.map((s) => <Link key={s.id} className="mono" style={{ marginRight: 8 }} href={`/mau/${s.id}`}>{s.code}</Link>)}{!eqTrace.pending.length && "không có"} <span className="muted">– trả lại để thử lại bằng thiết bị khác.</span></div>
          </div>
        </section>
      )}
      {(cfgTrace || eqTrace) && u.access.permissions.has("chat_luong.bao_khong_phu_hop") && (
        <section className="card card-b">
          <ActionForm action={reportNcAction}>
            <input type="hidden" name="source" value="truy_vet" />
            <input type="hidden" name="related" value={JSON.stringify({ loai, configId: f.sai ?? null, goodId: f.dung ?? null, equipmentId: f.tb ?? null, fromDate: tu, reportNos: cfgTrace ? affected.map((r) => r.reportNo) : eqTrace?.reports.map((r) => r.no) ?? [] })} />
            <div className="field"><label htmlFor="title">Ghi sự không phù hợp</label><input id="title" name="title" className="inp" required defaultValue={cfgTrace ? `Cấu hình ${cfgTrace.bad.code} phiên bản ${cfgTrace.bad.version} có sai sót` : "Thiết bị có vấn đề"} /></div>
            <div className="field"><label htmlFor="description">Mô tả</label><textarea id="description" name="description" className="inp" required defaultValue={cfgTrace ? `Từ ${tu}: ${cfgTrace.rows.length} phiếu liên quan, ${affected.length} phiếu thay đổi khi tính lại.` : eqTrace ? `Từ ${tu}: ${eqTrace.reports.length} phiếu đã phát hành, ${eqTrace.pending.length} mẫu đang thực hiện.` : ""} /></div>
            <button type="submit" className="btn pri">Ghi & chuyển Giám đốc quyết định</button>
          </ActionForm>
        </section>
      )}
    </div>
  );
}

export default function Page(props: { searchParams: Promise<SP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
