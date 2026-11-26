import { Suspense } from "react";
import { PageLoading } from "@/components/page-loading";
import type { Metadata } from "next";
import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db/client";
import { role } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { ALL_PERMISSIONS } from "@/lib/permissions";

export const metadata: Metadata = { title: "Vai trò & phân quyền" };

async function RolesPageContent() {
  await requirePermission("he_thong.vai_tro");
  const roles = await db.query.role.findMany({ orderBy: asc(role.name), with: { permissions: true, users: true } });
  return (
    <div className="page">
      <div className="crumb">Quản trị › Vai trò &amp; phân quyền</div>
      <div className="phead">
        <div className="t"><h1>Vai trò &amp; phân quyền</h1><p>Mỗi vai trò là một tập quyền. Sửa quyền của vai trò có hiệu lực ngay cho mọi người giữ vai trò đó.</p></div>
        <div className="acts"><Link href="/quan-tri/vai-tro/moi" className="btn pri">Tạo vai trò</Link></div>
      </div>
      <section className="card tbl-wrap">
        <table>
          <thead><tr><th>Vai trò</th><th>Mô tả</th><th className="num">Số quyền</th><th className="num">Số người</th><th>Bảo mật</th><th>Loại</th></tr></thead>
          <tbody>
            {roles.map((r) => (
              <tr key={r.id}>
                <td><Link href={`/quan-tri/vai-tro/${r.id}`}>{r.name}</Link><div className="mono sm muted">{r.code}</div></td>
                <td className="wrap">{r.description}</td>
                <td className="num">{r.permissions.length} / {ALL_PERMISSIONS.length}</td>
                <td className="num">{r.users.length}</td>
                <td>{r.requires2fa ? <span className="badge warn">Bắt buộc 2 lớp</span> : <span className="muted sm">—</span>}</td>
                <td>{r.system ? <span className="badge brand">Định nghĩa sẵn</span> : <span className="badge">Tự tạo</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export default function RolesPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <RolesPageContent />
    </Suspense>
  );
}
