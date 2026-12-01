import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { materialGroup, request, sample } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { fmtDate, fmtMoney, todayVN } from "@/lib/catalog-core";
import { companyInfo } from "@/lib/report-core";
import { PageLoading } from "@/components/page-loading";
import { Crumb } from "@/components/catalog-ui";
import { PrintButton } from "@/components/print-button";

export const metadata: Metadata = { title: "Báo giá" };

/**
 * BÁO GIÁ từ phiếu nháp (Tài liệu 12 mục 2.3 – học Odoo: báo giá và đơn hàng là cùng một tài liệu).
 * In ra hoặc lưu PDF từ hộp thoại in để gửi khách. Khách đồng ý → bấm Nhận mẫu trên chính phiếu này.
 */
async function Content({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("tiep_nhan.tao");
  const { id } = await params;
  const r = await db.query.request.findFirst({ where: eq(request.id, id), with: { customer: true, lines: { with: { parameter: true } } } });
  if (!r) notFound();
  const company = await companyInfo(db);
  const grp = await db.query.materialGroup.findFirst({ where: eq(materialGroup.no, r.groupNo) });
  const n = Math.max(1, (await db.select({ id: sample.id }).from(sample).where(eq(sample.requestId, id)).orderBy(asc(sample.seq))).length);
  const lines = [...r.lines].sort((a, b) => a.parameter.code.localeCompare(b.parameter.code));
  const total = lines.reduce((t, l) => t + (l.appliedPrice ?? 0) * l.qty * n, 0);
  const today = todayVN();
  return (
    <div className="page" style={{ maxWidth: 880 }}>
      <Crumb items={[["1 · Nhận mẫu", "/tiep-nhan"], [r.no ?? "Phiếu nháp", `/tiep-nhan/${r.id}`], ["Báo giá"]]} />
      <div className="phead no-print">
        <div className="t"><h1>Báo giá</h1><p>In hoặc chọn “Lưu thành PDF” trong hộp thoại in để gửi khách. Giá theo dòng chỉ tiêu của phiếu; số mẫu tính theo số mẫu đã khai (chưa khai thì tính 1 mẫu).{r.lines.some((l) => l.pricePending) ? " ⚠ Có giá đang chờ Giám đốc duyệt." : ""}</p></div>
        <div className="acts"><PrintButton label="🖨 In / lưu PDF" /></div>
      </div>
      <section className="card card-b" style={{ display: "grid", gap: 14 }}>
        <div className="acts" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
          <div><b>{company.name}</b><div>{company.lab}</div><div className="sm">{company.address}</div>{(company.phone || company.email) && <div className="sm">{[company.phone && `ĐT: ${company.phone}`, company.email && `Email: ${company.email}`].filter(Boolean).join(" · ")}</div>}</div>
          <div className="sm" style={{ textAlign: "right" }}>Ngày {fmtDate(today)}</div>
        </div>
        <h2 style={{ textAlign: "center", margin: 0 }}>BÁO GIÁ THỬ NGHIỆM</h2>
        <dl className="kv">
          <dt>Kính gửi</dt><dd>{r.customer.name}</dd>
          {r.customer.address && <><dt>Địa chỉ</dt><dd>{r.customer.address}</dd></>}
          <dt>Vật liệu</dt><dd>{grp?.name ?? ""} · {n} mẫu</dd>
          {r.customerRef && <><dt>Số phiếu của khách</dt><dd>{r.customerRef}</dd></>}
        </dl>
        <div className="tbl-wrap"><table>
          <thead><tr><th>#</th><th>Chỉ tiêu thử nghiệm</th><th>Phương pháp</th><th className="num">Đơn giá (đ)</th><th className="num">Số lượng</th><th className="num">Thành tiền (đ)</th></tr></thead>
          <tbody>
            {lines.map((l, i) => (
              <tr key={l.id}>
                <td className="sm">{i + 1}</td>
                <td className="wrap">{l.parameter.name}</td>
                <td className="sm wrap">{l.parameter.standards ?? "—"}</td>
                <td className="num">{l.appliedPrice == null ? "—" : fmtMoney(l.appliedPrice)}</td>
                <td className="num">{l.qty * n}</td>
                <td className="num">{fmtMoney((l.appliedPrice ?? 0) * l.qty * n)}</td>
              </tr>
            ))}
            <tr><td colSpan={5} style={{ textAlign: "right" }}><b>Tổng cộng</b></td><td className="num"><b>{fmtMoney(total)}</b></td></tr>
          </tbody>
        </table></div>
        {lines.length === 0 && <p className="muted no-print">Phiếu chưa có chỉ tiêu – chọn gói hoặc chỉ tiêu ở thẻ Chỉ tiêu và giá.</p>}
        <p className="sm" style={{ margin: 0 }}>Giá chưa gồm thuế giá trị gia tăng (nếu có). Thời gian thực hiện theo từng chỉ tiêu, tính từ ngày nhận đủ mẫu. Báo giá có giá trị 30 ngày.</p>
      </section>
    </div>
  );
}

export default function Page(props: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
