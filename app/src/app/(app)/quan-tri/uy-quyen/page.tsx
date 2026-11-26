import { Suspense } from "react";
import { PageLoading } from "@/components/page-loading";
import type { Metadata } from "next";
import { asc, desc } from "drizzle-orm";
import { db } from "@/db/client";
import { delegation, role, user } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { ActionForm } from "@/components/action-form";
import { createDelegationAction, revokeDelegationAction } from "../actions";

export const metadata: Metadata = { title: "Ủy quyền" };

const fmt = (d: Date) => d.toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" });
const local = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

async function DelegationsPageContent() {
  await requirePermission("he_thong.uy_quyen");
  const users = await db.query.user.findMany({ orderBy: asc(user.name), columns: { id: true, name: true, active: true } });
  const roles = await db.query.role.findMany({ orderBy: asc(role.name), columns: { id: true, name: true } });
  const list = await db.query.delegation.findMany({ orderBy: desc(delegation.createdAt), with: { from: { columns: { name: true } }, to: { columns: { name: true } }, role: { columns: { name: true } } }, limit: 100 });
  const now = new Date();
  const status = (d: (typeof list)[number]) =>
    d.revokedAt ? <span className="badge">Đã thu hồi</span> : d.endsAt <= now ? <span className="badge">Hết hạn</span> : d.startsAt > now ? <span className="badge info">Sắp hiệu lực</span> : <span className="badge ok">Đang hiệu lực</span>;
  const start = new Date(now); start.setMinutes(0, 0, 0);
  const end = new Date(start.getTime() + 7 * 86400000);

  return (
    <div className="page">
      <div className="crumb">Quản trị › Ủy quyền</div>
      <div className="phead"><div className="t"><h1>Ủy quyền</h1><p>Giao tạm một vai trò cho người khác trong khoảng thời gian (ví dụ Giám đốc đi công tác). Phiếu duyệt theo ủy quyền sẽ in &ldquo;KT. Giám đốc&rdquo;.</p></div></div>
      <div className="grid g-1-2" style={{ alignItems: "start" }}>
        <section className="card">
          <div className="card-h"><h2>Tạo ủy quyền</h2></div>
          <div className="card-b">
            <ActionForm action={createDelegationAction} resetOnOk>
              <div className="field"><label htmlFor="from">Người ủy quyền</label><select id="from" name="from" className="inp" required>{users.filter((u) => u.active !== false).map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
              <div className="field"><label htmlFor="role">Vai trò giao</label><select id="role" name="role" className="inp" required>{roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select><span className="hint">Người ủy quyền phải đang giữ vai trò này.</span></div>
              <div className="field"><label htmlFor="to">Người nhận ủy quyền</label><select id="to" name="to" className="inp" required>{users.filter((u) => u.active !== false).map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
              <div className="grid g-2" style={{ gap: 10 }}>
                <div className="field"><label htmlFor="start">Từ</label><input id="start" name="start" type="datetime-local" className="inp" defaultValue={local(start)} required /></div>
                <div className="field"><label htmlFor="end">Đến</label><input id="end" name="end" type="datetime-local" className="inp" defaultValue={local(end)} required /></div>
              </div>
              <div className="field"><label htmlFor="reason">Lý do</label><input id="reason" name="reason" className="inp" placeholder="Ví dụ: Giám đốc công tác Đà Nẵng" required /></div>
              <div className="acts"><button type="submit" className="btn pri">Tạo ủy quyền</button></div>
            </ActionForm>
          </div>
        </section>
        <section className="card tbl-wrap">
          <table>
            <thead><tr><th>Từ → Đến</th><th>Vai trò</th><th>Thời gian</th><th>Lý do</th><th>Trạng thái</th><th></th></tr></thead>
            <tbody>
              {list.length === 0 && <tr><td colSpan={6} className="muted">Chưa có ủy quyền nào.</td></tr>}
              {list.map((d) => (
                <tr key={d.id}>
                  <td>{d.from.name} → <b style={{ fontWeight: 500 }}>{d.to.name}</b></td>
                  <td>{d.role.name}</td>
                  <td className="sm mono">{fmt(d.startsAt)} – {fmt(d.endsAt)}</td>
                  <td className="wrap">{d.reason}</td>
                  <td>{status(d)}</td>
                  <td>{!d.revokedAt && d.endsAt > now && (
                    <ActionForm action={revokeDelegationAction} className="acts"><input type="hidden" name="id" value={d.id} /><button type="submit" className="btn ghost sm">Thu hồi</button></ActionForm>
                  )}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}

export default function DelegationsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <DelegationsPageContent />
    </Suspense>
  );
}
