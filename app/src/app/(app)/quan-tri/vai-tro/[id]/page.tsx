import { Suspense } from "react";
import { PageLoading } from "@/components/page-loading";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db/client";
import { requirePermission } from "@/lib/dal";
import { getRole } from "@/lib/admin-core";
import { ActionForm } from "@/components/action-form";
import { deleteRoleAction } from "../../actions";
import { RoleForm } from "../role-form";

export const metadata: Metadata = { title: "Vai trò" };

async function RoleDetailContent({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ moi?: string }> }) {
  await requirePermission("he_thong.vai_tro");
  const { id } = await params;
  const isNew = (await searchParams).moi === "1";
  const r = await getRole(db, id);
  if (!r) notFound();
  const holders = await db.query.userRole.findMany({ where: (t, { eq }) => eq(t.roleId, id), with: { user: { columns: { id: true, name: true } } } });

  return (
    <div className="page">
      <div className="crumb"><Link href="/quan-tri/vai-tro">Vai trò &amp; phân quyền</Link> › {r.name}</div>
      <div className="phead">
        <div className="t"><h1>{r.name}</h1><p>{r.permissions.length} quyền · {holders.length} người đang giữ</p></div>
        <div className="acts">{r.system ? <span className="badge brand">Định nghĩa sẵn</span> : <span className="badge">Tự tạo</span>}</div>
      </div>
      {isNew && <div className="banner ok"><div>Đã tạo vai trò. Gán cho người dùng ở màn hình <Link href="/quan-tri/nguoi-dung">Người dùng</Link>.</div></div>}
      <section className="card" style={{ marginBottom: 16 }}>
        <div className="card-b">
          <RoleForm r={{ id: r.id, code: r.code, name: r.name, description: r.description, requires2fa: r.requires2fa, system: r.system, perms: r.permissions.map((p) => p.permission) }} />
        </div>
      </section>
      <div className="grid g-2" style={{ alignItems: "start" }}>
        <section className="card">
          <div className="card-h"><h2>Người đang giữ vai trò</h2></div>
          <div className="card-b" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {holders.length === 0 ? <span className="muted">Chưa có ai.</span> : holders.map((h) => <Link key={h.user.id} className="badge brand" href={`/quan-tri/nguoi-dung/${h.user.id}`}>{h.user.name}</Link>)}
          </div>
        </section>
        {!r.system && (
          <section className="card">
            <div className="card-h"><h2>Xóa vai trò</h2></div>
            <div className="card-b">
              <ActionForm action={deleteRoleAction}>
                <input type="hidden" name="id" value={r.id} />
                <p className="muted" style={{ margin: 0 }}>Chỉ xóa được khi không còn ai giữ và chưa từng được ủy quyền.</p>
                <div className="acts"><button type="submit" className="btn danger">Xóa vai trò {r.name}</button></div>
              </ActionForm>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default function RoleDetail(props: Parameters<typeof RoleDetailContent>[0]) {
  return (
    <Suspense fallback={<PageLoading />}>
      <RoleDetailContent {...props} />
    </Suspense>
  );
}
