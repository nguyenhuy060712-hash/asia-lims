import { Suspense } from "react";
import type { Metadata } from "next";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { customer, materialGroup } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { todayVN } from "@/lib/catalog-core";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb } from "@/components/catalog-ui";
import { createBatchAction } from "../actions";

export const metadata: Metadata = { title: "Nhận cùng đợt" };

/** M11 – Nhận cùng đợt: chọn khách/công trình → tick các nhóm vật liệu → tạo các phiếu nháp cùng một mã đợt */
async function Content() {
  await requirePermission("tiep_nhan.tao");
  const customers = await db.select({ id: customer.id, name: customer.name, code: customer.code }).from(customer).where(eq(customer.active, true)).orderBy(asc(customer.name));
  const groups = await db.select().from(materialGroup).orderBy(asc(materialGroup.no));
  return (
    <div className="page" style={{ maxWidth: 880 }}>
      <Crumb items={[["Phiếu yêu cầu", "/tiep-nhan"], ["Nhận cùng đợt"]]} />
      <div className="phead"><div className="t"><h1>Nhận cùng đợt</h1><p>Khách gửi nhiều loại vật liệu một lần (ví dụ gạch + cát + đá): phần mềm tạo mỗi nhóm một phiếu yêu cầu (đúng mẫu in của nhóm), cùng một mã đợt. Sau đó khai mẫu từng phiếu, bấm <b>Nhận mẫu tất cả</b>, thu tiền và trả kết quả gộp theo đợt.</p></div></div>
      <section className="card card-b">
        {customers.length === 0 ? <p className="muted">Chưa có khách hàng – thêm ở Danh mục › Khách hàng.</p> : (
          <ActionForm action={createBatchAction}>
            <div className="grid g-2">
              <div className="field"><label htmlFor="customerId">Khách hàng</label>
                <select id="customerId" name="customerId" className="inp" required defaultValue=""><option value="" disabled>— Chọn khách —</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}</select></div>
              <div className="field"><label htmlFor="project">Công trình</label><input id="project" name="project" className="inp" placeholder="Nhà ở xã hội Kiến Hưng" /></div>
              <div className="field"><label htmlFor="receivedOn">Ngày nhận mẫu</label><input id="receivedOn" name="receivedOn" type="date" className="inp" defaultValue={todayVN()} required /></div>
              <div className="field"><label htmlFor="channel">Kênh nhận</label>
                <select id="channel" name="channel" className="inp" defaultValue="truc_tiep"><option value="truc_tiep">Trực tiếp tại phòng</option><option value="email">Email</option><option value="phan_mem">Phần mềm</option><option value="grab">Grab / giao nhận</option></select></div>
              <div className="field"><label htmlFor="purpose">Mục đích thử (để trống = theo khách)</label><input id="purpose" name="purpose" className="inp" /></div>
            </div>
            <fieldset className="field" style={{ border: 0, padding: 0 }}>
              <legend style={{ fontWeight: 600, marginBottom: 6 }}>Các nhóm vật liệu khách gửi (mỗi nhóm một phiếu)</legend>
              <div className="perm-grid">{groups.map((g) => <label key={g.id} className="check"><input type="checkbox" name="groupNo" value={g.no} /> {g.no}. {g.name}</label>)}</div>
            </fieldset>
            <div className="acts"><button type="submit" className="btn pri" data-primary>Tạo đợt nhận</button></div>
          </ActionForm>
        )}
      </section>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
