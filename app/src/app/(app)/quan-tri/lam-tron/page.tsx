import { Suspense } from "react";
import type { Metadata } from "next";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { fullProcessGrant, materialGroup, user } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { getAccess } from "@/lib/rbac-core";
import { fmtDate } from "@/lib/catalog-core";
import { todayVN } from "@/lib/lab-core";
import { grantActive } from "@/lib/workflow-core";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb } from "@/components/catalog-ui";
import { grantAction, revokeGrantAction } from "../../ket-qua/workflow-actions";

export const metadata: Metadata = { title: "Làm trọn quy trình" };

/**
 * M16 – Giám đốc cấp quyền "Làm trọn quy trình" cho TỪNG NGƯỜI (Tài liệu 09 mục 6.9.3): phạm vi nhóm vật liệu, thời hạn, lý do.
 * Chỉ cấp cho người có đồng thời quyền thử, kiểm và duyệt. Cấp, thu hồi đều ghi nhật ký.
 */
async function Content() {
  await requirePermission("ket_qua.cap_lam_tron");
  const today = todayVN();
  const users = await db.select({ id: user.id, name: user.name, email: user.email, active: user.active }).from(user).orderBy(asc(user.name));
  const eligible = [];
  for (const x of users) {
    if (x.active === false) continue;
    const p = (await getAccess(db, x.id)).permissions;
    if (p.has("thu_nghiem.nhap") && p.has("ket_qua.soat_xet") && p.has("ket_qua.duyet")) eligible.push(x);
  }
  const grants = await db.select({ g: fullProcessGrant, name: user.name }).from(fullProcessGrant).innerJoin(user, eq(user.id, fullProcessGrant.userId)).orderBy(desc(fullProcessGrant.createdAt));
  const groups = await db.select().from(materialGroup).orderBy(asc(materialGroup.no));
  const gname = (n: number) => groups.find((g) => g.no === n)?.name ?? `Nhóm ${n}`;
  return (
    <div className="page" style={{ maxWidth: 1000 }}>
      <Crumb items={[["Quản trị"], ["Làm trọn quy trình"]]} />
      <div className="phead"><div className="t"><h1>Quyền “Làm trọn quy trình”</h1><p>Cho một người tự kiểm và tự phát hành khi không có người thứ hai (bắt buộc tick 3 ô tự kiểm, chờ tối thiểu, phiếu vào hậu kiểm). Không bỏ qua được các chốt kỹ thuật. Ghi rõ trong sổ tay chất lượng ai được cấp, phạm vi, cách hậu kiểm.</p></div></div>
      <section className="card">
        <div className="card-h"><h2>Đang và đã cấp</h2></div>
        <div className="tbl-wrap"><table>
          <thead><tr><th>Người</th><th>Phạm vi</th><th>Thời hạn</th><th>Lý do</th><th>Trạng thái</th><th></th></tr></thead>
          <tbody>
            {grants.map(({ g, name }) => (
              <tr key={g.id}>
                <td>{name}</td>
                <td className="wrap sm">{g.groupNos ? (g.groupNos as number[]).map(gname).join(", ") : "Mọi nhóm vật liệu"}</td>
                <td className="sm">{fmtDate(g.fromOn)} → {g.toOn ? fmtDate(g.toOn) : "không thời hạn"}</td>
                <td className="wrap sm">{g.reason}{g.revokeReason && <div className="muted">Thu hồi: {g.revokeReason}</div>}</td>
                <td>{g.revokedAt ? <span className="badge">Đã thu hồi</span> : grantActive(g, today) ? <span className="badge ok">Hiệu lực</span> : <span className="badge warn">Hết hạn / chưa tới</span>}</td>
                <td>{!g.revokedAt && (
                  <ActionForm action={revokeGrantAction} className="acts">
                    <input type="hidden" name="grantId" value={g.id} />
                    <input name="reason" className="inp" aria-label="Lý do thu hồi" placeholder="Lý do thu hồi" required style={{ width: 160, height: 32 }} />
                    <button className="btn sm">Thu hồi</button>
                  </ActionForm>
                )}</td>
              </tr>
            ))}
            {grants.length === 0 && <tr><td colSpan={6} className="muted">Chưa cấp cho ai.</td></tr>}
          </tbody>
        </table></div>
      </section>
      <section className="card">
        <div className="card-h"><h2>Cấp mới</h2><span className="r sm muted">chỉ người có đồng thời quyền nhập số liệu, kiểm và duyệt</span></div>
        <ActionForm action={grantAction}>
          <div className="card-b" style={{ display: "grid", gap: 12 }}>
            <div className="field"><label htmlFor="uid">Người được cấp</label>
              <select id="uid" name="userId" className="inp" required>{eligible.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.email})</option>)}</select>
              {eligible.length === 0 && <span className="hint">Chưa ai đủ 3 quyền – gán vai trò (ví dụ Trưởng phòng + Giám đốc) trước.</span>}
            </div>
            <label className="check"><input type="checkbox" name="allGroups" defaultChecked /> Mọi nhóm vật liệu</label>
            <details><summary className="sm" style={{ cursor: "pointer" }}>Hoặc chỉ một số nhóm (bỏ tick “Mọi nhóm” ở trên)</summary>
              <div className="perm-grid" style={{ gap: 6 }}>{groups.map((g) => <label key={g.no} className="check sm"><input type="checkbox" name="groupNo" value={g.no} /> {g.no}. {g.name}</label>)}</div>
            </details>
            <div className="grid g-2" style={{ gap: 12 }}>
              <div className="field"><label htmlFor="from">Từ ngày</label><input id="from" name="fromOn" type="date" className="inp" defaultValue={today} required /></div>
              <div className="field"><label htmlFor="to">Đến ngày (để trống = không thời hạn)</label><input id="to" name="toOn" type="date" className="inp" /></div>
            </div>
            <div className="field"><label htmlFor="why">Lý do</label><input id="why" name="reason" className="inp" required placeholder="Phòng chỉ còn một người buổi chiều" /></div>
            <div className="acts"><button type="submit" className="btn pri">Cấp quyền</button></div>
          </div>
        </ActionForm>
      </section>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
