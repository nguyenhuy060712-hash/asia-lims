import { Suspense } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { asc, eq, inArray } from "drizzle-orm";
import QRCode from "qrcode";
import { db } from "@/db/client";
import { assignment, materialGroup, request, sample } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { fmtDate } from "@/lib/catalog-core";
import { PageLoading } from "@/components/page-loading";
import { Crumb } from "@/components/catalog-ui";
import { PrintButton } from "@/components/print-button";

export const metadata: Metadata = { title: "In tem mẫu" };

/**
 * Tem 50 × 30 mm (Tài liệu 03 mục 15.2): QR + mã mẫu + loại ngắn + phân viên + ngày nhận.
 * Không in tên khách. Dán lên túi/khay; số viên viết bằng bút sơn chịu nhiệt theo "mã ngắn".
 */
async function Content({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("tiep_nhan.tao");
  const { id } = await params;
  const r = await db.query.request.findFirst({ where: eq(request.id, id) });
  if (!r || !r.no) notFound();
  const samples = await db.select().from(sample).where(eq(sample.requestId, id)).orderBy(asc(sample.seq));
  const asg = samples.length ? await db.query.assignment.findMany({ where: inArray(assignment.sampleId, samples.map((s) => s.id)), with: { parameter: { columns: { name: true } } } }) : [];
  const grp = await db.query.materialGroup.findFirst({ where: eq(materialGroup.no, r.groupNo) });
  const h = await headers();
  // Địa chỉ gốc lấy từ cấu hình máy chủ (không tin tiêu đề Host do trình duyệt gửi khi đã cấu hình)
  const origin = process.env.BETTER_AUTH_URL ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
  const shortReq = r.no.split(".")[0];
  const labels = await Promise.all(samples.map(async (s) => ({
    s,
    qr: await QRCode.toDataURL(`${origin}/mau/${s.id}`, { margin: 0, width: 180, errorCorrectionLevel: "M" }),
    parts: asg.filter((a) => a.sampleId === s.id && a.attempt === 1),
  })));

  return (
    <div className="page">
      <Crumb items={[["Tiếp nhận", "/tiep-nhan"], [r.no, `/tiep-nhan/${r.id}`], ["In tem"]]} />
      <div className="phead no-print">
        <div className="t"><h1>Tem mẫu · {r.no}</h1><p>Khổ 50 × 30 mm. Chọn máy in tem trong hộp thoại in, tắt lề, tỷ lệ 100 %. Viết “mã ngắn” lên từng viên bằng bút sơn chịu nhiệt (tem giấy không chịu được sấy/ngâm).</p></div>
        <div className="acts"><PrintButton /></div>
      </div>
      <style>{`@media print { @page { size: 50mm 30mm; margin: 0; } }`}</style>
      <div className="labels roll">
        {labels.map(({ s, qr, parts }) => (
          <div key={s.id} className="label">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt={`QR ${s.code}`} />
            <div>
              <b>{s.code}</b>
              <span>{grp?.name}</span>
              <span title="Mã ngắn – viết lên từng viên bằng bút sơn">✎ {shortReq}-{s.seq}</span>
              <span>{parts.length} chỉ tiêu · lô {s.seq}</span>
              <span>Nhận {fmtDate(r.receivedOn)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Page(props: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
