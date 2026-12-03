import type { Permission } from "./permissions";

/**
 * Nội dung trang Hướng dẫn (Tài liệu 12 – Đợt 4: viết lại theo luồng 3 tầng Phiếu · Mẫu · Chỉ tiêu) và bản đồ nút "?".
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
      ["Menu bên trái đi theo đúng thứ tự công việc: Việc của tôi → 1 · Nhận mẫu → 2 · Chờ thử → 3 · Chờ kiểm → 4 · Chờ duyệt → 5 · Trả và thu tiền → Tra cứu. Mỗi người chỉ thấy bước mình làm."],
      ["Mỗi bước là một danh sách có bộ lọc sẵn (Quá hạn, Gấp, Thử lại…). Lọc hay dùng thì bấm ☆ Lưu bộ lọc này để lần sau bấm một lần. Tick nhiều dòng → thanh thao tác hiện ra (ví dụ Nhập kết quả, Kiểm). Xem dạng Bảng hoặc Thẻ."],
      ["Ba tầng: Phiếu yêu cầu → Mẫu → Chỉ tiêu. Trang nào cũng có thanh tiến trình (xanh ngọc = đã qua, xanh dương = đang ở, xám = chưa tới) và thẻ Liên quan ở cột phải (Phiếu · Mẫu · Chỉ tiêu · Phiếu kết quả…) để đi lên/xuống tầng. Mỗi loại một màu: Phiếu chàm, Mẫu xanh ngọc, Chỉ tiêu cam, Khách tím."],
      ["Phiếu: Nháp / báo giá → Đang thử → Chờ trả → Đã trả → Hoàn tất (thu đủ). Mẫu: Đang thử → Chờ duyệt → Đã phát hành (phần mềm tự đổi). Chỉ tiêu: Chờ thử → Có kết quả → Đã kiểm → Đã phát hành."],
      ["Phần cài đặt (Chất lượng · Kỹ thuật · Danh mục · Quản trị) gom ở khối Quản lý cuối menu – bấm để mở; chỉ hiện với người có quyền."],
      ["Số cạnh Việc của tôi = số việc cần làm ngay. Chuông trên thanh trên = tổng việc cần xử lý theo vai trò (có thể trễ tối đa 30 giây)."],
      ["Ô tìm nhanh (Ctrl + K): gõ đúng một mã mẫu, số tem, số phiếu, số phiếu kết quả hoặc mã lần nhận (DN26-…) thì mở thẳng; gõ tên khách hoặc số điện thoại thì ra danh sách."],
      ["Nút quét mã trên thanh trên: quét QR tem dán trên mẫu bằng camera máy tính bảng → mở mẫu và hiện việc tới hạn cùng nút đúng bước. Máy không có camera thì quét bằng app camera của điện thoại cũng mở đúng chỗ."],
      ["Nút “?” trên thanh trên mở đúng phần hướng dẫn của màn hình bạn đang xem. Bấm vào tên mình để đổi mật khẩu, bật xác thực 2 lớp.", "/bao-mat"],
      ["Màu và ký hiệu trạng thái dùng thống nhất: ▲ chờ thử · ◆ có kết quả – chờ kiểm · ● đã kiểm · ✓ đã phát hành · ⏸ tạm dừng · ✕ hủy. Hạn: đỏ = quá hạn · vàng = hôm nay · xanh = còn hạn."],
    ],
  },
  {
    id: "viec-cua-toi", title: "Việc của tôi", who: "Mọi người", need: [], match: [/^\/viec/, /^\/tong-quan/],
    steps: [
      ["Làm ngay: chỉ tiêu đã tới ngày thử của cả phòng (ai rảnh thì làm), gom theo phép thử, quá hạn và Gấp lên đầu. Bấm Thử cùng lúc ▶ để nhập kết quả nhiều mẫu trên một màn hình.", "/viec"],
      ["Mẫu cần chuẩn bị lâu ngày (dưỡng hộ 28 ngày…) chỉ hiện ở Làm ngay khi tới ngày thử; trước đó nằm ở Sắp tới. Phần mềm không bấm giờ sấy/ngâm – chỉ ghi lại khi nhập kết quả."],
      ["Chờ tôi: việc theo vai của bạn – Tiếp nhận: phiếu nháp/báo giá chưa nhận mẫu, mẫu quá hạn trả, phiếu kết quả chờ trả khách. Kiểm: việc chờ kiểm. Giám đốc: giá lệch chờ duyệt, mẫu chờ duyệt, phiếu chờ hậu kiểm. Kế toán: khách còn nợ. Ngoài ra: thiết bị sắp hết hạn hiệu chuẩn, việc tạm dừng bạn theo dõi. Bấm vào dòng nào là mở đúng danh sách đó."],
      ["Màu theo hạn ở mọi chỗ: đỏ = quá hạn · vàng = hạn hôm nay · xanh = còn hạn. Làm đỏ trước, rồi vàng."],
      ["Ghi nhiệt độ – độ ẩm phòng mỗi sáng ở khung Ghi điều kiện môi trường (mẻ thử trong ngày tự lấy số này)."],
      ["Giám đốc thấy 4 chỉ số ở đầu trang, Trưởng phòng thấy ở thẻ Chỉ số phòng: việc trễ hạn, việc tạm dừng, mẫu chờ duyệt, nợ quá 30 ngày."],
    ],
  },
  {
    id: "phieu-yeu-cau", title: "1 · Nhận mẫu", who: "Tiếp nhận", need: ["tiep_nhan.tao"], match: [/^\/tiep-nhan\/?$/, /^\/tiep-nhan\/moi/, /^\/tiep-nhan\/[^/]+\/bao-gia/],
    steps: [
      ["1 · Nhận mẫu › + Nhận mẫu mới: chọn khách, gõ số phiếu giấy của khách (nếu có), tick các nhóm vật liệu khách gửi, tick Gấp nếu cần → Tạo phiếu & khai mẫu. Một nhóm = một phiếu; nhiều nhóm thì phần mềm tự tách mỗi nhóm một phiếu (số riêng), chung một mã lần nhận DN26-…. Các ô khác tự điền theo hồ sơ khách; mục đích, hợp đồng, chứng nhận, biên bản giao mẫu nằm trong “Thông tin in thêm”.", "/tiep-nhan/moi"],
      ["Thẻ Mẫu: gõ hoặc dán cả bảng từ Excel/email vào lưới (tên nguyên văn khách khai, mác/cỡ hạt, số lượng nhận, số tem). Enter xuống dòng, Tab sang ô. Bấm Thêm … mẫu."],
      ["Thẻ Chỉ tiêu và giá: bấm một gói chỉ tiêu (bộ chỉ tiêu hay dùng – lập ở Quản lý › Danh mục › Gói chỉ tiêu) hoặc tick từng chỉ tiêu → Cập nhật chỉ tiêu. Tick Thuê ngoài cho chỉ tiêu gửi thầu phụ.", "/danh-muc/goi-chi-tieu"],
      ["Sửa giá: bấm giá áp dụng ✎, ghi lý do. Lệch giá danh mục quá giới hạn (mặc định 20 %) vẫn lưu được nhưng hiện Chờ Giám đốc duyệt giá – Giám đốc bấm Duyệt giá rồi mới Nhận mẫu được (Giám đốc nhận chuông)."],
      ["Báo giá: trên phiếu nháp bấm ⋯ › In báo giá → In / lưu PDF gửi khách. Khách đồng ý thì khai mẫu và Nhận mẫu trên chính phiếu đó."],
      ["Đọc khối Xem xét năng lực ngay dưới tiêu đề: ⚠ cấu hình chưa xác minh 🔴, không ai có chứng chỉ, thiết bị hết hạn… Có cảnh báo thì thống nhất với khách và ghi cách xử lý vào ô bên cạnh nút Nhận mẫu."],
      ["Bấm Nhận mẫu → phần mềm cấp số phiếu, mã mẫu, hạn từng việc; cảnh báo được ghi vào nhật ký phiếu và báo chuông cho người liên quan."],
      ["In tem: ⋯ › In tem. Dán tem QR lên túi/khay, viết mã ngắn lên từng viên."],
      ["Danh sách phiếu (1 · Nhận mẫu) có bộ lọc sẵn: Đang thử · Chờ phát hành · Chờ trả · Còn nợ · Tạm dừng · Nháp / báo giá; lưu bộ lọc hay dùng bằng ☆; tick nhiều phiếu để gắn/bỏ Gấp.", "/tiep-nhan"],
    ],
  },
  {
    id: "ban-lam-viec", title: "Bàn làm việc của phiếu", who: "Mọi người", need: [], match: [/^\/tiep-nhan\/(?!moi|dot)[^/]+\/?$/],
    steps: [
      ["Mọi việc của một phiếu làm trên một trang. Trên cùng là thanh bước: Nháp / báo giá › Đang thử › Chờ trả › Đã trả › Hoàn tất (thu đủ). Phiếu còn chỉ tiêu chưa phát hành thì vẫn ở Đang thử."],
      ["Bên phải tiêu đề luôn có MỘT nút chính theo việc cần làm tiếp: Nhận mẫu → Duyệt phát hành … mẫu / Phát hành phần đã kiểm → Trả kết quả → Thu tiền. Thao tác ít dùng ở nút ⋯ (thêm/hủy mẫu, chỉ tiêu, tạm dừng cả phiếu, Gấp, in tem, biên bản thử nghiệm, hủy phiếu)."],
      ["Thẻ Tiến độ: ma trận mẫu × chỉ tiêu. Bấm một ô để mở khung chỉ tiêu bên phải (hoặc “mở trang chỉ tiêu ↗”): hạn, chuẩn bị, kết quả, số đo gốc, và các nút Nhập kết quả · Kiểm · Đổi hạn… · Tạm dừng… · Trả lại / yêu cầu thử lại… · Hủy việc…"],
      ["Các thẻ khác: Mẫu · Chỉ tiêu và giá · Phiếu kết quả · Tiền · Tệp. Đường dẫn trên thanh địa chỉ giữ đúng thẻ và việc đang mở – gửi cho đồng nghiệp là họ mở đúng chỗ."],
      ["Cột Nhật ký bên phải: ghi chú, @nhắc tên đồng nghiệp (họ nhận chuông), đính tệp. Mọi thay đổi của phiếu cũng hiện ở đây."],
    ],
  },
  {
    id: "cho-thu", title: "2 · Chờ thử và nhập kết quả", who: "Thử nghiệm viên", need: ["thu_nghiem.nhap"], match: [/^\/cho-thu/, /^\/phien-thu/],
    steps: [
      ["2 · Chờ thử: mọi chỉ tiêu chưa có kết quả, Gấp và hạn sớm lên đầu. Không giao việc – ai rảnh thì làm. Lọc sẵn: Quá hạn · Gấp · Thử lại / bị trả lại · Tạm dừng; lọc theo phép thử.", "/cho-thu"],
      ["Tick một hoặc nhiều mẫu CÙNG phép thử → Nhập kết quả ▶. Phần mềm tự tạo mẻ thử, tự điền thiết bị và môi trường đã dùng trong ngày (lần đầu trong ngày thì chọn thiết bị)."],
      ["Chuẩn bị (sấy, ngâm, dưỡng hộ): phần mềm KHÔNG bấm giờ. Ở mỗi mẫu có dòng Chuẩn bị ghi yêu cầu theo tiêu chuẩn và một ô để ghi thực tế (không bắt buộc), ví dụ “sấy từ 8h 28/11, đủ 24 giờ, 105 °C”. Cột “Thử từ” cho biết ngày thử sớm nhất theo kế hoạch."],
      ["Nhập số đo gốc từng viên: máy tính ngay, loại viên lệch, so mức yêu cầu. Ô đỏ = nghi gõ nhầm đơn vị. 78,96 hay 78.96 đều được. Số liệu từ máy thử/Excel: dán cả cột vào ô đầu."],
      ["Bấm Xong ✓ từng mẫu, hoặc Xong tất cả mẫu đủ số ✓ ở cuối trang – người bấm Xong được ghi là người làm. Mẻ tự đóng khi mọi việc đã Xong hoặc bỏ ra."],
      ["Mẫu vỡ/không thử được: Không thử được… (ghi lý do) → tự tạo lần thử mới. ≥ 2 viên lệch → tự tạo lần thử lại với mẫu dự phòng; thiếu dự phòng thì việc tự tạm dừng và Tiếp nhận nhận chuông."],
      ["Hai người cùng mở một việc: người sau thấy “đang được … nhập”, chỉ xem; cần làm thay thì bấm Tiếp quản (ghi nhật ký). Sửa số đã Xong: Sửa số liệu… (bắt buộc lý do) – số cũ giữ trong lịch sử. Ghi giấy: lọc theo phép thử → In phiếu ghi giấy."],
    ],
  },
  {
    id: "chi-tieu", title: "Trang chỉ tiêu và tra cứu chỉ tiêu", who: "Mọi người làm thí nghiệm", need: [], match: [/^\/chi-tieu/],
    steps: [
      ["Trang chỉ tiêu: một chỉ tiêu của một mẫu – thanh 4 bước Chờ thử → Có kết quả → Đã kiểm → Đã phát hành, nút đúng bước, kết quả cạnh mức yêu cầu, số đo gốc, chuẩn bị. Nút ↑ Phiếu, ↑ Mẫu để đi lên tầng trên."],
      ["Mọi lối vào đều tới trang này: bấm một dòng ở Chờ thử / Chờ kiểm, ô ma trận trên phiếu, chỉ tiêu trên trang mẫu, quét tem."],
      ["Tra cứu chỉ tiêu: mọi chỉ tiêu ở mọi bước, lọc theo bước, phép thử, gõ tìm – thay cho thẻ Kết quả cũ.", "/chi-tieu"],
      ["Kết quả theo cả mẫu (kèm số phiếu kết quả, xuất Excel): Tra cứu.", "/tra-cuu"],
    ],
  },
  {
    id: "kiem", title: "3 · Chờ kiểm", who: "Trưởng phòng / người được giao kiểm", need: ["ket_qua.soat_xet"], match: [/^\/cho-kiem/, /^\/soat-xet/],
    steps: [
      ["3 · Chờ kiểm: kiểm TỪNG chỉ tiêu ngay khi có kết quả – không chờ cả mẫu. Cũ nhất lên đầu; mỗi dòng có kết quả cạnh mức yêu cầu (✓/✗), Đạt/Không đạt, số cờ cảnh báo, người nhập.", "/cho-kiem"],
      ["Đúng: tick các dòng → Kiểm ✓ (có cảnh báo cần xác nhận thì tick “Đã xem các cảnh báo”). Lọc sẵn: Có cờ cảnh báo · Không đạt · Tôi đã nhập."],
      ["Sai: bấm vào chỉ tiêu → Trả lại (chỉ việc đó quay về người thử, ghi lý do) hoặc Yêu cầu thử lại (lần cũ ghi “không dùng – lý do”)."],
      ["Người nhập không tự kiểm việc của mình (bốn mắt) – máy chủ chặn. Người có quyền Làm trọn quy trình thấy dòng “Tự kiểm và phát hành…” ở đầu danh sách."],
    ],
  },
  {
    id: "duyet", title: "4 · Chờ duyệt – duyệt và phát hành phiếu kết quả", who: "Giám đốc (hoặc người được ủy quyền)", need: ["ket_qua.duyet"], match: [/^\/duyet/],
    steps: [
      ["Mẫu có 3 bước, phần mềm tự đổi: Đang thử → Chờ duyệt (mọi chỉ tiêu đã kiểm) → Đã phát hành. Mỗi mẫu ở 4 · Chờ duyệt ghi “x/y chỉ tiêu đã kiểm”."],
      ["4 · Chờ duyệt: mẫu không cảnh báo đã chọn sẵn, mẫu có cảnh báo hoặc không đạt thì xem kỹ rồi tự tick → Duyệt phát hành phiếu đã chọn (duyệt nhiều mẫu một lần; 40 mẫu cũng được). PDF tạo chạy nền có tiến độ – vẫn làm việc khác được; một phiếu lỗi không kéo phiếu khác.", "/duyet"],
      ["Muốn xem kỹ một mẫu: bấm Mở hộp thoại phát hành, xem Xem trước PDF (không đánh số, không lưu) rồi phát hành."],
      ["Còn chỉ tiêu chưa xong (thầu phụ trễ, mẫu 28 ngày…): chọn phát hành từng phần, chọn lý do (Khách yêu cầu · Chờ thầu phụ · Phép thử dài · Khác). Phần mềm tự ghi phần còn lại trên trang mẫu và trang phiếu; khi phần đó xong và được kiểm, mẫu lại vào 4 · Chờ duyệt và ra phiếu bổ sung -B1 (QR liên kết hai phiếu, tiền không đổi)."],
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
      ["Muốn người khác kiểm thì bấm Gửi người khác kiểm – việc ở lại 3 · Chờ kiểm như bình thường."],
      ["Giám đốc cấp/thu hồi quyền: Quản lý › Quản trị › Làm trọn quy trình (theo người, nhóm vật liệu, thời hạn, lý do). Hết hạn giữa chừng → việc chờ người khác kiểm, Giám đốc nhận chuông.", "/quan-tri/lam-tron"],
      ["Hậu kiểm: phiếu tự phát hành vào Quản lý › Chất lượng › Hậu kiểm (kết quả không đạt: bắt buộc 100 %). Giám đốc bấm Đạt hoặc Có vấn đề (tạo sự không phù hợp + bản thay thế). Quá 3 ngày nhắc đỏ.", "/chat-luong/hau-kiem"],
      ["Không có quyền mà bấm tự kiểm: máy chủ chặn và hướng dẫn “cần người khác hoặc Giám đốc”."],
    ],
  },
  {
    id: "tam-dung", title: "Tạm dừng, tiếp tục, đổi hạn, Gấp", who: "Mọi người có quyền tạm dừng", need: ["thu_nghiem.tam_dung"], match: [],
    steps: [
      ["Tạm dừng một việc: khung việc › ⏸ Tạm dừng…; cả phiếu: ⋯ › Tạm dừng cả phiếu. Bắt buộc lý do (chờ khách gửi thêm mẫu, chờ thiết bị, sự không phù hợp…) và người theo dõi."],
      ["Dừng quá 3 ngày làm việc → người theo dõi nhận nhắc. Việc đang dừng xem ở 2 · Chờ thử › bộ lọc Tạm dừng.", "/cho-thu?loc=tam_dung"],
      ["Tiếp tục: việc về đúng bước trước khi dừng; hạn tự cộng thêm số ngày làm việc đã dừng."],
      ["Đổi hạn riêng một việc: Đổi hạn… (ghi lý do); hạn phiếu = hạn lớn nhất. Khách cần gấp: ⋯ › Gấp – việc Gấp xếp lên đầu ở mọi danh sách."],
    ],
  },
  {
    id: "tra-ket-qua", title: "Trả kết quả và thu tiền", who: "Tiếp nhận · Kế toán", need: ["tiep_nhan.tao", "tai_chinh.cong_no"], match: [/^\/tiep-nhan\/[^/]+\/tra/, /^\/tra-ket-qua/, /^\/cong-no/],
    steps: [
      ["5 · Trả và thu tiền › thẻ Chờ trả: phiếu yêu cầu có phiếu kết quả đã phát hành mà chưa trả, kèm số còn nợ. Trả một phiếu: bấm Trả kết quả. Trả nhiều phiếu một lần: tick các phiếu → chọn cách trả, người nhận → Trả kết quả ✓.", "/tra-ket-qua"],
      ["Hoặc trên phiếu: khi có phiếu kết quả phát hành, nút chính của phiếu thành Trả kết quả → chọn các phiếu chưa trả, cách trả, người nhận → Ghi nhận đã trả."],
      ["Còn nợ vẫn trả được (linh hoạt): phần mềm nhắc số nợ, ô ghi chú không bắt buộc; nhật ký ghi lại số nợ lúc trả."],
      ["Thu theo từng phiếu: nút chính Thu tiền hoặc thẻ Tiền của phiếu. Ghi sai thì ghi khoản điều chỉnh âm có lý do – không xóa."],
      ["Khách trả gộp nhiều phiếu: thẻ Công nợ › bấm tên khách → tick các phiếu → nhập tổng số tiền, ngày, cách thu → Thu gộp. Phần mềm tự chia vào phiếu nợ cũ nhất trước, không cho thu quá số nợ.", "/cong-no"],
    ],
  },
  {
    id: "dot-nhan", title: "Một lần nhận nhiều nhóm vật liệu (mã lần nhận)", who: "Tiếp nhận", need: ["tiep_nhan.tao"], match: [/^\/tiep-nhan\/dot/],
    steps: [
      ["Khách mang gạch + cát + đá cùng lúc: 1 · Nhận mẫu › + Nhận mẫu mới → tick cả 3 nhóm. Phần mềm tự tách mỗi nhóm một phiếu (số riêng), chung một mã lần nhận DN26-… và cùng số phiếu giấy của khách.", "/tiep-nhan/moi"],
      ["Khai mẫu, chọn chỉ tiêu ở từng phiếu (bấm tên phiếu trong “Các phiếu trong lần nhận”, hoặc bấm nhãn ▦ Lần nhận DN26-… trên một phiếu để mở trang chung). Cần thêm nhóm: Thêm phiếu vào lần nhận."],
      ["Nhận mẫu tất cả: phiếu nào thiếu thông tin được báo riêng, không kéo phiếu khác. In tem cả lần nhận một lần."],
      ["Thu tiền gộp một lần (tự chia vào từng phiếu, phiếu nhận trước trước). Trả kết quả gộp: tải một gói ZIP chứa nguyên các PDF gốc (QR, mã băm vẫn khớp)."],
    ],
  },
  {
    id: "mau", title: "Trang mẫu và quét tem", who: "Mọi người", need: [], match: [/^\/mau\/[^/]+/],
    steps: [
      ["Trang mẫu: thanh 3 bước Đang thử → Chờ duyệt → Đã phát hành, nút ↑ Phiếu và số chỉ tiêu, phiếu kết quả (đủ / từng phần / bổ sung / thay thế), lịch sử số liệu gốc, nhật ký. Mở bằng Ctrl+K gõ mã mẫu hoặc số tem, hoặc quét QR tem."],
      ["Quét tem (nút quét mã hoặc app camera điện thoại): mở mẫu với các chỉ tiêu còn mở và nút đúng bước (Nhập kết quả, Kiểm, Duyệt…)."],
      ["Giao mẫu giữa bộ phận: Giao nhận mẫu (người giao, người nhận, nơi để). In biên bản thử nghiệm (số liệu gốc) để lưu hồ sơ."],
    ],
  },
  {
    id: "tra-cuu", title: "Tra cứu và trả lời khách", who: "Mọi người", need: [], match: [/^\/tra-cuu/],
    steps: [
      ["Khách gọi hỏi tiến độ: Ctrl+K gõ số điện thoại (gõ liền hay có dấu cách đều được) hoặc mã → mở phiếu, đọc thanh tiến độ và “dự kiến xong”.", "/tra-cuu"],
      ["Tra cứu › thẻ Mẫu: tìm mẫu và phiếu kết quả, lọc theo ngày nhận, nhóm, trạng thái, kết quả; ⬇ Xuất Excel."],
      ["Tra cứu › thẻ Chỉ tiêu: mọi chỉ tiêu ở mọi bước. Công nợ ở 5 · Trả và thu tiền. Mẫu lưu sau thử ghi sổ ngoài (phần mềm không quản lý).", "/chi-tieu"],
    ],
  },
  {
    id: "thue-ngoai", title: "Thuê ngoài (thầu phụ)", who: "Tiếp nhận · Trưởng phòng", need: ["thu_nghiem.thue_ngoai"], match: [/^\/thau-phu/, /^\/danh-muc\/thau-phu/],
    steps: [
      ["Tick Thuê ngoài ở thẻ Chỉ tiêu và giá khi lập phiếu; việc hiện ở Tra cứu chỉ tiêu › bộ lọc Thuê ngoài.", "/chi-tieu?loc=thue_ngoai"],
      ["2 · Chờ thử › nút 🚚 Thuê ngoài: Ghi đã gửi; khi có kết quả: nhập kết quả, số phiếu gốc, tải phiếu gốc. Người nhận kết quả không bị coi là người thử – vẫn kiểm được.", "/thau-phu"],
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

/** Luồng công việc 3 tầng (Tài liệu 12 mục 4) – hiện đầu trang Hướng dẫn: [mục menu, tầng, ai làm, việc chính, đường dẫn] */
export const HELP_FLOW: [string, string, string, string, string][] = [
  ["1 · Nhận mẫu", "Phiếu", "Tiếp nhận", "Lập phiếu (nhiều nhóm tự tách), khai mẫu, chọn gói chỉ tiêu, báo giá, Nhận mẫu, in tem", "/tiep-nhan"],
  ["2 · Chờ thử", "Chỉ tiêu", "Thử nghiệm viên", "Tick 1 hoặc nhiều mẫu cùng phép thử → nhập số đo gốc → Xong", "/cho-thu"],
  ["3 · Chờ kiểm", "Chỉ tiêu", "Trưởng phòng / người kiểm", "Kiểm từng chỉ tiêu ngay khi có kết quả · Trả lại · Thử lại", "/cho-kiem"],
  ["4 · Chờ duyệt", "Mẫu", "Giám đốc", "Duyệt từng mẫu hoặc nhiều mẫu; phát hành đủ hoặc từng phần", "/duyet"],
  ["5 · Trả và thu tiền", "Phiếu", "Tiếp nhận · Kế toán", "Trả nhiều phiếu một lần; thu từng phiếu hoặc thu gộp", "/tra-ket-qua"],
];

/** "Làm nhanh" theo vai: vài bước chính, hiện đầu trang Hướng dẫn cho người có quyền đó. Bản có hình: public/so-tay-asia-lims.pdf (Tài liệu 14) */
export const HELP_QUICK: { who: string; need: Permission; steps: HelpStep[] }[] = [
  { who: "Tiếp nhận – nhận mẫu", need: "tiep_nhan.tao", steps: [["+ Nhận mẫu mới: chọn khách, tick nhóm vật liệu.", "/tiep-nhan/moi"], ["Khai mẫu vào lưới, bấm Thêm mẫu."], ["Thẻ Chỉ tiêu và giá: bấm gói, hoặc tick chỉ tiêu rồi Cập nhật."], ["Có ⚠ Xem xét năng lực thì ghi cách xử lý, rồi bấm Nhận mẫu."], ["⋯ › In tem, dán lên mẫu."]] },
  { who: "Thử nghiệm viên – nhập kết quả", need: "thu_nghiem.nhap", steps: [["Chờ thử: tick các mẫu cùng phép thử → Nhập kết quả.", "/cho-thu"], ["Lần đầu trong ngày: chọn thiết bị, ghi nhiệt độ – độ ẩm."], ["Gõ số đo từng viên, máy tự tính."], ["Bấm Xong ✓."]] },
  { who: "Trưởng phòng – kiểm", need: "ket_qua.soat_xet", steps: [["Chờ kiểm: so kết quả với mức yêu cầu.", "/cho-kiem"], ["Đúng: tick → Kiểm ✓."], ["Sai: bấm tên chỉ tiêu → Trả lại hoặc Yêu cầu thử lại."]] },
  { who: "Giám đốc – duyệt", need: "ket_qua.duyet", steps: [["Chờ duyệt: Xem trước PDF với mẫu có cảnh báo.", "/duyet"], ["Tick mẫu cần phát hành."], ["Duyệt phát hành phiếu đã chọn."]] },
  { who: "Trả kết quả và thu tiền", need: "tai_chinh.cong_no", steps: [["Chờ trả: tải PDF gửi khách, rồi bấm Trả kết quả để ghi nhận.", "/tra-ket-qua"], ["Thu một phiếu: thẻ Tiền của phiếu → Ghi thu."], ["Thu gộp: Công nợ → bấm tên khách → Thu gộp.", "/cong-no"]] },
];

/** Phím tắt và mẹo chung, hiện đầu trang Hướng dẫn */
export const HELP_TIPS: [string, string][] = [
  ["Ctrl + K", "Tìm nhanh mã mẫu, số tem, số phiếu, mã lần nhận, khách, số điện thoại"],
  ["Quét mã", "Quét QR tem để mở mẫu và việc tới hạn"],
  ["Tab / Enter", "Sang ô kế tiếp khi nhập số liệu"],
  ["Esc · Ctrl + Enter", "Đóng khung bên · gửi biểu mẫu đang mở"],
  ["78,96 hoặc 78.96", "Đều được hiểu là số thập phân"],
  ["?", "Mở đúng phần hướng dẫn của màn hình đang xem"],
];
