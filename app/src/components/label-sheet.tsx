import { headers } from "next/headers";
import { asc, inArray } from "drizzle-orm";
import QRCode from "qrcode";
import { db } from "@/db/client";
import { assignment, materialGroup, request, sample } from "@/db/schema";
import { fmtDate } from "@/lib/catalog-core";

/**
 * Tem 50 × 30 mm (Tài liệu 03 mục 15.2): QR + mã mẫu + loại ngắn + phân viên + ngày nhận. Không in tên khách.
 */
/** Tem của nhiều phiếu (dùng chung: in tem một phiếu và in tem cả đợt nhận) */
export async function LabelSheet({ requestIds }: { requestIds: string[] }) {
  const reqs = (await db.select().from(request).where(inArray(request.id, requestIds.concat("_")))).filter((r) => r.no);
  const samples = reqs.length ? await db.select().from(sample).where(inArray(sample.requestId, reqs.map((r) => r.id))).orderBy(asc(sample.seq)) : [];
  const asg = samples.length ? await db.query.assignment.findMany({ where: inArray(assignment.sampleId, samples.map((s) => s.id)), with: { parameter: { columns: { name: true } } } }) : [];
  const groups = await db.select().from(materialGroup);
  const h = await headers();
  // Địa chỉ gốc lấy từ cấu hình máy chủ (không tin tiêu đề Host do trình duyệt gửi khi đã cấu hình)
  const origin = process.env.BETTER_AUTH_URL ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
  const labels = await Promise.all(reqs.flatMap((r) => samples.filter((s) => s.requestId === r.id).map(async (s) => ({
    r, s,
    qr: await QRCode.toDataURL(`${origin}/mau/${s.id}?quet=1`, { margin: 0, width: 180, errorCorrectionLevel: "M" }),
    parts: asg.filter((a) => a.sampleId === s.id && a.attempt === 1),
  }))));
  return (
    <>
      <style>{`@media print { @page { size: 50mm 30mm; margin: 0; } }`}</style>
      <div className="labels roll">
        {labels.map(({ r, s, qr, parts }) => (
          <div key={s.id} className="label">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt={`QR ${s.code}`} />
            <div>
              <b>{s.code}</b>
              <span>{groups.find((g) => g.no === r.groupNo)?.name}</span>
              <span title="Mã ngắn – viết lên từng viên bằng bút sơn">✎ {r.no!.split(".")[0]}-{s.seq}</span>
              <span>{parts.length} chỉ tiêu · lô {s.seq}</span>
              <span>Nhận {fmtDate(r.receivedOn)}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

