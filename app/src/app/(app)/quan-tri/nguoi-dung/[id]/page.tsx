import { Suspense } from "react";
import { PageLoading } from "@/components/page-loading";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { auditLog, role, user, userRole } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { getAccess } from "@/lib/rbac-core";
import { ActionForm } from "@/components/action-form";
import { resetPasswordAction, setActiveAction, updateUserAction } from "../../actions";
import { RoleCheckboxes } from "../role-checkboxes";
import { actionLabel } from "@/lib/audit-labels";
import { staffCertificate } from "@/db/schema";
import { fmtDate, todayVN } from "@/lib/catalog-core";
import { addCertificateAction, deleteCertificateAction } from "../../../danh-muc/actions";

export const metadata: Metadata = { title: "Người dùng" };

async function UserDetailContent({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ moi?: string }> }) {
  const me = await requirePermission("he_thong.nguoi_dung");
  const { id } = await params;
  const isNew = (await searchParams).moi === "1";
  const u = await db.query.user.findFirst({ where: eq(user.id, id) });
  if (!u) notFound();
  const roles = await db.query.role.findMany({ orderBy: asc(role.name) });
  const mine = await db.select({ id: userRole.roleId }).from(userRole).where(eq(userRole.userId, id));
  const access = await getAccess(db, id);
  const certs = await db.select().from(staffCertificate).where(eq(staffCertificate.userId, id)).orderBy(asc(staffCertificate.field));
  const today = todayVN();
  const logs = await db.select().from(auditLog).where(and(eq(auditLog.entityId, id))).orderBy(desc(auditLog.at)).limit(10);
  const self = me.id === id;

  return (
    <div className="page">
      <div className="crumb"><Link href="/quan-tri/nguoi-dung">Người dùng</Link> › {u.name}</div>
      <div className="phead">
        <div className="t"><h1>{u.name}</h1><p className="mono">{u.email}</p></div>
        <div className="acts">
          {u.active === false ? <span className="badge bad">Đã khóa</span> : <span className="badge ok">Hoạt động</span>}
          {u.twoFactorEnabled ? <span className="badge ok">✓ 2 lớp</span> : <span className="badge">Chưa bật 2 lớp</span>}
        </div>
      </div>
      {isNew && <div className="banner ok"><div><b>Đã tạo tài khoản.</b> Báo email và mật khẩu tạm trực tiếp cho người dùng (không gửi qua nhóm chat chung).</div></div>}
      {access.requires2fa && !u.twoFactorEnabled && <div className="banner warn"><div>Vai trò của người này bắt buộc xác thực 2 lớp. Lần đăng nhập tới họ sẽ được yêu cầu bật trước khi dùng phần mềm.</div></div>}

      <div className="grid g-2" style={{ alignItems: "start" }}>
        <section className="card">
          <div className="card-h"><h2>Thông tin &amp; vai trò</h2></div>
          <div className="card-b">
            <ActionForm action={updateUserAction}>
              <input type="hidden" name="id" value={u.id} />
              <div className="grid g-2">
                <div className="field"><label htmlFor="name">Họ tên</label><input id="name" name="name" className="inp" defaultValue={u.name} required /></div>
                <div className="field"><label htmlFor="title">Chức danh in trên phiếu</label><input id="title" name="title" className="inp" defaultValue={u.title ?? ""} /></div>
              </div>
              <RoleCheckboxes roles={roles} selected={mine.map((m) => m.id)} />
              <div className="acts"><button type="submit" className="btn pri">Lưu thay đổi</button></div>
            </ActionForm>
          </div>
        </section>

        <div className="grid" style={{ alignContent: "start" }}>
          <section className="card">
            <div className="card-h"><h2>Quyền hiệu lực</h2><span className="r sm muted">{access.permissions.size} quyền</span></div>
            <div className="card-b sm" style={{ display: "grid", gap: 6 }}>
              {access.roles.length === 0 && <span className="muted">Chưa có vai trò nào.</span>}
              {access.roles.map((r, i) => (
                <div key={i}>{r.name} {r.via === "uy_quyen" ? <span className="badge info">Ủy quyền từ {r.fromName} đến {r.until?.toLocaleString("vi-VN")}</span> : <span className="badge">Trực tiếp</span>}</div>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="card-h"><h2>Đặt lại mật khẩu</h2></div>
            <div className="card-b">
              <ActionForm action={resetPasswordAction} resetOnOk>
                <input type="hidden" name="id" value={u.id} />
                <div className="field"><label htmlFor="password">Mật khẩu tạm mới</label><input id="password" name="password" className="inp mono" minLength={10} required autoComplete="off" /></div>
                <div className="acts"><button type="submit" className="btn">Đặt mật khẩu mới</button></div>
              </ActionForm>
            </div>
          </section>

          <section className="card">
            <div className="card-h"><h2>{u.active === false ? "Mở khóa tài khoản" : "Khóa tài khoản"}</h2></div>
            <div className="card-b">
              {self ? <p className="muted" style={{ margin: 0 }}>Bạn không thể tự khóa tài khoản của mình.</p> : (
                <ActionForm action={setActiveAction}>
                  <input type="hidden" name="id" value={u.id} />
                  <input type="hidden" name="active" value={u.active === false ? "1" : "0"} />
                  {u.active !== false && <div className="field"><label htmlFor="reason">Lý do khóa</label><input id="reason" name="reason" className="inp" placeholder="Ví dụ: nghỉ việc từ 01/12/2026" required /></div>}
                  <div className="acts"><button type="submit" className={u.active === false ? "btn" : "btn danger"}>{u.active === false ? "Mở khóa" : "Khóa tài khoản"}</button></div>
                </ActionForm>
              )}
            </div>
          </section>
        </div>
      </div>

      <section className="card" style={{ marginTop: 16 }}>
        <div className="card-h"><h2>Chứng chỉ / năng lực thử nghiệm</h2><span className="r sm muted">Dùng để kiểm tra năng lực khi phân công (Tài liệu 03, mục 7.3)</span></div>
        <div className="tbl-wrap"><table>
          <thead><tr><th>Lĩnh vực</th><th>Số chứng chỉ</th><th>Nơi cấp</th><th>Ngày cấp</th><th>Hết hạn</th><th></th></tr></thead>
          <tbody>
            {certs.length === 0 && <tr><td colSpan={6} className="muted">Chưa có chứng chỉ.</td></tr>}
            {certs.map((c) => {
              const expired = c.expiresOn && c.expiresOn < today;
              return (
                <tr key={c.id}>
                  <td className="wrap">{c.field}</td><td className="mono sm">{c.certificateNo ?? "—"}</td><td>{c.issuer ?? "—"}</td>
                  <td className="mono sm">{fmtDate(c.issuedOn)}</td>
                  <td>{c.expiresOn ? <span className={`badge ${expired ? "bad" : "ok"}`}>{fmtDate(c.expiresOn)}{expired ? " · hết hạn" : ""}</span> : <span className="muted">Không thời hạn</span>}</td>
                  <td><ActionForm action={deleteCertificateAction} className="acts"><input type="hidden" name="id" value={c.id} /><button className="btn ghost sm" type="submit">Xóa</button></ActionForm></td>
                </tr>
              );
            })}
          </tbody>
        </table></div>
        <div className="card-b" style={{ borderTop: "1px solid var(--line)" }}>
          <ActionForm action={addCertificateAction} className="acts" resetOnOk>
            <input type="hidden" name="userId" value={u.id} />
            <div className="field" style={{ flex: 2, minWidth: 220 }}><label htmlFor="cf">Lĩnh vực</label><input id="cf" name="field" className="inp" placeholder="Thí nghiệm vật liệu xây dựng – gạch, cốt liệu" required /></div>
            <div className="field"><label htmlFor="cn">Số chứng chỉ</label><input id="cn" name="certificateNo" className="inp mono" /></div>
            <div className="field"><label htmlFor="ci">Nơi cấp</label><input id="ci" name="issuer" className="inp" /></div>
            <div className="field"><label htmlFor="cd1">Ngày cấp</label><input id="cd1" name="issuedOn" type="date" className="inp" /></div>
            <div className="field"><label htmlFor="cd2">Hết hạn</label><input id="cd2" name="expiresOn" type="date" className="inp" /></div>
            <button type="submit" className="btn" style={{ alignSelf: "flex-end" }}>Thêm chứng chỉ</button>
          </ActionForm>
        </div>
      </section>

      {me.access.permissions.has("ket_qua.cap_lam_tron") && (
        <section className="card" style={{ marginTop: 16 }}>
          <div className="card-h"><h2>Quyền “Làm trọn quy trình”</h2><Link className="r btn ghost sm" href="/quan-tri/lam-tron">Cấp / thu hồi</Link></div>
          <div className="card-b sm">{access.permissions.has("thu_nghiem.nhap") && access.permissions.has("ket_qua.soat_xet") && access.permissions.has("ket_qua.duyet") ? "Người này đủ 3 quyền thử, kiểm, duyệt – có thể được cấp quyền tự kiểm và tự phát hành." : "Chưa đủ 3 quyền thử, kiểm, duyệt – chưa cấp được."}</div>
        </section>
      )}
      <section className="card" style={{ marginTop: 16 }}>
        <div className="card-h"><h2>Lịch sử gần đây</h2><Link className="r btn ghost sm" href={`/quan-tri/nhat-ky?q=${u.id}`}>Xem tất cả</Link></div>
        <div className="tbl-wrap"><table><tbody>
          {logs.length === 0 && <tr><td className="muted">Chưa có sự kiện.</td></tr>}
          {logs.map((l) => <tr key={l.id}><td className="mono sm" style={{ width: 170 }}>{l.at.toLocaleString("vi-VN")}</td><td>{actionLabel(l.action)}</td><td className="muted">{l.actorName}</td></tr>)}
        </tbody></table></div>
      </section>
    </div>
  );
}

export default function UserDetail(props: Parameters<typeof UserDetailContent>[0]) {
  return (
    <Suspense fallback={<PageLoading />}>
      <UserDetailContent {...props} />
    </Suspense>
  );
}
