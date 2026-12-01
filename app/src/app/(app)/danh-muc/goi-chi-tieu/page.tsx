import { Suspense } from "react";
import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { db } from "@/db/client";
import { materialGroup, testParameter } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { packagesOf } from "@/lib/package-core";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb } from "@/components/catalog-ui";
import { savePackageAction } from "../actions";

export const metadata: Metadata = { title: "Gói chỉ tiêu" };
type Pkg = Awaited<ReturnType<typeof packagesOf>>[number];
type Param = typeof testParameter.$inferSelect;

function PackageForm({ groupNo, params, p }: { groupNo: number; params: Param[]; p?: Pkg }) {
  const k = p?.id ?? `new-${groupNo}`;
  const codes = (p?.parameterCodes as string[] | undefined) ?? [];
  return (
    <ActionForm action={savePackageAction} resetOnOk={!p}>
      <input type="hidden" name="id" value={p?.id ?? ""} />
      <input type="hidden" name="groupNo" value={groupNo} />
      <div className="field"><label htmlFor={`n-${k}`}>Tên gói</label><input id={`n-${k}`} name="name" className="inp" defaultValue={p?.name} required maxLength={80} placeholder="Gạch xây TCVN 6477 – đủ 4 chỉ tiêu" /></div>
      <div className="perm-grid" style={{ gap: 6 }}>{params.map((x) => <label key={x.id} className="check sm"><input type="checkbox" name="code" value={x.code} defaultChecked={codes.includes(x.code)} /> {x.name}</label>)}</div>
      {p && <label className="check sm"><input type="checkbox" name="active" defaultChecked={p.active} /> Đang dùng</label>}
      <div className="acts"><button type="submit" className="btn sm pri">{p ? "Lưu gói" : "Tạo gói"}</button></div>
    </ActionForm>
  );
}

/** Danh mục › Gói chỉ tiêu (Tài liệu 12 ⑥): bộ chỉ tiêu hay dùng theo nhóm vật liệu – Tiếp nhận chọn một gói thay vì tick từng chỉ tiêu */
async function Content() {
  const u = await requirePermission("danh_muc.chi_tieu.xem");
  const canEdit = u.access.permissions.has("danh_muc.chi_tieu");
  const groups = await db.select().from(materialGroup).orderBy(asc(materialGroup.no));
  const params = await db.select().from(testParameter).orderBy(asc(testParameter.seq));
  const pkgs = await packagesOf(db, undefined, false);
  return (
    <div className="page" style={{ maxWidth: 1000 }}>
      <Crumb items={[["Danh mục"], ["Gói chỉ tiêu"]]} />
      <div className="phead"><div className="t"><h1>Gói chỉ tiêu</h1><p>Bộ chỉ tiêu hay dùng cho một nhóm vật liệu hoặc một tiêu chuẩn. Khi nhận mẫu, Tiếp nhận bấm một gói là phiếu có đủ chỉ tiêu, giá theo danh mục – không phải tick từng chỉ tiêu.</p></div></div>
      <div className="grid" style={{ gap: 12 }}>
        {groups.map((g) => {
          const gp = params.filter((x) => x.groupId === g.id && x.active);
          const mine = pkgs.filter((x) => x.groupNo === g.no);
          if (!gp.length) return null;
          return (
            <section key={g.id} className="card">
              <div className="card-h"><h2>{g.no}. {g.name}</h2><span className="r sm muted">{mine.length} gói</span></div>
              <div className="card-b" style={{ display: "grid", gap: 10 }}>
                {mine.length === 0 && <span className="sm muted">Chưa có gói nào.</span>}
                {mine.map((p) => (
                  <details key={p.id}>
                    <summary style={{ cursor: "pointer" }}><b style={{ fontWeight: 500 }}>{p.name}</b> <span className="sm muted">· {(p.parameterCodes as string[]).length} chỉ tiêu{p.active ? "" : " · ngừng dùng"}</span></summary>
                    {canEdit ? <div style={{ marginTop: 8 }}><PackageForm groupNo={g.no} params={gp} p={p} /></div> : <div className="sm" style={{ marginTop: 6 }}>{gp.filter((x) => (p.parameterCodes as string[]).includes(x.code)).map((x) => x.name).join(" · ")}</div>}
                  </details>
                ))}
                {canEdit && <details><summary className="btn sm">+ Gói mới cho nhóm {g.no}</summary><div style={{ marginTop: 8 }}><PackageForm groupNo={g.no} params={gp} /></div></details>}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
