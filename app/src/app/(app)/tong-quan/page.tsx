import { Suspense } from "react";
import { PageLoading } from "@/components/page-loading";
import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/dal";
import { db } from "@/db/client";
import { addDays, fmtDate, fmtMoney, todayVN } from "@/lib/catalog-core";
import { noticesFor } from "@/lib/notify-core";
import { kpis } from "@/lib/kpi-core";

export const metadata: Metadata = { title: "Tổng quan" };

const STEPS = [
  ["B1", "Nền móng: đăng nhập, xác thực 2 lớp, phân quyền động, ủy quyền, nhật ký, sao lưu", "done"],
  ["B2", "Danh mục: khách hàng, chứng chỉ nhân viên, thiết bị & hiệu chuẩn, phòng, văn bản, 204 chỉ tiêu & đơn giá", "done"],
  ["B3", "Bộ máy công thức an toàn, cấu hình có phiên bản (trình – duyệt bốn mắt), thử tính, sổ xác minh", "done"],
  ["B4", "Cấu hình Gạch đất sét (nén, uốn, hút nước) + Cốt liệu lớn (7 phép thử), bảng tra mác đá, số mẫu cần nhận – khớp Excel", "done"],
  ["B5", "Tiếp nhận hàng loạt + giá áp dụng, kiểm đủ mẫu, phân viên, tem QR, Hôm nay, công đoạn, phiên thử (trực tiếp/giấy), môi trường, thử lại", "done"],
  ["B6", "Soát xét theo ngoại lệ, duyệt hàng loạt (bốn mắt, KT. Giám đốc), phiếu PDF + QR xác thực + mã băm, trả kết quả, bản thay thế, mẫu lưu", "done"],
  ["B7", "Thu tiền & công nợ (tuổi nợ, Excel), tra cứu & xuất Excel, chỉ số, việc cần làm theo vai trò, truy vết phiếu bị ảnh hưởng, sự không phù hợp", "done"],
  ["B8", "Hoàn thiện: cấu hình chung (thông tin in phiếu, ngày nghỉ, giới hạn giá), Ctrl+K, menu điện thoại, rà bảo mật, sao lưu kèm tệp + diễn tập khôi phục, hướng dẫn theo vai trò, tài liệu bàn giao", "done"],
  ["B9", "Cốt liệu mịn: thành phần hạt + Mk + lọt 140 µm (bao cấp phối theo loại cát), bùn bụi sét, tạp chất hữu cơ, Cl⁻, kiềm-silic; bổ sung mã Cl⁻/kiềm vào danh mục", "done"],
  ["B10", "Gạch bê tông: nén có hệ số hình dạng K (bảng tra nội suy 2 chiều), độ rỗng từ kích thước đo, độ thấm, hút nước, khuyết tật; số viên cần nhận", "done"],
  ["B11", "Keo dán gạch: bám dính F1–F4 (quy tắc ±20 %, còn < 5 mẫu thì thử lại), thời gian mở (≥ mốc lớn nhất); bổ sung nhóm keo & ống nhựa vào danh mục", "done"],
  ["B12", "Ống nhựa HDPE: 12 chỉ tiêu (màu, ngoại quan, kích thước + dung sai theo DN, nén, Vicat, điện áp, hấp thụ nước, hồi phục, cháy, bền màu, hóa chất, thủy tĩnh, uốn) – khớp Excel sheet 25", "done"],
  ["B13", "Hoàn thiện GĐ 1b: xem xét năng lực khi nhận (ISO 17025 7.1), gửi/nhận thầu phụ + phiếu gốc, giới hạn môi trường theo phép thử (K07), dán khối số liệu từ máy/Excel, giao nhận mẫu", "done"],
  ["Đợt A", "Sau phản biện: đọc số kiểu Việt Nam, lịch sử số liệu gốc + lý do sửa (K10), ngày hiệu lực cấu hình, Mẫu & giao việc, thêm/hủy mẫu–chỉ tiêu sau tiếp nhận, lưới khai mẫu kiểu Excel, nháp tạm khi mất mạng, phiếu có logo/chữ ký/hợp đồng/quy tắc quyết định, biên bản thử nghiệm, báo cáo năm Sở XD, phiếu đối chiếu căn cứ, kiểm tra sức khỏe & sao lưu ngoài (chưa làm: gửi email – A8)", "done"],
  ["Đợt 1", "Giao diện mới – lõi theo việc (Tài liệu 09/10): kiểm từng việc, bốn mắt theo việc (cách A/B), phát hành đủ/từng phần/bổ sung -B1/thay thế, quyền Làm trọn quy trình + tự kiểm + hậu kiểm, tạm dừng – chờ…, thử lại giới hạn 3 lần, hạn/ưu tiên theo việc, cảnh báo sớm lúc nhận, PDF chạy nền, chuyển đổi dữ liệu cũ có kiểm đếm", "done"],
  ["Đợt 2", "Giao diện mới để ASIA dùng thử: Việc của tôi (gom theo phép thử, Thử cùng lúc, Chờ tôi, chỉ số), bàn làm việc phiếu (thanh tiến trình, một nút chính, ma trận mẫu × chỉ tiêu, khung chi tiết việc, nhật ký – ghi chú – nhắc tên – tệp), mẻ thử tự điền thiết bị/môi trường, khóa mềm + tiếp quản, chặn Xong khi thiết bị hết hạn, Trả kết quả nhiều phiếu, tìm theo số điện thoại, giao diện máy tính bảng/điện thoại", "done"],
  ["Đợt 3", "Bảng công việc kéo thả (bật về kèm lý do), Kiểm và duyệt + hộp thoại phát hành + tự kiểm có đồng hồ chờ, xem trước PDF, đợt nhận nhiều phiếu một mã (thu, trả gộp, gói PDF), báo hỏng thiết bị → tạm dừng hàng loạt, menu 7 mục, Ctrl+K nhảy thẳng, quét QR tem, xuất nhật ký Excel, danh sách phân trang + lọc, chuông một truy vấn; đo 24.000 mẫu: màn hình chính dưới 1 giây", "done"],
  ["Đợt 4", "Nghiệm thu lần 1 (Tài liệu 11 cũ): trang Hướng dẫn, nút “?” theo màn hình, bộ nghiệm thu 41 kịch bản, kế hoạch chạy song song 2 tuần", "done"],
  ["T12-0", "Tài liệu 12 – Nền học từ Odoo: khuôn tài liệu chung (thanh trạng thái, nút đếm), danh sách có bộ lọc sẵn + lưu bộ lọc, tick nhiều, 3 màu hạn", "done"],
  ["T12-1", "Tầng chỉ tiêu: 4 bước Chờ thử → Có kết quả → Đã kiểm → Đã phát hành; bỏ giao việc, bấm giờ, bảng kéo thả; 2 · Chờ thử, 3 · Chờ kiểm", "done"],
  ["T12-2", "Tầng mẫu: Đang thử → Chờ duyệt → Đã phát hành; 4 · Chờ duyệt (đủ/từng phần, tự ghi phần còn lại); hậu kiểm vào Việc của tôi; bỏ Mẫu lưu", "done"],
  ["T12-3", "Tầng phiếu: một màn hình nhận (tự tách theo nhóm, mã lần nhận chung), gói chỉ tiêu, duyệt giá lệch, báo giá, trả gộp, thu gộp", "done"],
  ["T12-4", "Hoàn thiện: menu mới, Việc của tôi theo vai + 3 màu hạn, chuyển hướng đường dẫn cũ, Hướng dẫn, bộ nghiệm thu viết lại theo màn hình mới. Chờ ASIA chạy với người thật và chạy song song 2 tuần", "next"],
] as const;

async function OverviewPageContent() {
  const u = await requireUser();
  const today = todayVN();
  const notices = await noticesFor(db, u.id, u.access.permissions, today);
  const from = addDays(today, -30);
  const showKpi = u.access.permissions.has("ket_qua.duyet") || u.access.permissions.has("he_thong.nhat_ky");
  const k = showKpi ? await kpis(db, from, today, today) : null;
  return (
    <div className="page">
      <div className="crumb">Trang chủ</div>
      <div className="phead">
        <div className="t">
          <h1>Xin chào, {u.name}</h1>
          <p>{u.title || "Chưa có chức danh"} · {u.email}</p>
        </div>
      </div>
      <div className="grid g-2-1" style={{ alignItems: "start", marginBottom: 16 }}>
        <section className="card" id="viec">
          <div className="card-h"><h2>Việc cần làm</h2><span className="r sm muted">theo vai trò của bạn</span></div>
          <div className="card-b" style={{ display: "grid", gap: 8 }}>
            {notices.length === 0 && <p className="muted" style={{ margin: 0 }}>Không có việc tồn đọng.</p>}
            {notices.map((n, i) => (
              <Link key={i} href={n.href} className={`banner ${n.level === "bad" ? "bad" : n.level === "warn" ? "warn" : "info"}`} style={{ margin: 0, textDecoration: "none", color: "inherit" }}>
                <b style={{ minWidth: 34, textAlign: "right" }}>{n.count}</b><span>{n.text}</span><span style={{ marginLeft: "auto" }}>›</span>
              </Link>
            ))}
          </div>
        </section>
        <section className="card">
          <div className="card-h"><h2>Tài khoản</h2></div>
          <div className="card-b sm" style={{ display: "grid", gap: 6 }}>
            <div><span className="muted">Vai trò:</span> {u.access.roles.map((r) => r.name + (r.via === "uy_quyen" ? ` (ủy quyền từ ${r.fromName})` : "")).join(", ") || "Chưa được gán"}</div>
            <div><span className="muted">Xác thực 2 lớp:</span> <b style={{ color: u.twoFactorEnabled ? "var(--ok)" : "var(--warn)" }}>{u.twoFactorEnabled ? "Đã bật" : "Chưa bật"}</b> · <Link href="/bao-mat">Bảo mật</Link></div>
          </div>
        </section>
      </div>
      {k && (
        <section className="card" style={{ marginBottom: 16 }}>
          <div className="card-h"><h2>Chỉ số 30 ngày qua</h2><span className="r sm muted">mẫu nhận từ {fmtDate(from)} · mục tiêu theo Tài liệu 03 mục 16</span></div>
          <div className="grid g-4" style={{ padding: 16 }}>
            <div className="card kpi"><div className="l">Mẫu nhận / đã phát hành</div><div className="v">{k.received} / {k.issued}</div></div>
            <div className="card kpi"><div className="l">Thời gian trả TB</div><div className="v">{k.tatDays == null ? "—" : `${k.tatDays.toFixed(1).replace(".", ",")} ngày`}</div><div className="sm muted">mục tiêu giảm 20 %</div></div>
            <div className="card kpi"><div className="l">Trễ hạn</div><div className="v" style={{ color: (k.latePct ?? 0) > 5 ? "var(--bad)" : undefined }}>{k.latePct == null ? "—" : `${k.latePct.toFixed(1).replace(".", ",")} %`}</div><div className="sm muted">mục tiêu &lt; 5 % · {k.lateCount} mẫu</div></div>
            <div className="card kpi"><div className="l">Phát hành lại / thử lại</div><div className="v">{k.reissued} / {k.retest}</div></div>
            <div className="card kpi"><div className="l">Chỉ tiêu / TNV / ngày</div><div className="v">{k.perTechDay == null ? "—" : k.perTechDay.toFixed(1).replace(".", ",")}</div></div>
            <div className="card kpi"><div className="l">Nhận thiếu số lượng</div><div className="v">{k.shortPct == null ? "—" : `${k.shortPct.toFixed(1).replace(".", ",")} %`}</div></div>
            <div className="card kpi"><div className="l">Công nợ &gt; 30 ngày</div><div className="v" style={{ color: k.debtOver30 ? "var(--warn)" : undefined }}>{fmtMoney(k.debtOver30)}</div><div className="sm muted">tổng còn nợ {fmtMoney(k.debtTotal)}</div></div>
          </div>
        </section>
      )}
      <section className="card">
        <div className="card-h"><h2>Tiến độ xây dựng phần mềm</h2><span className="r sm muted">Tài liệu 06, 10, 12</span></div>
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
