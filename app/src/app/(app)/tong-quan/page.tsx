import { Suspense } from "react";
import { PageLoading } from "@/components/page-loading";
import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/dal";

export const metadata: Metadata = { title: "Tổng quan" };

const STEPS = [
  ["B1", "Nền móng: đăng nhập, xác thực 2 lớp, phân quyền động, ủy quyền, nhật ký, sao lưu", "done"],
  ["B2", "Danh mục: khách hàng, chứng chỉ nhân viên, thiết bị & hiệu chuẩn, phòng, văn bản, 204 chỉ tiêu & đơn giá", "done"],
  ["B3", "Bộ máy công thức an toàn, cấu hình có phiên bản (trình – duyệt bốn mắt), thử tính, sổ xác minh", "done"],
  ["B4", "Cấu hình Gạch đất sét (nén, uốn, hút nước) + Cốt liệu lớn (7 phép thử), bảng tra mác đá, số mẫu cần nhận – khớp Excel", "done"],
  ["B5", "Tiếp nhận hàng loạt + giá áp dụng, kiểm đủ mẫu, phân viên, tem QR, Hôm nay, công đoạn, phiên thử (trực tiếp/giấy), môi trường, thử lại", "done"],
  ["B6", "Soát xét theo ngoại lệ, duyệt hàng loạt (bốn mắt, KT. Giám đốc), phiếu PDF + QR xác thực + mã băm, trả kết quả, bản thay thế, mẫu lưu", "done"],
  ["B7", "Công nợ, tra cứu, chỉ số", "next"],
  ["B8", "Hoàn thiện, đào tạo, chạy song song", ""],
  ["B9", "Cốt liệu mịn", ""],
  ["B10", "Gạch bê tông", ""],
  ["B11", "Vữa / keo dán gạch", ""],
  ["B12", "Ống nhựa HDPE/PVC", ""],
  ["B13", "Phần hoàn thiện: năng lực khi nhận, thầu phụ, môi trường, dữ liệu máy, giao nhận mẫu", ""],
] as const;

async function OverviewPageContent() {
  const u = await requireUser();
  return (
    <div className="page">
      <div className="crumb">Trang chủ</div>
      <div className="phead">
        <div className="t">
          <h1>Xin chào, {u.name}</h1>
          <p>{u.title || "Chưa có chức danh"} · {u.email}</p>
        </div>
      </div>
      <div className="grid g-3" style={{ marginBottom: 16 }}>
        <div className="card kpi"><div className="l">Vai trò</div><div className="v">{u.access.roles.length}</div><div className="sm muted">{u.access.roles.map((r) => r.name).join(", ") || "Chưa được gán"}</div></div>
        <div className="card kpi"><div className="l">Quyền hiệu lực</div><div className="v">{u.access.permissions.size}</div><div className="sm muted">gồm cả quyền được ủy quyền</div></div>
        <div className="card kpi"><div className="l">Xác thực 2 lớp</div><div className="v" style={{ color: u.twoFactorEnabled ? "var(--ok)" : "var(--warn)" }}>{u.twoFactorEnabled ? "Đã bật" : "Chưa bật"}</div><div className="sm muted"><Link href="/bao-mat">Quản lý bảo mật</Link></div></div>
      </div>
      <section className="card">
        <div className="card-h"><h2>Tiến độ xây dựng phần mềm</h2><span className="r sm muted">Tài liệu 06 – Phương án triển khai</span></div>
        <div className="tbl-wrap">
          <table>
            <tbody>
              {STEPS.map(([k, t, s]) => (
                <tr key={k}>
                  <td className="mono" style={{ width: 60 }}>{k}</td>
                  <td className="wrap">{t}</td>
                  <td style={{ width: 140 }}>{s === "done" ? <span className="badge ok">✓ Đang chạy thử</span> : s === "next" ? <span className="badge info">Bước tiếp theo</span> : <span className="badge">Chưa làm</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default function OverviewPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <OverviewPageContent />
    </Suspense>
  );
}
