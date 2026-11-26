import { Suspense } from "react";
import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { nonconformity, user } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb, Empty } from "@/components/catalog-ui";
import { decideNcAction, reportNcAction } from "../actions";

export const metadata: Metadata = { title: "Sự không phù hợp" };
const DEC: Record<string, string> = { khong_anh_huong: "Không ảnh hưởng kết quả", ban_thay_the: "Phát hành bản thay thế", bao_khach: "Thông báo khách hàng", khac: "Khác" };
const SRC: Record<string, string> = { bao_cao: "Nội bộ báo", truy_vet: "Từ truy vết", khieu_nai: "Khiếu nại khách" };

/** S25 – Báo & xử lý sự không phù hợp (ISO/IEC 17025 mục 7.10) */
async function Content() {
  const u = await requirePermission("chat_luong.bao_khong_phu_hop");
  const rows = await db.select({ n: nonconformity, who: user.name }).from(nonconformity).leftJoin(user, eq(user.id, nonconformity.reportedBy)).orderBy(desc(nonconformity.no)).limit(200);
  const canDecide = u.access.permissions.has("ket_qua.duyet");
  return (
    <div className="page">
      <Crumb items={[["Chất lượng"], ["Sự không phù hợp"]]} />
      <div className="phead"><div className="t"><h1>Sự không phù hợp</h1><p>Mọi người báo được; Giám đốc quyết định cách xử lý. Lưu đủ để đánh giá theo ISO/IEC 17025.</p></div></div>
      <div className="grid g-2-1" style={{ alignItems: "start" }}>
        <section className="card tbl-wrap">
          {rows.length === 0 ? <Empty>Chưa có sự không phù hợp nào.</Empty> : (
            <table><thead><tr><th>Số</th><th>Nội dung</th><th>Nguồn</th><th>Xử lý</th></tr></thead>
              <tbody>{rows.map(({ n, who }) => (
                <tr key={n.id}>
                  <td className="mono">{n.no}</td>
                  <td className="wrap"><b style={{ fontWeight: 500 }}>{n.title}</b><div className="sm muted">{n.description}</div><div className="sm muted">{who} · {n.reportedAt.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</div>{Array.isArray((n.related as { reportNos?: string[] }).reportNos) && (n.related as { reportNos: string[] }).reportNos.length > 0 && <div className="sm mono">Phiếu: {(n.related as { reportNos: string[] }).reportNos.join(", ")}</div>}</td>
                  <td className="sm">{SRC[n.source] ?? n.source}</td>
                  <td className="wrap sm" style={{ minWidth: 220 }}>{n.status === "da_xu_ly" ? <><span className="badge ok">{DEC[n.decision ?? ""] ?? n.decision}</span><div>{n.action}</div></> : canDecide ? (
                    <ActionForm action={decideNcAction}>
                      <input type="hidden" name="id" value={n.id} />
                      <select name="decision" aria-label="Quyết định" className="inp" defaultValue="">{[["", "— Quyết định —"], ...Object.entries(DEC)].map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                      <input name="action" aria-label="Hành động khắc phục" className="inp" placeholder="Hành động khắc phục" />
                      <button className="btn sm pri">Ghi quyết định</button>
                    </ActionForm>
                  ) : <span className="badge warn">Chờ Giám đốc</span>}</td>
                </tr>
              ))}</tbody>
            </table>
          )}
        </section>
        <section className="card">
          <div className="card-h"><h2>Báo sự không phù hợp</h2></div>
          <div className="card-b">
            <ActionForm action={reportNcAction} resetOnOk>
              <div className="field"><label htmlFor="title">Tiêu đề</label><input id="title" name="title" className="inp" required /></div>
              <div className="field"><label htmlFor="source">Nguồn</label><select id="source" name="source" className="inp" defaultValue="bao_cao">{Object.entries(SRC).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
              <div className="field"><label htmlFor="description">Mô tả (ai, cái gì, khi nào, mẫu/phiếu nào)</label><textarea id="description" name="description" className="inp" rows={5} required /></div>
              <button type="submit" className="btn pri">Gửi</button>
            </ActionForm>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
