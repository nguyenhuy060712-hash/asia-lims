import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { configVersion, user, verificationItem } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { fmtDate } from "@/lib/catalog-core";
import type { FormSpec } from "@/engine/types";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb } from "@/components/catalog-ui";
import { LevelBadge } from "@/components/config-ui";
import { saveVerificationAction } from "../actions";

export const metadata: Metadata = { title: "Sổ xác minh căn cứ" };
type SP = { muc?: string };

async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePermission("cau_hinh.xem");
  const { muc } = await searchParams;
  const rows = await db.select({ v: verificationItem, who: user.name }).from(verificationItem).leftJoin(user, eq(user.id, verificationItem.verifiedBy)).orderBy(asc(verificationItem.code));
  const configs = await db.select({ code: configVersion.code, content: configVersion.content, status: configVersion.status }).from(configVersion);
  const usedBy = (code: string) => [...new Set(configs.filter((c) => (c.content as FormSpec).verification?.includes(code)).map((c) => c.code))];
  const count = (l: string) => rows.filter((r) => r.v.level === l).length;
  const canEdit = u.access.permissions.has("cau_hinh.sua_bang");
  const canDirector = u.access.permissions.has("cau_hinh.duyet");
  const sel = rows.find((r) => r.v.code === muc);

  return (
    <div className="page">
      <Crumb items={[["Cấu hình kỹ thuật", "/cau-hinh"], ["Sổ xác minh căn cứ"]]} />
      <div className="phead">
        <div className="t"><h1>Sổ xác minh căn cứ</h1><p>Mỗi công thức, mức yêu cầu, quy tắc làm tròn phải có căn cứ. Cấu hình dựa vào mục 🔴 chỉ được chạy thử, không phát hành phiếu.</p></div>
        <div className="acts"><Link className="btn" href="/cau-hinh/xac-minh/phieu">🖨 In phiếu đối chiếu</Link></div>
      </div>
      <div className="grid g-4" style={{ marginBottom: 16 }}>
        <div className="card kpi"><div className="l">🟢 Đã xác minh bản gốc</div><div className="v">{count("g")}</div></div>
        <div className="card kpi"><div className="l">🟡 Nguồn thứ cấp</div><div className="v">{count("y")}</div></div>
        <div className="card kpi"><div className="l">🔴 Chưa xác minh</div><div className="v" style={{ color: count("r") ? "var(--bad)" : undefined }}>{count("r")}</div></div>
        <div className="card kpi"><div className="l">⚫ Quyết định nội bộ</div><div className="v">{count("k")}</div></div>
      </div>
      <div className="grid g-2-1" style={{ alignItems: "start" }}>
        <section className="card tbl-wrap">
          <table>
            <thead><tr><th>Mã</th><th>Nội dung cần căn cứ</th><th>Mức</th><th>Dùng ở</th></tr></thead>
            <tbody>
              {rows.map(({ v, who }) => (
                <tr key={v.code} style={v.code === muc ? { background: "var(--brand-soft)" } : undefined}>
                  <td className="mono sm"><a href={`?muc=${v.code}`}>{v.code}</a></td>
                  <td className="wrap"><a href={`?muc=${v.code}`} style={{ fontWeight: 400, color: "inherit" }}>{v.title}</a><div className="sm muted">{v.source}{v.verifiedOn ? ` · ${who ?? ""} xác nhận ${fmtDate(v.verifiedOn)}` : ` · cần: ${v.action}`}</div></td>
                  <td><LevelBadge level={v.level} /></td>
                  <td className="sm mono">{usedBy(v.code).join(", ") || <span className="muted">—</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="card" style={{ position: "sticky", top: 16 }}>
          {!sel ? <div className="card-b muted">Chọn một mục để xem và cập nhật.</div> : (
            <>
              <div className="card-h"><h2>{sel.v.code}</h2><span className="r"><LevelBadge level={sel.v.level} /></span></div>
              <div className="card-b" style={{ display: "grid", gap: 12 }}>
                <p style={{ margin: 0 }}>{sel.v.title}</p>
                <p className="sm muted" style={{ margin: 0 }}>Việc cần làm: {sel.v.action}</p>
                {canEdit || canDirector ? (
                  <ActionForm key={sel.v.code + sel.v.level + (sel.v.evidence ?? "")} action={saveVerificationAction}>
                    <input type="hidden" name="code" value={sel.v.code} />
                    <div className="field"><label htmlFor="level">Mức xác minh</label>
                      <select id="level" name="level" className="inp" defaultValue={sel.v.level}>
                        <option value="g">🟢 Đã đối chiếu bản gốc tiêu chuẩn/văn bản</option>
                        <option value="y">🟡 Mới có nguồn thứ cấp</option>
                        <option value="r">🔴 Chưa xác minh</option>
                        <option value="k">⚫ Quyết định nội bộ (Giám đốc)</option>
                      </select>
                    </div>
                    <div className="field"><label htmlFor="source">Nguồn</label><input id="source" name="source" className="inp" defaultValue={sel.v.source} /></div>
                    <div className="field"><label htmlFor="evidence">Bằng chứng đối chiếu</label><textarea id="evidence" name="evidence" className="inp" defaultValue={sel.v.evidence ?? ""} placeholder="Ví dụ: TCVN 6355-2:2009 bản giấy lưu tủ hồ sơ QLKT, mục 5.3 – khớp công thức và quy tắc 35 %" /><span className="hint">Bắt buộc khi chuyển sang 🟢.</span></div>
                    <div className="field"><label htmlFor="vnote">Ghi chú</label><input id="vnote" name="note" className="inp" defaultValue={sel.v.note ?? ""} /></div>
                    {canDirector && sel.v.level === "k" && <label className="check"><input type="checkbox" name="confirm" defaultChecked={!!sel.v.verifiedOn} /> Giám đốc xác nhận quyết định này</label>}
                    <div className="acts"><button type="submit" className="btn pri">Lưu</button></div>
                  </ActionForm>
                ) : <p className="sm muted">Bạn chỉ có quyền xem.</p>}
                {sel.v.evidence && !canEdit && <p className="sm">Bằng chứng: {sel.v.evidence}</p>}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default function Page(props: { searchParams: Promise<SP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
