import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { report } from "@/db/schema";
import { companyInfo, reportChain } from "@/lib/report-core";

export const metadata: Metadata = { title: "Xác thực phiếu kết quả", robots: { index: false, follow: false } };

/**
 * S23 – Trang xác thực công khai (Tài liệu 03 mục 10.3): CHỈ số phiếu, ngày phát hành, trạng thái, mã băm PDF.
 * Không hiện tên khách, nhà sản xuất, kết quả (bảo vệ dữ liệu khách – Luật 91/2025).
 */
async function Content({ params }: { params: Promise<{ token: string }> }) {
  await connection(); // luôn kiểm tra trực tiếp trong CSDL, không dựng sẵn
  const { token } = await params;
  const ok = /^[A-Za-z0-9_-]{16,64}$/.test(token);
  const rp = ok ? await db.query.report.findFirst({ where: eq(report.verifyToken, token) }) : null;
  const next = rp?.replacedById ? await db.query.report.findFirst({ where: eq(report.id, rp.replacedById), columns: { no: true } }) : null;
  const co = await companyInfo(db);
  // Chuỗi phiếu của cùng mẫu: từng phần ↔ bổ sung ↔ thay thế (chỉ số phiếu, loại, trạng thái – không lộ dữ liệu khách)
  const chain = rp ? await reportChain(db, rp.id) : [];
  return (
    <main style={{ minHeight: "100%", display: "grid", placeItems: "center", padding: 16, background: "var(--bg)" }}>
      <div className="card" style={{ width: 460, maxWidth: "100%" }}>
        <div className="card-h"><h1 style={{ fontSize: 18, margin: 0 }}>Xác thực phiếu kết quả thử nghiệm</h1></div>
        <div className="card-b" style={{ display: "grid", gap: 10 }}>
          <div className="sm muted">{co.name}</div>
          {!rp ? (
            <div className="banner bad" style={{ margin: 0 }}><b>Không tìm thấy</b><span>Mã xác thực không đúng. Phiếu có thể không do phòng thí nghiệm phát hành – liên hệ để kiểm tra.</span></div>
          ) : (
            <>
              {rp.status === "hieu_luc"
                ? <div className="banner ok" style={{ margin: 0 }}><b>✓ Phiếu còn hiệu lực</b></div>
                : <div className="banner warn" style={{ margin: 0 }}><b>Phiếu đã bị thay thế</b><span>bởi phiếu số {next?.no ?? "mới"} – dùng phiếu mới.</span></div>}
              <dl className="sm" style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "6px 12px", margin: 0 }}>
                <dt className="muted">Số phiếu</dt><dd style={{ margin: 0 }} className="mono">{rp.no}</dd>
                <dt className="muted">Ngày phát hành</dt><dd style={{ margin: 0 }}>{rp.issuedAt.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</dd>
                <dt className="muted">Mã băm PDF (SHA-256)</dt><dd style={{ margin: 0, wordBreak: "break-all" }} className="mono">{rp.sha256}</dd>
              </dl>
              {chain.length > 1 && (
                <div className="sm">
                  <div className="muted" style={{ marginBottom: 4 }}>Các phiếu liên quan của cùng mẫu</div>
                  <ul style={{ margin: 0, paddingLeft: 18 }}>
                    {chain.map((c) => <li key={c.id}><span className="mono">{c.no}</span> · {c.kindLabel} · {c.status === "hieu_luc" ? "còn hiệu lực" : "đã bị thay thế"}{c.current ? " (phiếu này)" : ""}</li>)}
                  </ul>
                </div>
              )}
              <p className="sm muted" style={{ margin: 0 }}>So mã băm với tệp PDF bạn nhận (ví dụ lệnh <span className="mono">certutil -hashfile phieu.pdf SHA256</span>) để chắc chắn tệp không bị sửa.</p>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default function Page(props: { params: Promise<{ token: string }> }) {
  return <Suspense fallback={<main style={{ padding: 24 }}>Đang kiểm tra…</main>}><Content {...props} /></Suspense>;
}
