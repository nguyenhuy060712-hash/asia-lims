import { Suspense } from "react";
import { PageLoading } from "@/components/page-loading";
import type { Metadata } from "next";
import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db/client";
import { user } from "@/db/schema";
import { requirePermission } from "@/lib/dal";

export const metadata: Metadata = { title: "Người dùng" };

async function UsersPageContent() {
  await requirePermission("he_thong.nguoi_dung");
  const rows = await db.query.user.findMany({ orderBy: asc(user.name) });
  const roles = await db.query.userRole.findMany({ with: { role: { columns: { name: true } } } });
  const byUser = new Map<string, string[]>();
  for (const r of roles) byUser.set(r.userId, [...(byUser.get(r.userId) ?? []), r.role.name]);
  const active = rows.filter((r) => r.active !== false).length;

  return (
    <div className="page">
      <div className="crumb">Quản trị › Người dùng</div>
      <div className="phead">
        <div className="t"><h1>Người dùng</h1><p>{active} đang hoạt động · {rows.length - active} đã khóa. Tài khoản không xóa được, chỉ khóa – để giữ lịch sử.</p></div>
        <div className="acts"><Link href="/quan-tri/nguoi-dung/moi" className="btn pri">Thêm người dùng</Link></div>
      </div>
      <section className="card tbl-wrap">
        <table>
          <thead><tr><th>Họ tên</th><th>Email</th><th>Chức danh</th><th>Vai trò</th><th>Xác thực 2 lớp</th><th>Trạng thái</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><Link href={`/quan-tri/nguoi-dung/${r.id}`}>{r.name}</Link></td>
                <td className="mono">{r.email}</td>
                <td>{r.title || <span className="muted">—</span>}</td>
                <td className="wrap">{byUser.get(r.id)?.join(", ") ?? <span className="badge warn">Chưa có vai trò</span>}</td>
                <td>{r.twoFactorEnabled ? <span className="badge ok">✓ Đã bật</span> : <span className="badge">Chưa bật</span>}</td>
                <td>{r.active === false ? <span className="badge bad">Đã khóa</span> : <span className="badge ok">Hoạt động</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export default function UsersPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <UsersPageContent />
    </Suspense>
  );
}
