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

export const metadata: Metadata = { title: "Nhận mẫu mới" };

/**
 * MỘT MÀN HÌNH NHẬN MẪU (Tài liệu 12 mục 2.3): chỉ hỏi khách, số phiếu giấy của khách, các nhóm vật liệu, Gấp.
 * Phần còn lại tự điền (người liên hệ, ngày nhận, quy tắc đánh giá, in kết luận theo hồ sơ khách). Thông tin in thêm đóng sẵn.
 * Tick nhiều nhóm → phần mềm tự tách mỗi nhóm một phiếu, chung mã lần nhận.
 */
async function Content() {
  await requirePermission("tiep_nhan.tao");
  const customers = await db.select({ id: customer.id, name: customer.name, code: customer.code }).from(customer).where(eq(customer.active, true)).orderBy(asc(customer.name));
  const groups = await db.select().from(materialGroup).orderBy(asc(materialGroup.no));
  return (
    <div className="page" style={{ maxWidth: 880 }}>
      <Crumb items={[["1 · Nhận mẫu", "/tiep-nhan"], ["Nhận mẫu mới"]]} />
      <div className="phead"><div className="t"><h1>Nhận mẫu mới</h1><p>Chọn khách và tick các nhóm vật liệu khách gửi. Một nhóm → một phiếu; nhiều nhóm → phần mềm tự tách mỗi nhóm một phiếu (mỗi phiếu số riêng), gắn chung một mã lần nhận và số phiếu giấy của khách. Phần còn lại tự điền theo hồ sơ khách.</p></div></div>
      <section className="card card-b">
        {customers.length === 0 ? <p className="muted">Chưa có khách hàng – thêm ở Quản lý › Danh mục › Khách hàng.</p> : (
          <ActionForm action={createRequestAction}>
            <div className="grid g-2">
              <div className="field"><label htmlFor="customerId">Khách hàng</label>
                <select id="customerId" name="customerId" className="inp" required defaultValue=""><option value="" disabled>— Chọn khách —</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}</select></div>
              <div className="field"><label htmlFor="customerRef">Số phiếu giấy của khách (nếu có)</label><input id="customerRef" name="customerRef" className="inp" placeholder="16868.26/VLXD" /></div>
            </div>
            <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
              <legend style={{ fontWeight: 600, marginBottom: 6 }}>Nhóm vật liệu khách gửi <span className="sm muted" style={{ fontWeight: 400 }}>– mỗi nhóm thành một phiếu</span></legend>
              <div className="perm-grid">{groups.map((g) => <label key={g.id} className="check"><input type="checkbox" name="groupNo" value={g.no} /> {g.no}. {g.name}</label>)}</div>
            </fieldset>
            <label className="check"><input type="checkbox" name="urgent" /> ❗ Khách cần gấp (xếp lên đầu mọi danh sách)</label>
            <details>
              <summary className="sm" style={{ cursor: "pointer" }}>Thông tin in thêm (không bắt buộc – để trống thì theo hồ sơ khách)</summary>
              <div className="grid g-2" style={{ marginTop: 10 }}>
                <div className="field"><label htmlFor="receivedOn">Ngày nhận mẫu</label><input id="receivedOn" name="receivedOn" type="date" className="inp" defaultValue={todayVN()} /></div>
                <div className="field"><label htmlFor="purpose">Mục đích thử</label><input id="purpose" name="purpose" className="inp" placeholder="Chứng nhận hợp quy" /></div>
                <div className="field"><label htmlFor="contractNo">Số hợp đồng / đơn đặt hàng</label><input id="contractNo" name="contractNo" className="inp" /></div>
                <div className="field"><label htmlFor="certNo">Số chứng nhận</label><input id="certNo" name="certNo" className="inp" /></div>
                <div className="field"><label htmlFor="deliveryRecord">Biên bản giao mẫu</label><input id="deliveryRecord" name="deliveryRecord" className="inp" placeholder="39224.GC/BBGM-GS1" /></div>
                <div className="field"><label htmlFor="project">Công trình</label><input id="project" name="project" className="inp" placeholder="Nhà ở xã hội Kiến Hưng" /></div>
              </div>
            </details>
            <div className="acts"><button type="submit" className="btn pri" data-primary>Tạo phiếu & khai mẫu →</button></div>
          </ActionForm>
        )}
      </section>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
