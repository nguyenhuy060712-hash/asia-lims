import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { assignment, testParameter } from "@/db/schema";
import type { CurrentUser } from "@/lib/dal";
import { dueOf, stageStatus, todayVN, workOrder } from "@/lib/lab-core";
import { fmtDate } from "@/lib/catalog-core";
import { ActionForm } from "@/components/action-form";
import { Drawer, TaskTag } from "@/components/workbench-ui";
import { stageAction, startBatchAction } from "../../phien-thu/actions";

const lc = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
type St = { name: string; hours?: number; days?: number; startedAt?: string | null; doneAt?: string | null };

/**
 * D07 – Quét QR tem: mở thẳng mẫu, khung bên hiện các việc còn mở của mẫu (tới hạn trước) và NÚT ĐÚNG BƯỚC:
 * Bắt đầu/Kết thúc chuẩn bị · Nhập kết quả · Kiểm · Duyệt phát hành. Quyền vẫn kiểm ở máy chủ khi bấm.
 */
export async function ScanDrawer({ sampleId, requestId, code, u, closeHref }: { sampleId: string; requestId: string; code: string; u: CurrentUser; closeHref: string }) {
  const has = (p: Parameters<typeof u.access.permissions.has>[0]) => u.access.permissions.has(p);
  const rows = await db.select({ a: assignment, name: testParameter.name }).from(assignment).innerJoin(testParameter, eq(testParameter.id, assignment.parameterId)).where(eq(assignment.sampleId, sampleId)).orderBy(asc(testParameter.name));
  const open = rows.filter((r) => ["cho_chuan_bi", "dang_chuan_bi", "den_han", "da_nhap", "da_soat_xet", "cho_gui", "da_gui"].includes(r.a.status));
  const today = todayVN();
  const ordered = workOrder(open.map((r) => ({ ...r.a, name: r.name })), today);
  return (
    <Drawer closeHref={closeHref} title={`Đã quét tem ${code}`} sub={ordered.length ? `${ordered.length} việc còn mở – việc tới hạn ở trên cùng` : "Mẫu không còn việc nào đang mở."}>
      {ordered.map((a) => {
        const st = stageStatus(a.stages as St[]);
        const m4 = `/tiep-nhan/${requestId}?the=tien-do&viec=${a.id}`;
        let action: React.ReactNode = <Link href={m4} className="btn sm">Mở việc</Link>;
        if (a.pause) action = <Link href={m4} className="btn sm">Xem tạm dừng</Link>;
        else if (a.outsourced || a.status === "cho_gui" || a.status === "da_gui") action = <Link href="/thau-phu" className="btn sm">Thuê ngoài</Link>;
        else if (a.status === "cho_chuan_bi" && has("thu_nghiem.nhap") && st.kind === "cho") action = <ActionForm action={stageAction} className="acts"><input type="hidden" name="assignmentId" value={a.id} /><input type="hidden" name="op" value="start" /><button className="btn pri sm">Bắt đầu {lc(st.name)}</button></ActionForm>;
        else if (a.status === "dang_chuan_bi" && has("thu_nghiem.nhap") && st.kind === "dang") action = (
          <ActionForm action={stageAction} className="acts">
            <input type="hidden" name="assignmentId" value={a.id} /><input type="hidden" name="op" value="finish" />
            {!st.ready && <input name="reason" className="inp" aria-label="Lý do kết thúc sớm" placeholder="Lý do kết thúc sớm (in là sai lệch)" style={{ height: 34 }} />}
            <button className="btn pri sm">Kết thúc {lc(st.name)}</button>
          </ActionForm>
        );
        else if (a.status === "den_han" && has("thu_nghiem.nhap")) action = <ActionForm action={startBatchAction} className="acts"><input type="hidden" name="assignmentId" value={a.id} /><button className="btn pri sm">Nhập kết quả</button></ActionForm>;
        else if (a.status === "da_nhap" && has("ket_qua.soat_xet")) action = <Link href={`/soat-xet?chi=${sampleId}`} className="btn pri sm">Kiểm</Link>;
        else if (a.status === "da_soat_xet" && has("ket_qua.duyet")) action = <Link href={`/duyet?phieu=${requestId}`} className="btn pri sm">Duyệt phát hành</Link>;
        return (
          <section key={a.id} className="card card-b" style={{ display: "grid", gap: 6 }}>
            <div className="acts" style={{ justifyContent: "space-between" }}><b>{a.name}</b><TaskTag a={a} today={today} /></div>
            <span className="sm muted">{dueOf(a) ? `Hạn ${fmtDate(dueOf(a))}` : ""}{st.kind === "dang" && st.endsAt ? ` · ${st.name} xong lúc ${`${st.endsAt.toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit" })} ${fmtDate(new Date(st.endsAt.getTime() + 7 * 3600_000).toISOString().slice(0, 10))}`}` : ""}</span>
            <div>{action}</div>
          </section>
        );
      })}
    </Drawer>
  );
}
