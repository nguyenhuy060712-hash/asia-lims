import { Suspense } from "react";
import { PageLoading } from "@/components/page-loading";
import type { Metadata } from "next";
import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db/client";
import { role } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { ActionForm } from "@/components/action-form";
import { createUserAction } from "../../actions";
import { RoleCheckboxes } from "../role-checkboxes";

export const metadata: Metadata = { title: "Thêm người dùng" };

async function NewUserPageContent() {
  await requirePermission("he_thong.nguoi_dung");
  const roles = await db.query.role.findMany({ orderBy: asc(role.name) });
  return (
    <div className="page">
      <div className="crumb"><Link href="/quan-tri/nguoi-dung">Người dùng</Link> › Thêm mới</div>
      <div className="phead"><div className="t"><h1>Thêm người dùng</h1><p>Phần mềm không cho tự đăng ký. Quản trị viên tạo tài khoản và báo mật khẩu tạm trực tiếp cho người dùng.</p></div></div>
      <section className="card" style={{ maxWidth: 820 }}>
        <div className="card-b">
          <ActionForm action={createUserAction}>
            <div className="grid g-2">
              <div className="field"><label htmlFor="name">Họ tên</label><input id="name" name="name" className="inp" required autoFocus /></div>
              <div className="field"><label htmlFor="title">Chức danh in trên phiếu</label><input id="title" name="title" className="inp" placeholder="Ví dụ: Thử nghiệm viên" /></div>
              <div className="field"><label htmlFor="email">Email đăng nhập</label><input id="email" name="email" type="email" className="inp" required /></div>
              <div className="field"><label htmlFor="password">Mật khẩu tạm</label><input id="password" name="password" type="text" className="inp mono" required minLength={10} autoComplete="off" /><span className="hint">Ít nhất 10 ký tự, có chữ và số. Người dùng nên đổi ngay sau lần đăng nhập đầu.</span></div>
            </div>
            <RoleCheckboxes roles={roles} />
            <div className="acts"><button type="submit" className="btn pri">Tạo tài khoản</button><Link href="/quan-tri/nguoi-dung" className="btn ghost">Hủy</Link></div>
          </ActionForm>
        </div>
      </section>
    </div>
  );
}

export default function NewUserPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <NewUserPageContent />
    </Suspense>
  );
}
