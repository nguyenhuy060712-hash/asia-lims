import type { Permission } from "./permissions";

/**
 * Nội dung trang Hướng dẫn (Đợt 4 – viết lại theo giao diện sau Đợt 1–3) và bản đồ nút "?".
 * Thuần dữ liệu (không đọc CSDL) để dùng chung trang /huong-dan, nút "?" trên thanh trên và kiểm thử.
 * - `match`: các đường dẫn mà nút "?" mở thẳng phần này (biểu thức chính quy trên pathname).
 * - `need`: có MỘT trong các quyền này thì phần được xếp lên đầu ("dành cho bạn"); rỗng = mọi người.
 * - Mỗi bước: [chữ, đường dẫn mở thẳng màn hình (tùy chọn)].
 */
export type HelpStep = [string, string?];
export type HelpSection = { id: string; title: string; who: string; need: Permission[]; match: RegExp[]; steps: HelpStep[] };

export const HELP: HelpSection[] = [
  {
    id: "bat-dau", title: "Bắt đầu: màn hình chính và menu", who: "Mọi người", need: [], match: [],
    steps: [
      ["Đăng nhập xong vào thẳng Việc của tôi – trang làm việc hằng ngày. Bấm logo ASIA LIMS để quay về đây bất cứ lúc nào.", "/viec"],
      ["Menu bên trái đi theo đúng thứ tự công việc, cùng tên với thanh bước trên phiếu: Việc của tôi → 1 · Nhận mẫu → 2 · Thử nghiệm → 3 · Kiểm và duyệt → 4 · Trả kết quả và thu tiền → Tra cứu. Mỗi người chỉ thấy bước mình làm."],
      ["Trong một bước có nhiều trang thì chuyển bằng thẻ ở đầu trang (ví dụ 2 · Thử nghiệm: Bảng công việc · Giao việc · Mẻ thử · Kết quả · Thuê ngoài). Việc tạo mới là nút trong trang (ví dụ + Phiếu mới, Nhận cùng đợt ở 1 · Nhận mẫu)."],
      ["Phần cài đặt (Chất lượng · Kỹ thuật · Danh mục · Quản trị) gom ở khối Quản lý cuối menu – bấm để mở; chỉ hiện với người có quyền."],
      ["Số đỏ cạnh Việc của tôi = số việc cần làm ngay. 🔔 trên thanh trên = tổng việc cần xử lý theo vai trò (có thể trễ tối đa 30 giây)."],
      ["Ô tìm nhanh (Ctrl + K): gõ đúng một mã mẫu, số tem, số phiếu, số phiếu kết quả hoặc mã đợt thì mở thẳng; gõ tên khách hoặc số điện thoại thì ra danh sách."],
      ["📷 trên thanh trên: quét QR tem dán trên mẫu bằng camera máy tính bảng → mở mẫu và hiện việc tới hạn cùng nút đúng bước. Máy không có camera thì quét bằng app camera của điện thoại cũng mở đúng chỗ."],
      ["Nút “?” trên thanh trên mở đúng phần hướng dẫn của màn hình bạn đang xem. Bấm vào tên mình để đổi mật khẩu, bật xác thực 2 lớp.", "/bao-mat"],
      ["Màu và ký hiệu trạng thái dùng thống nhất: ○ chờ chuẩn bị · ◐ đang chuẩn bị · ▲ tới hạn thử · ◆ có kết quả – chờ kiểm · ✓ đã kiểm · ■ đã phát hành · ⏸ tạm dừng · ✕ hủy."],
    ],
  },
  {
    id: "viec-cua-toi", title: "Việc của tôi", who: "Mọi người", need: [], match: [/^\/viec/, /^\/hom-nay/, /^\/tong-quan/],
    steps: [
      ["Làm ngay: việc tới hạn gom theo phép thử, quá hạn và Gấp lên đầu. Bấm Thử cùng lúc ▶ để nhập kết quả nhiều mẫu (của nhiều phiếu) trên một màn hình.", "/viec"],
      ["Mẫu cần chuẩn bị (sấy, ngâm, dưỡng hộ): bỏ tick mẫu chưa làm rồi bấm Bắt đầu…; khi đủ giờ nhóm “… đủ giờ” hiện ở Làm ngay → bấm Kết thúc. Cần kết thúc sớm: quét tem hoặc bấm ô việc trên phiếu › Kết thúc …, bắt buộc ghi lý do (phiếu in là sai lệch phương pháp)."],
      ["Đang chạy: mẫu đang sấy/ngâm và giờ xong. Sắp tới: việc tới hạn ngày làm việc kế tiếp."],
      ["Chờ tôi: việc chờ bạn kiểm, mẫu chờ bạn duyệt, phiếu chờ hậu kiểm, thiết bị sắp hết hạn hiệu chuẩn, việc tạm dừng quá 3 ngày bạn đang theo dõi."],
      ["Nút Của tôi / Cả phòng: xem việc của mình hoặc của cả phòng (khi người được giao nghỉ, việc tới hạn của họ hiện cho người khác kèm nhãn “vắng”)."],
      ["Ghi nhiệt độ – độ ẩm phòng mỗi sáng ở khung Ghi điều kiện môi trường (mẻ thử trong ngày tự lấy số này)."],
      ["Giám đốc, Trưởng phòng thấy thêm các chỉ số ở đầu trang: việc trễ hạn, việc tạm dừng, mẫu chờ duyệt, nợ quá 30 ngày."],
    ],
  },
  {
    id: "phieu-yeu-cau", title: "Tạo phiếu và nhận mẫu", who: "Tiếp nhận", need: ["tiep_nhan.tao"], match: [/^\/tiep-nhan\/?$/, /^\/tiep-nhan\/moi/],
    steps: [
      ["1 · Nhận mẫu › + Phiếu mới: chọn khách và nhóm vật liệu → Tạo phiếu & khai mẫu.", "/tiep-nhan/moi"],
      ["Thẻ Mẫu: gõ hoặc dán cả bảng từ Excel/email vào lưới (tên nguyên văn khách khai, mác/cỡ hạt, số lượng nhận, số tem). Enter xuống dòng, Tab sang ô. Bấm Thêm … mẫu."],
      ["Thẻ Chỉ tiêu và giá: tick chỉ tiêu → Cập nhật chỉ tiêu. Sửa giá áp dụng nếu cần (ghi lý do; vượt giới hạn phải Giám đốc). Tick Thuê ngoài cho chỉ tiêu gửi thầu phụ."],
      ["Đọc khối Xem xét năng lực ngay dưới tiêu đề: ⚠ cấu hình chưa xác minh 🔴, không ai có chứng chỉ, thiết bị hết hạn… Có cảnh báo thì thống nhất với khách và ghi cách xử lý vào ô bên cạnh nút Nhận mẫu."],
      ["Bấm Nhận mẫu → phần mềm cấp số phiếu, mã mẫu, hạn từng việc; cảnh báo được ghi vào nhật ký phiếu và báo chuông cho người liên quan."],
      ["In tem: ⋯ › 🏷 In tem. Dán tem QR lên túi/khay, viết mã ngắn lên từng viên."],
      ["Danh sách phiếu (1 · Nhận mẫu) có lọc nhanh: Đang làm · Chờ phát hành · Chờ trả · Còn nợ · Tạm dừng; mỗi dòng có thanh tiến độ.", "/tiep-nhan"],
    ],
  },
  {
    id: "ban-lam-viec", title: "Bàn làm việc của phiếu", who: "Mọi người", need: [], match: [/^\/tiep-nhan\/(?!moi|dot)[^/]+\/?$/],
    steps: [
      ["Mọi việc của một phiếu làm trên một trang. Trên cùng là thanh bước: Nháp › Đã nhận mẫu › Đang thử › Chờ phát hành › Đã phát hành › Hoàn tất."],
      ["Bên phải tiêu đề luôn có MỘT nút chính theo việc cần làm tiếp: Nhận mẫu → Duyệt phát hành … mẫu / Phát hành phần đã kiểm → Trả kết quả → Thu tiền. Thao tác ít dùng ở nút ⋯ (thêm/hủy mẫu, chỉ tiêu, tạm dừng cả phiếu, Gấp, in tem, biên bản thử nghiệm, hủy phiếu)."],
      ["Thẻ Tiến độ: ma trận mẫu × chỉ tiêu. Bấm một ô để mở khung việc bên phải: hạn, người làm, kết quả, số đo gốc, và các nút Nhập kết quả · Kiểm · Giao cho… · Đổi hạn… · Tạm dừng… · Trả lại / yêu cầu thử lại… · Hủy việc…"],
      ["Các thẻ khác: Mẫu · Chỉ tiêu và giá · Phiếu kết quả · Tiền · Tệp. Đường dẫn trên thanh địa chỉ giữ đúng thẻ và việc đang mở – gửi cho đồng nghiệp là họ mở đúng chỗ."],
      ["Cột Nhật ký bên phải: ghi chú, @nhắc tên đồng nghiệp (họ nhận chuông), đính tệp. Mọi thay đổi của phiếu cũng hiện ở đây."],
    ],
  },
  {
    id: "nhap-ket-qua", title: "Nhập kết quả (mẻ thử)", who: "Thử nghiệm viên", need: ["thu_nghiem.nhap"], match: [/^\/phien-thu/],
    steps: [
      ["Nhập kết quả ở đâu: (1) Việc của tôi › Làm ngay › Nhập kết quả ▶ / Thử cùng lúc ▶ – việc đã giao cho bạn và tới hạn; (2) 2 · Thử nghiệm › Bảng công việc › cột Tới hạn thử › nút Nhập kết quả ▶ ngay trên thẻ (bấm vào chỗ khác trên thẻ để mở khung việc).", "/viec"],
      ["Không cần “mở phiên”: bấm nút là phần mềm tự tạo mẻ thử, tự điền thiết bị và môi trường đã dùng trong ngày."],
      ["Lần đầu trong ngày của một phép thử: chọn thiết bị (chỉ thiết bị còn hiệu chuẩn) và cách ghi (nhập trực tiếp hoặc ghi giấy rồi nhập) – các mẻ sau tự điền."],
      ["Nhập số đo gốc từng viên: máy tính ngay, loại viên lệch, so mức yêu cầu. Ô đỏ = nghi gõ nhầm đơn vị – kiểm tra lại. 78,96 hay 78.96 đều được. Số liệu từ máy thử/Excel: dán cả cột vào ô đầu."],
      ["Bấm Xong ✓ từng mẫu, hoặc Xong tất cả mẫu đủ số ✓ ở cuối trang. Mẻ tự đóng khi mọi việc đã Xong hoặc bỏ ra."],
      ["Mẫu vỡ/không thử được: Không thử được · bỏ ra khỏi mẻ… (ghi lý do) → tự tạo lần thử mới. ≥ 2 viên lệch → tự tạo lần thử lại với mẫu dự phòng; thiếu dự phòng thì việc tự tạm dừng và Tiếp nhận nhận chuông."],
      ["Hai người cùng mở một việc: người sau thấy “🔒 đang được … nhập”, chỉ xem; cần làm thay thì bấm Tiếp quản (ghi nhật ký)."],
      ["Sửa số đã Xong: Sửa số liệu… (bắt buộc lý do) – số cũ giữ trong lịch sử ở trang mẫu. Ghi giấy: In phiếu ghi giấy, thử xong nhập lại và đính ảnh phiếu."],
    ],
  },
  {
    id: "ket-qua", title: "Xem kết quả đã nhập", who: "Mọi người làm thí nghiệm", need: [], match: [/^\/ket-qua/],
    steps: [
      ["2 · Thử nghiệm › thẻ Kết quả: mọi kết quả đã nhập ở một chỗ, mới nhất lên đầu – mẫu, chỉ tiêu, giá trị, Đạt/Không đạt, cờ cảnh báo, ai nhập, lúc nào, đang ở bước nào (chờ kiểm / đã kiểm / đã phát hành).", "/ket-qua"],
      ["Tìm theo mã mẫu, số phiếu, khách hàng, tên chỉ tiêu; lọc theo bước và Đạt/Không đạt."],
      ["Bấm mã mẫu hoặc Xem → mở phiếu đúng ô việc đó: số đo gốc từng viên, mức yêu cầu, nút Kiểm, Sửa số liệu… (bắt buộc lý do)."],
      ["Kết quả theo cả mẫu (kèm số phiếu kết quả, xuất Excel): dùng Tra cứu.", "/tra-cuu"],
    ],
  },
  {
    id: "bang-cong-viec", title: "Thử nghiệm: bảng công việc và giao việc", who: "Trưởng phòng", need: ["thu_nghiem.phan_cong"], match: [/^\/bang-cong-viec/, /^\/mau\/?$/],
    steps: [
      ["2 · Thử nghiệm › thẻ Bảng công việc: mỗi thẻ là một việc (một chỉ tiêu của một mẫu), xếp 7 cột theo bước. Lọc nhanh: Của tôi · Gấp · Sắp trễ · Người được giao vắng · Gom theo phiếu; lọc theo phép thử, khách, số phiếu.", "/bang-cong-viec"],
      ["Bấm vào thẻ (chỗ nào cũng được) để mở khung việc của thẻ đó trên phiếu. Thẻ ở cột Tới hạn thử có nút Nhập kết quả ▶ ngay trên thẻ."],
      ["Kéo thẻ sang cột kế tiếp để làm bước đó (bàn phím: Space nhấc thẻ, ← → chọn cột, Enter thả). Kéo sai (nhảy bước, kéo lùi…) thì thẻ bật về và nói rõ lý do."],
      ["Thả vào Tạm dừng → mở hộp thoại tạm dừng; thả vào Có kết quả → mở màn hình nhập."],
      ["Giao việc: tick nhiều thẻ → Giao cho… thử nghiệm viên; hoặc thẻ Giao việc – danh sách dạng bảng, lọc theo trạng thái/người làm, chọn nhiều dòng để giao.", "/mau"],
    ],
  },
  {
    id: "kiem", title: "Kiểm kết quả", who: "Trưởng phòng / người được giao kiểm", need: ["ket_qua.soat_xet"], match: [/^\/soat-xet/],
    steps: [
      ["3 · Kiểm và duyệt › thẻ Kiểm: kiểm từng việc ngay khi việc đó có kết quả – không chờ cả mẫu (ví dụ thời gian mở keo kiểm ngay ngày 1).", "/soat-xet"],
      ["Mẫu xếp theo hạn sớm trước, 50 mẫu/trang; mỗi việc có kết quả cạnh mức yêu cầu, cờ cảnh báo, liên kết mẻ thử và số đo gốc."],
      ["Tick các việc đúng → Kiểm các việc đã chọn. Sai: Trả lại (chỉ việc đó quay về người thử) hoặc Yêu cầu thử lại (lần cũ ghi “không dùng – lý do”)."],
      ["Người thử không tự kiểm việc của mình (bốn mắt). Việc bạn tự thử hiện riêng: chờ người khác kiểm, hoặc dùng Tự kiểm và phát hành nếu bạn có quyền Làm trọn quy trình."],
    ],
  },
  {
    id: "duyet", title: "Duyệt và phát hành phiếu kết quả", who: "Giám đốc (hoặc người được ủy quyền)", need: ["ket_qua.duyet"], match: [/^\/duyet/],
    steps: [
      ["3 · Kiểm và duyệt › thẻ Duyệt phát hành: mẫu bình thường đã chọn sẵn → Duyệt phát hành phiếu đã chọn (40 mẫu một lúc cũng được). PDF tạo chạy nền có tiến độ – vẫn làm việc khác được; một phiếu lỗi không kéo phiếu khác.", "/duyet"],
      ["Mẫu có cảnh báo: bấm Duyệt phát hành… để mở hộp thoại, xem 📄 Xem trước PDF (không đánh số, không lưu) rồi phát hành."],
      ["Còn việc chưa xong (thầu phụ trễ, F1–F4 28 ngày…): chọn phát hành từng phần, chọn lý do (Khách yêu cầu · Chờ thầu phụ · Phép thử dài · Khác). Phần còn lại sau này ra phiếu bổ sung -B1, QR liên kết hai phiếu, tiền không đổi."],
      ["⛔ Chưa phát hành được: cấu hình chưa xác minh 🔴/chưa duyệt, sự không phù hợp đang giữ… – QLKT hoặc Giám đốc xử lý trước."],
      ["Sai sau phát hành: mở trang mẫu › Phát hành bản thay thế (ghi lý do) → kiểm, duyệt lại → phiếu -R1; quét QR phiếu cũ báo “đã bị thay thế”."],
      ["Đổi cách kiểm (A: người thứ hai kiểm / B: người duyệt kiểm luôn): Quản lý › Quản trị › Cấu hình chung – việc chưa kiểm đi theo cách mới, nhật ký ghi lại.", "/quan-tri/cau-hinh-chung"],
    ],
  },
  {
    id: "lam-tron", title: "Một người làm trọn quy trình", who: "Người được cấp quyền Làm trọn · Giám đốc", need: ["ket_qua.cap_lam_tron", "chat_luong.hau_kiem"], match: [/^\/quan-tri\/lam-tron/, /^\/chat-luong\/hau-kiem/],
    steps: [
      ["Khi chỉ còn một người (chiều, ngày nghỉ…): người có quyền Làm trọn quy trình làm hết trên Bàn làm việc của phiếu: Nhận mẫu → Nhập kết quả → Xong → Tự kiểm và phát hành → Trả kết quả → Thu tiền. Không phải đổi cài đặt gì."],
      ["Tự kiểm và phát hành: tick đủ 3 ô (đã đối chiếu số đo, đã xem cảnh báo, thông tin mẫu đúng) và chờ tối thiểu 10 phút sau khi Xong (tránh “nhập xong bấm luôn”). Phiếu in một ô ký “Thử nghiệm và phê duyệt”."],
      ["Muốn người khác kiểm thì bấm Gửi người khác kiểm – việc quay về hàng đợi Kiểm như bình thường."],
      ["Giám đốc cấp/thu hồi quyền: Quản lý › Quản trị › Làm trọn quy trình (theo người, nhóm vật liệu, thời hạn, lý do). Hết hạn giữa chừng → việc chờ người khác kiểm, Giám đốc nhận chuông.", "/quan-tri/lam-tron"],
      ["Hậu kiểm: phiếu tự phát hành vào Quản lý › Chất lượng › Hậu kiểm (kết quả không đạt: bắt buộc 100 %). Giám đốc bấm Đạt hoặc Có vấn đề (tạo sự không phù hợp + bản thay thế). Quá 3 ngày nhắc đỏ.", "/chat-luong/hau-kiem"],
      ["Không có quyền mà bấm tự kiểm: máy chủ chặn và hướng dẫn “cần người khác hoặc Giám đốc”."],
    ],
  },
  {
    id: "tam-dung", title: "Tạm dừng, tiếp tục, đổi hạn, Gấp", who: "Mọi người có quyền tạm dừng", need: ["thu_nghiem.tam_dung"], match: [],
    steps: [
      ["Tạm dừng một việc: khung việc › ⏸ Tạm dừng…; cả phiếu: ⋯ › Tạm dừng cả phiếu. Bắt buộc lý do (chờ khách gửi thêm mẫu, chờ thiết bị, sự không phù hợp…) và người theo dõi."],
      ["Đang ngâm/dưỡng hộ mà dừng: thời gian ngâm vẫn chạy, phần mềm ghi rõ. Dừng quá 3 ngày làm việc → người theo dõi nhận nhắc."],
      ["Tiếp tục: việc về đúng bước trước khi dừng; hạn tự cộng thêm số ngày làm việc đã dừng."],
      ["Đổi hạn riêng một việc: 📅 Đổi hạn… (ghi lý do); hạn phiếu = hạn lớn nhất. Khách cần gấp: ⋯ › Gấp – việc Gấp xếp lên đầu ở mọi danh sách."],
    ],
  },
  {
    id: "tra-ket-qua", title: "Trả kết quả và thu tiền", who: "Tiếp nhận · Kế toán", need: ["tiep_nhan.tao", "tai_chinh.cong_no"], match: [/^\/tiep-nhan\/[^/]+\/tra/, /^\/tra-ket-qua/, /^\/cong-no/],
    steps: [
      ["4 · Trả kết quả và thu tiền › thẻ Chờ trả: mọi phiếu yêu cầu có phiếu kết quả đã phát hành mà chưa trả – bấm Trả kết quả.", "/tra-ket-qua"],
      ["Hoặc trên phiếu: khi có phiếu kết quả phát hành, nút chính của phiếu thành Trả kết quả → chọn các phiếu chưa trả, cách trả, người nhận → Ghi nhận đã trả."],
      ["Còn nợ: phần mềm cảnh báo; muốn vẫn trả phải ghi lý do (lưu nhật ký)."],
      ["Thu tiền: nút chính Thu tiền hoặc thẻ Tiền của phiếu. Ghi sai thì ghi khoản điều chỉnh âm có lý do – không xóa."],
      ["Công nợ theo khách, tuổi nợ, xuất Excel: 4 · Trả kết quả và thu tiền › thẻ Công nợ.", "/cong-no"],
    ],
  },
  {
    id: "dot-nhan", title: "Nhận cùng đợt (nhiều nhóm vật liệu một lần)", who: "Tiếp nhận", need: ["tiep_nhan.tao"], match: [/^\/tiep-nhan\/dot/],
    steps: [
      ["Khách mang gạch + cát + đá cùng lúc: 1 · Nhận mẫu › nút Nhận cùng đợt → chọn khách và các nhóm vật liệu → Tạo đợt nhận. Mỗi nhóm một phiếu, chung một mã đợt DN26-….", "/tiep-nhan/dot/moi"],
      ["Khai mẫu, chọn chỉ tiêu ở từng phiếu (bấm tên phiếu trong Các phiếu trong đợt). Cần thêm nhóm: Thêm phiếu vào đợt."],
      ["Nhận mẫu tất cả: phiếu nào thiếu thông tin được báo riêng, không kéo phiếu khác. In tem cả đợt một lần."],
      ["Thu tiền gộp một lần (tự chia vào từng phiếu, phiếu nhận trước trước). Trả kết quả gộp: tải một gói ZIP chứa nguyên các PDF gốc (QR, mã băm vẫn khớp)."],
    ],
  },
  {
    id: "mau", title: "Trang mẫu, quét tem, mẫu lưu", who: "Mọi người", need: [], match: [/^\/mau\/[^/]+/, /^\/mau-luu/],
    steps: [
      ["Trang mẫu: thanh nhiều đoạn (mỗi đoạn một việc), kết quả, phiếu kết quả, lịch sử số liệu gốc, nhật ký. Mở bằng Ctrl+K gõ mã mẫu hoặc số tem, hoặc quét QR tem."],
      ["Quét tem (📷 hoặc app camera điện thoại): mở mẫu với khung việc tới hạn của mẫu và nút đúng bước (Bắt đầu sấy, Nhập kết quả…)."],
      ["Giao mẫu giữa bộ phận: Giao nhận mẫu (người giao, người nhận, nơi để). In biên bản thử nghiệm (số liệu gốc) để lưu hồ sơ."],
      ["Mẫu lưu sau thử: 4 · Trả kết quả và thu tiền › thẻ Mẫu lưu – hạn lưu, hủy mẫu lưu có ghi nhận.", "/mau-luu"],
    ],
  },
  {
    id: "tra-cuu", title: "Tra cứu và trả lời khách", who: "Mọi người", need: [], match: [/^\/tra-cuu/],
    steps: [
      ["Khách gọi hỏi tiến độ: Ctrl+K gõ số điện thoại (gõ liền hay có dấu cách đều được) hoặc mã → mở phiếu, đọc thanh tiến độ và “dự kiến xong”.", "/tra-cuu"],
      ["Tra cứu: tìm mẫu và phiếu kết quả, lọc theo ngày nhận, nhóm, trạng thái, kết quả; ⬇ Xuất Excel."],
      ["Danh sách việc dạng bảng ở 2 · Thử nghiệm › Giao việc; mẫu lưu và công nợ ở 4 · Trả kết quả và thu tiền."],
    ],
  },
  {
    id: "thue-ngoai", title: "Thuê ngoài (thầu phụ)", who: "Tiếp nhận · Trưởng phòng", need: ["thu_nghiem.thue_ngoai"], match: [/^\/thau-phu/, /^\/danh-muc\/thau-phu/],
    steps: [
      ["Tick Thuê ngoài ở thẻ Chỉ tiêu và giá khi lập phiếu; việc hiện ở cột Thuê ngoài của 2 · Thử nghiệm › Bảng công việc.", "/bang-cong-viec"],
      ["2 · Thử nghiệm › thẻ Thuê ngoài: Ghi đã gửi; khi có kết quả: nhập kết quả, số phiếu gốc, tải phiếu gốc. Người nhận kết quả không bị coi là người thử – vẫn kiểm được.", "/thau-phu"],
      ["Thầu phụ trễ: phát hành từng phần phần đã có, phần thầu phụ vào phiếu bổ sung -B1."],
    ],
  },
  {
    id: "thiet-bi", title: "Thiết bị: hiệu chuẩn, báo hỏng, dùng lại", who: "QLKT · Trưởng phòng", need: ["danh_muc.thiet_bi", "thu_nghiem.tam_dung"], match: [/^\/danh-muc\/thiet-bi/, /^\/danh-muc\/phong/],
    steps: [
      ["Quản lý › Kỹ thuật › Thiết bị: hồ sơ hiệu chuẩn/kiểm định. Thiết bị hết hạn không chọn được khi thử; sắp hết hạn hiện ở Chờ tôi.", "/danh-muc/thiet-bi"],
      ["Máy hỏng: mở thiết bị › Báo hỏng / Ngừng dùng → ghi mô tả, người theo dõi → Báo và tạm dừng … việc (phần mềm báo trước số việc chờ máy này)."],
      ["Sửa xong: Dùng lại (tick Tiếp tục … việc) → các việc tiếp tục, hạn lùi theo số ngày dừng. Hiệu chuẩn lại thì nhập hồ sơ trước."],
    ],
  },
  {
    id: "chat-luong", title: "Cấu hình kỹ thuật và chất lượng", who: "Quản lý kỹ thuật · Giám đốc", need: ["cau_hinh.sua_bang", "cau_hinh.duyet"], match: [/^\/cau-hinh/, /^\/chat-luong\/(?!hau-kiem)/, /^\/danh-muc/],
    steps: [
      ["Quản lý › Kỹ thuật › Cấu hình phép thử: xem công thức, thử tính bằng ca mẫu, xem ca kiểm tra khớp Excel.", "/cau-hinh"],
      ["Sửa bảng mức yêu cầu (ghi căn cứ) → tự tạo bản nháp, chạy lại mọi ca kiểm tra → trình Giám đốc duyệt (chọn ngày hiệu lực). Mẫu nhận trước ngày hiệu lực giữ phiên bản cũ."],
      ["Sổ xác minh: đối chiếu bản gốc tiêu chuẩn, ghi bằng chứng → chuyển 🟢. Mục 🔴 không cho phát hành phiếu. In phiếu đối chiếu để ký.", "/cau-hinh/xac-minh"],
      ["Phát hiện cấu hình/thiết bị sai: Truy vết ảnh hưởng → ghi Sự không phù hợp → các việc liên quan bị giữ, không duyệt được đến khi Giám đốc quyết.", "/chat-luong/truy-vet"],
      ["Báo cáo năm gửi Sở Xây dựng (hạn 15/12): Quản lý › Chất lượng › Báo cáo năm – xuất Excel.", "/chat-luong/bao-cao-nam"],
    ],
  },
  {
    id: "quan-tri", title: "Quản trị", who: "Quản trị hệ thống", need: ["he_thong.nguoi_dung", "he_thong.vai_tro", "he_thong.nhat_ky"], match: [/^\/quan-tri\/(?!lam-tron)/, /^\/bao-mat/, /^\/khong-co-quyen/],
    steps: [
      ["Quản lý › Quản trị › Người dùng: tạo tài khoản, gán vai trò, khóa (không xóa). Vai trò quản lý bắt buộc xác thực 2 lớp.", "/quan-tri/nguoi-dung"],
      ["Vai trò: tick quyền để tạo vai trò mới. Ủy quyền có thời hạn khi Giám đốc vắng (phiếu in “KT. GIÁM ĐỐC”).", "/quan-tri/vai-tro"],
      ["Cấu hình chung: thông tin công ty in phiếu, logo, ngày nghỉ lễ, cách kiểm A/B, in ảnh chữ ký.", "/quan-tri/cau-hinh-chung"],
      ["Nhật ký: mọi đăng nhập và thay đổi, không sửa/xóa được; ⬇ Xuất Excel cho đánh giá viên (ai, gì, lúc nào, trước/sau, lý do).", "/quan-tri/nhat-ky"],
      ["Gặp trang “Bạn chưa có quyền mở trang này”: nhờ Quản trị gán vai trò phù hợp."],
    ],
  },
  {
    id: "su-co", title: "Khi có sự cố", who: "Mọi người", need: [], match: [],
    steps: [
      ["Mất mạng khi nhập: số liệu giữ tạm trên máy, có mạng lại tự gửi; mở lại trang sẽ hỏi khôi phục. Không đóng trình duyệt khi đang báo “Không gửi được”."],
      ["Nhập sai trước khi kiểm: Sửa số liệu… (ghi lý do). Đã kiểm mà thấy sai: người kiểm Bỏ kiểm (lý do) rồi sửa."],
      ["Sai sau phát hành: bản thay thế -R1 (xem phần Duyệt). Không sửa thẳng phiếu đã phát hành."],
      ["Lỗi phần mềm: chụp màn hình, ghi giờ, mã mẫu/số phiếu, gửi người phụ trách phần mềm."],
    ],
  },
];

/** Phần hướng dẫn cho một đường dẫn (nút "?"): biểu thức khớp đầu tiên; không khớp → phần "Bắt đầu" */
export function helpSectionFor(pathname: string): string {
  const p = pathname.split(/[?#]/)[0] || "/";
  return HELP.find((s) => s.match.some((re) => re.test(p)))?.id ?? "bat-dau";
}

/** Phím tắt và mẹo chung, hiện đầu trang Hướng dẫn */
export const HELP_TIPS: [string, string][] = [
  ["Ctrl + K", "Tìm nhanh mã mẫu, số tem, số phiếu, mã đợt, khách, số điện thoại"],
  ["📷", "Quét QR tem để mở mẫu và việc tới hạn"],
  ["Tab / Enter", "Sang ô kế tiếp khi nhập số liệu"],
  ["Esc · Ctrl + Enter", "Đóng khung bên · gửi biểu mẫu đang mở"],
  ["78,96 hoặc 78.96", "Đều được hiểu là số thập phân"],
  ["?", "Mở đúng phần hướng dẫn của màn hình đang xem"],
];
