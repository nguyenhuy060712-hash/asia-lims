import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/dal";
import type { Permission } from "@/lib/permissions";
import { PageLoading } from "@/components/page-loading";
import { Crumb } from "@/components/catalog-ui";

export const metadata: Metadata = { title: "Hướng dẫn" };

type Guide = { id: string; title: string; who: string; need: Permission[]; steps: [string, string?][] };
const GUIDES: Guide[] = [
  { id: "tiep-nhan", title: "Tiếp nhận mẫu", who: "Tiếp nhận", need: ["tiep_nhan.tao"], steps: [
    ["Tiếp nhận › + Phiếu mới: chọn khách (tự điền mục đích, có in kết luận, câu ghi chú in) và nhóm vật liệu.", "/tiep-nhan/moi"],
    ["Dán danh sách mẫu từ Excel/email (mỗi dòng một mẫu: tên nguyên văn, thuộc tính như mác/cỡ hạt, số lượng nhận, số tem)."],
    ["Chọn chỉ tiêu; sửa giá áp dụng nếu cần (ghi lý do – vượt giới hạn % phải Giám đốc)."],
    ["Xem cột Nhận/cần: ✓ đủ · ◐ đủ thử nhưng thiếu dự phòng/lưu · ✗ không đủ (K05). Tên mẫu mâu thuẫn mác/cỡ hạt (K04) → hỏi lại khách."],
    ["Bấm Xác nhận tiếp nhận → phần mềm cấp số phiếu, mã mẫu, phân viên, hạn trả. In tem QR dán túi/khay; viết mã ngắn lên từng viên bằng bút sơn."],
    ["Có cảnh báo năng lực (chưa tự công bố, chưa có người có chứng chỉ): thống nhất với khách (thuê ngoài/không nhận) và ghi vào ô Xem xét năng lực."],
    ["Chỉ tiêu thuê ngoài: Thầu phụ › Ghi đã gửi; khi có kết quả: nhập kết quả, số phiếu gốc, tải phiếu gốc.", "/thau-phu"],
    ["Giao mẫu giữa các bộ phận: mở mẫu › Giao nhận mẫu (người giao, người nhận, nơi để)."],
    ["Khi phiếu kết quả phát hành: mở mẫu › Phiếu kết quả › tải PDF gửi khách › Ghi nhận đã trả."],
  ] },
  { id: "thu-nghiem", title: "Thử nghiệm hằng ngày", who: "Thử nghiệm viên", need: ["thu_nghiem.nhap"], steps: [
    ["Mở Việc của tôi: việc tới hạn thử gom theo phép thử (bấm Thử cùng lúc), mẫu cần chuẩn bị (sấy, ngâm…), việc chờ bạn kiểm/duyệt.", "/viec"],
    ["Chuẩn bị: tick mẫu → Bắt đầu chuẩn bị. Đủ thời gian thì Kết thúc. Kết thúc sớm phải ghi lý do (in là sai lệch phương pháp – K08)."],
    ["Ghi nhiệt độ – độ ẩm phòng mỗi sáng (K07)."],
    ["Đến hạn thử: Mở mẻ thử → chọn mẫu, thiết bị (chỉ thiết bị còn hiệu chuẩn – K06), cách nhập trực tiếp hoặc từ phiếu giấy."],
    ["Nhập số đo gốc: máy tính ngay từng viên, loại viên lệch, so mức yêu cầu. Ô đỏ = nghi gõ nhầm đơn vị (K01) – kiểm tra lại."],
    ["Bấm Xong ✓. Nếu ≥ 2 viên lệch → phần mềm tự tạo lần thử lại với viên dự phòng (hiện ở Việc của tôi)."],
    ["Nhập từ phiếu giấy: In phiếu ghi giấy ở Việc của tôi, ghi khi thử, nhập lại và tải ảnh phiếu (K13). Xong mẻ ▶ khi hết mẫu."],
    ["Số liệu xuất từ máy thử/Excel: chép cả cột (hoặc khối nhiều cột) rồi dán vào ô đầu – phần mềm tự điền xuống/sang phải."],
  ] },
  { id: "soat-xet", title: "Kiểm (soát xét)", who: "Trưởng phòng", need: ["ket_qua.soat_xet"], steps: [
    ["Mở Kiểm: mẫu chia 3 nhóm – toàn đạt / có cảnh báo / không đạt.", "/soat-xet"],
    ["Nhóm toàn đạt đã chọn sẵn → Chấp nhận tất cả. Nhóm còn lại xem từng mẫu (viên bị loại, sai lệch phương pháp, cấu hình dùng có điều kiện – tick K09)."],
    ["Sai thì Trả lại thử nghiệm viên kèm lý do. Người nhập không tự kiểm được (bốn mắt)."],
  ] },
  { id: "duyet", title: "Duyệt & phát hành phiếu", who: "Giám đốc (hoặc người được ủy quyền)", need: ["ket_qua.duyet"], steps: [
    ["Mở Duyệt (dùng được trên điện thoại): phiếu toàn đạt đã chọn sẵn → Duyệt & phát hành.", "/duyet"],
    ["Phần mềm khóa số liệu, tạo PDF (chữ ký 3 cấp, QR xác thực, mã băm). Duyệt theo ủy quyền tự in “KT. GIÁM ĐỐC”."],
    ["Phiếu bị chặn khi cấu hình dựa vào căn cứ chưa xác minh 🔴 – QLKT cập nhật Sổ xác minh."],
    ["Sai sót sau phát hành: mở mẫu › Phát hành bản thay thế (ghi lý do) → kiểm, duyệt lại → phiếu -R1; phiếu cũ tự báo “đã bị thay thế” khi quét QR."],
    ["Cấu hình chờ duyệt, sự không phù hợp: xem Việc cần làm ở Tổng quan."],
  ] },
  { id: "cau-hinh", title: "Cấu hình kỹ thuật", who: "Quản lý kỹ thuật", need: ["cau_hinh.sua_bang"], steps: [
    ["Cấu hình phép thử: xem công thức, Thử tính bằng số liệu ca mẫu, xem ca kiểm tra khớp Excel.", "/cau-hinh"],
    ["Sửa bảng mức yêu cầu (ghi căn cứ) → tự tạo bản nháp, chạy lại mọi ca kiểm tra → Trình Giám đốc duyệt."],
    ["Sổ xác minh: đối chiếu bản gốc tiêu chuẩn, ghi bằng chứng → chuyển 🟢. Mục 🔴 không cho phát hành phiếu.", "/cau-hinh/xac-minh"],
    ["Đổi công thức/thêm nhóm vật liệu: nhờ người phụ trách phần mềm sửa tệp trong thư mục cau-hinh/ (có ca kiểm tra) → nạp thành bản nháp → duyệt."],
    ["Phát hiện cấu hình/thiết bị sai: Chất lượng › Truy vết ảnh hưởng → ghi sự không phù hợp.", "/chat-luong/truy-vet"],
  ] },
  { id: "tien", title: "Thu tiền & công nợ", who: "Kế toán", need: ["tai_chinh.cong_no"], steps: [
    ["Ghi thu ở trang phiếu yêu cầu (khối Thanh toán). Ghi sai thì ghi khoản điều chỉnh âm có lý do – không xóa.", "/tiep-nhan"],
    ["Công nợ theo khách, tuổi nợ; Xuất Excel.", "/cong-no"],
  ] },
  { id: "quan-tri", title: "Quản trị", who: "Quản trị hệ thống", need: ["he_thong.nguoi_dung"], steps: [
    ["Người dùng: tạo tài khoản, gán vai trò; vai trò quản lý bắt buộc bật xác thực 2 lớp.", "/quan-tri/nguoi-dung"],
    ["Vai trò & phân quyền: tự tạo vai trò mới bằng cách tick quyền. Ủy quyền có thời hạn khi Giám đốc vắng.", "/quan-tri/vai-tro"],
    ["Cấu hình chung: thông tin công ty in phiếu, điều khoản, ngày nghỉ lễ.", "/quan-tri/cau-hinh-chung"],
  ] },
];

const COMMON: [string, string][] = [
  ["Ctrl + K", "Tìm nhanh mã mẫu, số phiếu, khách hàng"],
  ["Tab / Enter", "Sang ô kế tiếp khi nhập số liệu"],
  ["78,96 hoặc 78.96", "Đều được hiểu là số thập phân"],
  ["🔔 trên đầu trang", "Số việc cần xử lý theo vai trò của bạn"],
];

async function Content() {
  const u = await requireUser();
  const mine = GUIDES.filter((g) => g.need.some((p) => u.access.permissions.has(p)));
  const others = GUIDES.filter((g) => !mine.includes(g));
  return (
    <div className="page" style={{ maxWidth: 960 }}>
      <Crumb items={[["Hướng dẫn"]]} />
      <div className="phead"><div className="t"><h1>Hướng dẫn sử dụng</h1><p>Phần dành cho vai trò của bạn ở trên. Mỗi bước có đường dẫn mở thẳng màn hình.</p></div><div className="acts"><Link href="/tong-quan" className="btn">Tổng quan và tiến độ xây dựng phần mềm</Link></div></div>
      <section className="card card-b" style={{ marginBottom: 16 }}>
        <div className="grid g-4" style={{ gap: 10 }}>{COMMON.map(([k, v]) => <div key={k}><b className="mono" style={{ fontWeight: 600 }}>{k}</b><div className="sm muted">{v}</div></div>)}</div>
      </section>
      {[...mine, ...others].map((g, i) => (
        <section key={g.id} id={g.id} className="card" style={{ marginBottom: 16, opacity: i < mine.length ? 1 : 0.75 }}>
          <div className="card-h"><h2>{g.title}</h2><span className="r badge">{g.who}</span></div>
          <ol className="card-b" style={{ margin: 0, paddingLeft: 36, display: "grid", gap: 8 }}>
            {g.steps.map(([t, href], k) => <li key={k}>{t}{href && <> <Link href={href} className="sm">Mở ›</Link></>}</li>)}
          </ol>
        </section>
      ))}
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
