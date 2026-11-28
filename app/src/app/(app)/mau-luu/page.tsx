import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, eq, inArray, isNull } from "drizzle-orm";
import { db } from "@/db/client";
import { request, sample } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { fmtDate, todayVN } from "@/lib/catalog-core";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { StepTabs } from "@/components/step-tabs";
import { Crumb, Empty } from "@/components/catalog-ui";
import { retainAction } from "../ket-qua/actions";

export const metadata: Metadata = { title: "Mẫu lưu" };

/** S13 – Mẫu lưu: vị trí, hạn lưu (theo khách, mặc định 30 ngày kể từ phát hành), hủy mẫu khi đến hạn */
async function Content() {
  const u = await requirePermission("tiep_nhan.tao");
  const rows = await db.select({ s: sample, no: request.no }).from(sample).innerJoin(request, eq(request.id, sample.requestId))
    .where(and(inArray(sample.status, ["da_phat_hanh", "da_tra"]), isNull(sample.disposedAt))).orderBy(asc(sample.retainUntil));
  const today = todayVN();
  const due = rows.filter((r) => r.s.retainUntil && r.s.retainUntil <= today);
  return (
    <div className="page">
      <Crumb items={[["Trả kết quả và thu tiền"], ["Mẫu lưu"]]} />
      <div className="phead"><div className="t"><h1>Mẫu lưu · {rows.length}</h1><p>{due.length ? `${due.length} mẫu đã đến hạn hủy.` : "Không có mẫu đến hạn hủy."} Hạn lưu tính từ ngày phát hành phiếu theo cài đặt từng khách (V20 – Giám đốc duyệt).</p></div></div>
      <StepTabs step="tra" current="/mau-luu" access={u.access} />
      <section className="card tbl-wrap">
        {rows.length === 0 ? <Empty>Chưa có mẫu lưu.</Empty> : (
          <table>
            <thead><tr><th>Mã mẫu</th><th>Tên mẫu</th><th>Hạn lưu</th><th>Vị trí</th><th>Hủy mẫu</th></tr></thead>
            <tbody>{rows.map(({ s, no }) => (
              <tr key={s.id}>
                <td className="mono sm"><Link href={`/mau/${s.id}`}>{s.code}</Link><div className="muted">{no}</div></td>
                <td className="wrap sm">{s.nameRaw}</td>
                <td className="sm">{s.retainUntil && s.retainUntil <= today ? <span className="badge warn">Đến hạn {fmtDate(s.retainUntil)}</span> : fmtDate(s.retainUntil)}</td>
                <td><ActionForm action={retainAction} className="acts"><input type="hidden" name="sampleId" value={s.id} /><input type="hidden" name="op" value="location" /><input name="location" aria-label={`Vị trí lưu ${s.code}`} className="inp" style={{ width: 150, height: 32 }} defaultValue={s.retainLocation ?? ""} placeholder="Kệ A2-3" /><button className="btn sm">Lưu</button></ActionForm></td>
                <td><ActionForm action={retainAction} className="acts"><input type="hidden" name="sampleId" value={s.id} /><input type="hidden" name="op" value="dispose" />{!(s.retainUntil && s.retainUntil <= today) && <label className="check sm"><input type="checkbox" name="early" /> trước hạn</label>}<button className="btn sm">Đã hủy mẫu</button></ActionForm></td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </section>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
