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
import { createRequestAction } from "../actions";

export const metadata: Metadata = { title: "Phiếu yêu cầu mới" };

async function Content() {
  await requirePermission("tiep_nhan.tao");
  const customers = await db.select({ id: customer.id, name: customer.name, code: customer.code }).from(customer).where(eq(customer.active, true)).orderBy(asc(customer.name));
  const groups = await db.select().from(materialGroup).orderBy(asc(materialGroup.no));
  return (
    <div className="page" style={{ maxWidth: 880 }}>
      <Crumb items={[["Phiếu yêu cầu", "/tiep-nhan"], ["Phiếu mới"]]} />
      <div className="phead"><div className="t"><h1>Phiếu yêu cầu mới</h1><p>Chọn khách – phần mềm tự điền mục đích, có in kết luận hay không, câu ghi chú in theo cài đặt của khách.</p></div></div>
      <section className="card card-b">
        {customers.length === 0 ? <p className="muted">Chưa có khách hàng – thêm ở Danh mục › Khách hàng.</p> : (
          <ActionForm action={createRequestAction}>
            <div className="grid g-2">
              <div className="field"><label htmlFor="customerId">Khách hàng</label>
                <select id="customerId" name="customerId" className="inp" required defaultValue=""><option value="" disabled>— Chọn khách —</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}</select></div>
              <div className="field"><label htmlFor="groupNo">Nhóm vật liệu</label>
                <select id="groupNo" name="groupNo" className="inp" required defaultValue=""><option value="" disabled>— Chọn nhóm —</option>{groups.map((g) => <option key={g.id} value={g.no}>{g.no}. {g.name}</option>)}</select>
                <span className="hint">Mỗi phiếu một nhóm vật liệu (mẫu in khác nhau theo nhóm).</span></div>
              <div className="field"><label htmlFor="receivedOn">Ngày nhận mẫu</label><input id="receivedOn" name="receivedOn" type="date" className="inp" defaultValue={todayVN()} required /></div>
              <div className="field"><label htmlFor="channel">Kênh nhận</label>
                <select id="channel" name="channel" className="inp" defaultValue="email"><option value="email">Email</option><option value="phan_mem">Phần mềm</option><option value="truc_tiep">Trực tiếp tại phòng</option><option value="grab">Grab / giao nhận</option></select></div>
              <div className="field"><label htmlFor="customerRef">Số tham chiếu của khách</label><input id="customerRef" name="customerRef" className="inp" placeholder="16868.26/VLXD" /></div>
              <div className="field"><label htmlFor="deliveryRecord">Biên bản giao mẫu</label><input id="deliveryRecord" name="deliveryRecord" className="inp" placeholder="39224.GC/BBGM-GS1" /></div>
              <div className="field"><label htmlFor="purpose">Mục đích thử (để trống = theo khách)</label><input id="purpose" name="purpose" className="inp" placeholder="Chứng nhận hợp quy" /></div>
              <div className="field"><label htmlFor="certNo">Số chứng nhận</label><input id="certNo" name="certNo" className="inp" /></div>
            </div>
            <div className="field"><label htmlFor="note">Ghi chú nội bộ</label><input id="note" name="note" className="inp" /></div>
            <div className="acts"><button type="submit" className="btn pri">Tạo phiếu & khai mẫu →</button></div>
          </ActionForm>
        )}
      </section>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
