# Sinh cấu hình B4 (gạch đất sét + cốt liệu lớn) – số liệu ca kiểm tra lấy từ Excel ASIA.
# Chạy: python -X utf8 data/tools/gen-config-b4.py  (từ thư mục app). Sau đó: npm run db:migrate để nạp thành bản nháp.
import json, os

def w(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w', encoding='utf-8').write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")

T = True; F = False

# ---------- GẠCH ĐẤT SÉT ----------
hut = json.load(open('cau-hinh/bieu-mau/gach-dat-set-hut-nuoc.json', encoding='utf-8'))
hut['cases'] = [
    {"name": "Mẫu 67 – theo TCVN 6355-4 (chia khối lượng khô)", "source": "Excel gạch xây, sheet 67 (18901.26) – Excel cũ ra 9,5 % do chia khối lượng sau ngâm (L1)",
     "sample": {}, "inputs": {"m0": [1903, 1912, 1899, 1926, 1926], "m1": [2100, 2115, 2088, 2130, 2132]}, "expect": {"X_tb": 10.4, "pass": T}},
    {"name": "Vượt 16 % → không đạt", "source": "Ca tự tạo", "sample": {},
     "inputs": {"m0": [2000] * 5, "m1": [2340, 2350, 2330, 2345, 2335]}, "expect": {"X_tb": 17.0, "pass": F}},
]
hut['stages'] = [{"name": "Sấy 105–110 °C đến khối lượng không đổi (2 lần cân cách ≥ 3 h, chênh ≤ 0,2 %)", "hours": 24}, {"name": "Để nguội", "hours": 2},
                 {"name": "Ngâm nước 27 ± 2 °C, mực nước cao hơn mẫu ≥ 20 mm", "hours": 24}, {"name": "Lau mặt, cân trong ≤ 3 phút sau khi vớt"}]
hut['inputs'][1]['label'] = "Khối lượng viên sau khi ngâm nước"
w('cau-hinh/bieu-mau/gach-dat-set-hut-nuoc.json', hut)

w('cau-hinh/bieu-mau/gach-dat-set-uon.json', {
    "code": "BM-GACH-UON", "version": 1, "name": "Gạch xây – cường độ bền uốn", "standard": "TCVN 6355-3:2009", "parameterCodes": ["CT-07-03"],
    "rows": {"count": 5, "label": "Viên"},
    "sampleParams": [{"key": "mac", "label": "Mác gạch công bố", "unit": "MPa"}],
    "inputs": [
        {"key": "b", "label": "Chiều rộng", "unit": "mm", "perRow": T, "range": [40, 300]},
        {"key": "h", "label": "Chiều cao", "unit": "mm", "perRow": T, "range": [20, 300]},
        {"key": "P", "label": "Lực phá hủy", "unit": "kN", "perRow": T, "range": [0.1, 200]},
        {"key": "L", "label": "Khoảng cách gối", "unit": "mm", "perRow": F, "range": [50, 400]}],
    "formulas": [{"key": "Ru", "label": "Cường độ uốn từng viên", "unit": "MPa", "perRow": T, "expr": "3 * P * L / (2 * b * h ^ 2) * 1000"}],
    "results": [
        {"key": "Ru_tb", "label": "Cường độ uốn trung bình", "unit": "MPa", "expr": "TRUNG_BINH(Ru)", "step": 0.1},
        {"key": "Ru_min", "label": "Cường độ uốn nhỏ nhất của một viên", "unit": "MPa", "expr": "NHO_NHAT(Ru)", "step": 0.1}],
    "warnings": [{"code": "SAI_LECH_PP", "level": "canh_bao", "when": "L < 150 or L > 200",
                  "message": "Khoảng cách gối ngoài 150–200 mm – chiều dài mẫu không phù hợp để thử theo TCVN 6355-3; nếu vẫn thử phải ghi sai lệch phương pháp trên phiếu"}],
    "requirementSet": "YC-GACH-DAT-SET", "verification": ["V04", "V05"],
    "stages": [{"name": "Ngâm/dưỡng mẫu, trát gối", "days": 3}, {"name": "Uốn mẫu", "hours": 1}],
    "cases": [
        {"name": "Mẫu 67 – gạch mác 10", "source": "Excel gạch xây, sheet 67 (Excel làm tròn 0,01: TB 2,23)", "sample": {"mac": 10},
         "inputs": {"b": [95, 94, 96, 94, 94], "h": [55, 55, 54, 56, 55], "P": [2.88, 2.74, 2.06, 3.18, 3.33], "L": 150}, "expect": {"Ru_tb": 2.2, "Ru_min": 1.7, "pass": T}},
        {"name": "Khoảng gối 120 mm → cảnh báo sai lệch phương pháp", "source": "Ca tự tạo", "sample": {"mac": 10},
         "inputs": {"b": [95, 94, 96, 94, 94], "h": [55, 55, 54, 56, 55], "P": [2.88, 2.74, 2.06, 3.18, 3.33], "L": 120}, "expect": {"flags": "SAI_LECH_PP"}}],
    "notes": "Công thức 3PL/(2bh²), làm tròn 0,1 MPa theo thông lệ – chờ QLKT đối chiếu TCVN 6355-3 bản gốc (V04): khoảng gối, có loại viên lệch hay không, độ chính xác báo cáo."})

yc = json.load(open('cau-hinh/muc-yeu-cau/gach-dat-set.json', encoding='utf-8'))
yc['rules'] = [r for r in yc['rules'] if not r['key'].startswith('uon')]
yc['rules'][2:2] = [
    {"key": "uon_tb", "label": "Cường độ uốn trung bình", "result": "Ru_tb", "op": ">=", "by": "mac", "table": {"5": 1.6, "7.5": 1.8, "10": 2.2, "12.5": 2.5, "15": 2.8, "20": 3.4}, "print": "≥ {v} MPa"},
    {"key": "uon_min", "label": "Cường độ uốn nhỏ nhất một viên", "result": "Ru_min", "op": ">=", "by": "mac", "table": {"5": 0.8, "7.5": 0.9, "10": 1.1, "12.5": 1.2, "15": 1.4, "20": 1.7}, "print": "≥ {v} MPa"}]
yc['verification'] = ["V05"]
w('cau-hinh/muc-yeu-cau/gach-dat-set.json', yc)

# ---------- CỐT LIỆU LỚN ----------
CO_HAT = ["5-10", "5-20", "5-40", "5-70", "10-40", "10-70", "20-70"]
co_hat = {"key": "co_hat", "label": "Cỡ hạt", "unit": "mm", "options": [{"value": c, "label": c + " mm"} for c in CO_HAT]}
cap_bt = {"key": "cap_bt", "label": "Cấp bê tông dự kiến", "options": [
    {"value": "tren_B30", "label": "Trên B30"}, {"value": "B25_B30", "label": "Trên B25 đến B30"}, {"value": "B15_B25", "label": "B15 đến B25"}, {"value": "duoi_B15", "label": "Dưới B15"}]}
loai = {"key": "loai", "label": "Loại cốt liệu", "options": [{"value": "da_dam", "label": "Đá dăm"}, {"value": "soi", "label": "Sỏi"}, {"value": "soi_dam", "label": "Sỏi dăm"}]}
loai_da = {"key": "loai_da_goc", "label": "Loại đá gốc", "options": [{"value": "tram_tich", "label": "Trầm tích"}, {"value": "xam_nhap", "label": "Phún xuất xâm nhập, biến chất"}, {"value": "phun_trao", "label": "Phún xuất phun trào"}]}
muc_dich = {"key": "muc_dich", "label": "Dùng cho", "options": [{"value": "ung_suat_truoc", "label": "BT ứng suất trước / BTCT (theo Excel)"}, {"value": "thong_thuong", "label": "BT, vữa thông thường"}]}
SIEVES = {"5-10": ["10", "5", "<5"], "5-20": ["20", "10", "5", "<5"], "5-40": ["40", "20", "5", "<5"], "5-70": ["70", "40", "5", "<5"],
          "10-40": ["40", "20", "10", "<10"], "10-70": ["70", "40", "10", "<10"], "20-70": ["70", "40", "20", "<20"]}
ENV = {k: ({v[0]: [0, 10], v[1]: [40, 70], v[2]: [90, 100]} if len(v) == 4 else {v[0]: [0, 10], v[1]: [90, 100]}) for k, v in SIEVES.items()}

w('cau-hinh/bieu-mau/cll-thanh-phan-hat.json', {
    "code": "BM-CLL-TPH", "version": 1, "name": "Cốt liệu lớn – thành phần hạt", "standard": "TCVN 7572-2:2006", "parameterCodes": ["CT-03-01"],
    "rows": {"count": 0, "label": "Sàng", "by": "co_hat", "sets": SIEVES}, "sampleParams": [co_hat],
    "inputs": [{"key": "sot_g", "label": "Lượng sót trên sàng", "unit": "g", "perRow": T, "range": [0, 100000]}],
    "formulas": [
        {"key": "tong", "label": "Tổng khối lượng", "unit": "g", "perRow": F, "expr": "TONG(sot_g)"},
        {"key": "sot_pt", "label": "Sót riêng", "unit": "%", "perRow": T, "expr": "sot_g * 100 / tong"},
        {"key": "tich_luy", "label": "Sót tích lũy", "unit": "%", "perRow": F, "series": T, "expr": "CONG_DON(sot_pt)"}],
    "results": [
        {"key": "sot_rieng", "label": "Lượng sót riêng trên sàng", "unit": "%", "expr": "sot_pt", "step": 0.1, "perRow": T},
        {"key": "tich_luy_kq", "label": "Lượng sót tích lũy trên sàng", "unit": "%", "expr": "tich_luy", "step": 0.1, "perRow": T}],
    "requirementSet": "YC-CLL", "verification": ["V10", "V13", "V18"],
    "stages": [{"name": "Sấy mẫu đến khối lượng không đổi", "hours": 24}, {"name": "Sàng, cân"}],
    "cases": [
        {"name": "Đá 5-10", "source": "Excel cốt liệu lớn, sheet ĐÁ 5-10 (10.10) STT 62 (Excel 2 số lẻ: 6,48 / 95,26 / 100)", "sample": {"co_hat": "5-10"}, "inputs": {"sot_g": [216, 2957, 158]}, "expect": {"tich_luy_kq": [6.5, 95.3, 100], "pass": T}},
        {"name": "Đá 5-20", "source": "Excel sheet ĐÁ 5-20 (10.10) – 4,00 / 50,87 / 96,80 / 100", "sample": {"co_hat": "5-20"}, "inputs": {"sot_g": [251, 2941, 2882, 201]}, "expect": {"tich_luy_kq": [4.0, 50.9, 96.8, 100], "pass": T}},
        {"name": "Đá 10-40", "source": "Excel sheet ĐÁ 10-40 (7.10) – 7,38 / 53,92 / 95,16 / 100", "sample": {"co_hat": "10-40"}, "inputs": {"sot_g": [473, 2983, 2644, 310]}, "expect": {"tich_luy_kq": [7.4, 53.9, 95.2, 100], "pass": T}},
        {"name": "Đá 20-70", "source": "Excel sheet ĐÁ 20-70 (7.10) – 9,02 / 55,63 / 93,66 / 100", "sample": {"co_hat": "20-70"}, "inputs": {"sot_g": [1089, 5628, 4591, 766]}, "expect": {"tich_luy_kq": [9.0, 55.6, 93.7, 100], "pass": T}},
        {"name": "Sót trên Dmax 15 % → ngoài bao cấp phối", "source": "Ca tự tạo", "sample": {"co_hat": "5-20"}, "inputs": {"sot_g": [900, 2500, 2500, 100]}, "expect": {"pass": F}}],
    "notes": "Bộ sàng và bao cấp phối theo TCVN 7570:2006 (Bảng 3) như trong Excel ASIA; hàng cuối là phần lọt sàng Dmin. Báo cáo 0,1 % (Tài liệu 03 mục 5.3) – Excel đang in 2 số lẻ."})

w('cau-hinh/bieu-mau/cll-bun-bui-set.json', {
    "code": "BM-CLL-BUN", "version": 1, "name": "Cốt liệu lớn – hàm lượng bùn, bụi, sét", "standard": "TCVN 7572-8:2006", "parameterCodes": ["CT-03-06"],
    "rows": {"count": 2, "label": "Lần", "labels": ["1", "2"]}, "sampleParams": [cap_bt],
    "inputs": [{"key": "m1", "label": "Khối lượng mẫu trước khi rửa", "unit": "g", "perRow": T, "range": [100, 50000]},
               {"key": "m2", "label": "Khối lượng mẫu sau khi rửa, sấy", "unit": "g", "perRow": T, "range": [100, 50000]}],
    "formulas": [{"key": "bbs", "label": "Bùn bụi sét từng lần", "unit": "%", "perRow": T, "expr": "(m1 - m2) / m1 * 100"}],
    "results": [{"key": "bbs_tb", "label": "Hàm lượng bùn, bụi, sét", "unit": "%", "expr": "TRUNG_BINH(bbs)", "step": 0.1}],
    "warnings": [{"code": "K02", "level": "canh_bao", "when": "LON_NHAT(bbs) - NHO_NHAT(bbs) > 0.5", "message": "Hai lần thử chênh nhau > 0,5 % – kiểm tra lại thao tác rửa/sấy"}],
    "requirementSet": "YC-CLL", "verification": ["V10", "V18"],
    "stages": [{"name": "Sấy mẫu", "hours": 24}, {"name": "Ngâm, rửa đến nước trong", "hours": 2}, {"name": "Sấy lại, cân", "hours": 24}],
    "cases": [
        {"name": "Đá 5-10, cấp BT trên B30", "source": "Excel STT 62: M1 642 → 636,29 g; M2 708 → 701,27 g (Excel 0,89 / 0,95 → TB 0,92)", "sample": {"cap_bt": "tren_B30"},
         "inputs": {"m1": [642, 708], "m2": [636.29, 701.27]}, "expect": {"bbs_tb": 0.9, "pass": T}},
        {"name": "Chưa khai cấp bê tông → in đủ các mức, không kết luận", "source": "Ca tự tạo", "sample": {}, "inputs": {"m1": [642, 708], "m2": [636.29, 701.27]}, "expect": {"bbs_tb": 0.9}}],
    "notes": "Excel hiện gõ thẳng % bùn bụi sét rồi tính ngược khối lượng sau rửa – phần mềm bắt buộc nhập khối lượng cân thực tế (quy tắc số đo gốc bắt buộc)."})

w('cau-hinh/bieu-mau/cll-thoi-det.json', {
    "code": "BM-CLL-THOI-DET", "version": 1, "name": "Cốt liệu lớn – hàm lượng hạt thoi dẹt", "standard": "TCVN 7572-13:2006", "parameterCodes": ["CT-03-02"],
    "rows": {"count": 0, "label": "Cỡ hạt", "by": "co_hat", "sets": {"5-10": ["5-10"], "5-20": ["10-20", "5-10"], "5-40": ["20-40", "10-20", "5-10"], "5-70": ["40-70", "20-40", "10-20", "5-10"],
                                                                 "10-40": ["20-40", "10-20"], "10-70": ["40-70", "20-40", "10-20"], "20-70": ["40-70", "20-40"]}},
    "sampleParams": [co_hat, cap_bt],
    "inputs": [{"key": "G", "label": "Khối lượng mẫu thử", "unit": "g", "perRow": T, "range": [50, 50000], "required": F},
               {"key": "H", "label": "Khối lượng hạt thoi dẹt", "unit": "g", "perRow": T, "range": [0, 50000], "required": F},
               {"key": "a", "label": "Sót riêng của cỡ hạt (từ thành phần hạt)", "unit": "%", "perRow": T, "range": [0, 100], "required": F}],
    "formulas": [
        {"key": "td", "label": "Thoi dẹt từng cỡ", "unit": "%", "perRow": T, "expr": "H / G * 100"},
        {"key": "a_dung", "label": "Trọng số dùng", "unit": "%", "perRow": T, "expr": "NEU(td >= 0, a, 0)"},
        {"key": "tda", "perRow": T, "expr": "td * a_dung"}],
    "results": [{"key": "td_tong", "label": "Hàm lượng hạt thoi dẹt", "unit": "%", "expr": "TONG(tda) / TONG(a_dung)", "step": 0.1}],
    "requirementSet": "YC-CLL", "verification": ["V10", "V18", "V22"],
    "cases": [
        {"name": "Đá 5-10", "source": "Excel STT 62: G 304, H 39 (Excel 12,83)", "sample": {"co_hat": "5-10", "cap_bt": "tren_B30"}, "inputs": {"G": [304], "H": [39], "a": [88.77]}, "expect": {"td_tong": 12.8, "pass": T}},
        {"name": "Đá 10-40 – trung bình có trọng số theo % sót riêng", "source": "Excel BB ĐÁ 10-40 (7.10): 692/47 và 544/34; Excel CỘNG THẲNG 6,79 + 6,25 = 13,04 % (khác TCVN 7572-13)",
         "sample": {"co_hat": "10-40", "cap_bt": "B15_B25"}, "inputs": {"G": [692, 544], "H": [47, 34], "a": [46.54, 41.25]}, "expect": {"td_tong": 6.5, "pass": T}}],
    "notes": "Chỉ thử các cỡ hạt có sót riêng ≥ 5 % (để trống các cỡ còn lại). Kết quả = Σ(thoi dẹt từng cỡ × % sót riêng) / Σ(% sót riêng). Excel ASIA cộng thẳng tỷ lệ các cỡ – cần QLKT xác nhận (L18)."})

w('cau-hinh/bieu-mau/cll-los-angeles.json', {
    "code": "BM-CLL-LA", "version": 1, "name": "Cốt liệu lớn – độ hao mòn Los Angeles", "standard": "TCVN 7572-12:2006", "parameterCodes": ["CT-03-12"],
    "rows": {"count": 0, "label": "Lần", "labels": []},
    "inputs": [{"key": "cap_phoi", "label": "Cấp phối thử", "perRow": F, "kind": "chon", "options": ["A", "B", "C", "D"]},
               {"key": "m0", "label": "Khối lượng mẫu ban đầu", "unit": "g", "perRow": F, "range": [1000, 20000]},
               {"key": "m1", "label": "Khối lượng còn lại trên sàng 1,7 mm", "unit": "g", "perRow": F, "range": [0, 20000]}],
    "formulas": [],
    "results": [{"key": "LA", "label": "Độ hao mòn Los Angeles", "unit": "%", "expr": "(m0 - m1) / m0 * 100", "step": 0.1}],
    "warnings": [{"code": "K01", "level": "canh_bao", "when": "m1 > m0", "message": "Khối lượng sau thử lớn hơn ban đầu – kiểm tra số cân"}],
    "requirementSet": "YC-CLL", "verification": ["V10", "V18"],
    "cases": [
        {"name": "Đá 5-10 – cấp phối D", "source": "Excel STT 62: 5040 → 4483 g (Excel 11,05)", "sample": {}, "inputs": {"cap_phoi": "D", "m0": 5040, "m1": 4483}, "expect": {"LA": 11.1, "pass": T}},
        {"name": "Đá 10-40 – cấp phối D", "source": "Excel BB ĐÁ 10-40 (7.10): 5274 → 4788 g (Excel 9,22)", "sample": {}, "inputs": {"cap_phoi": "D", "m0": 5274, "m1": 4788}, "expect": {"LA": 9.2, "pass": T}}],
    "notes": "Số bi theo cấp phối: A 12, B 11, C 8, D 6; 500 vòng (V10)."})

w('cau-hinh/bieu-mau/cll-clo.json', {
    "code": "BM-CLL-CL", "version": 1, "name": "Cốt liệu lớn – hàm lượng ion Cl⁻ tan trong axit", "standard": "TCVN 7572-15:2006", "parameterCodes": ["CT-03-19"],
    "rows": {"count": 0, "label": "Lần", "labels": []}, "sampleParams": [muc_dich],
    "inputs": [{"key": "m", "label": "Khối lượng mẫu thử", "unit": "g", "perRow": F, "range": [1, 100]},
               {"key": "V1", "label": "Thể tích AgNO₃ cho vào", "unit": "ml", "perRow": F, "range": [1, 100]},
               {"key": "N1", "label": "Nồng độ AgNO₃", "unit": "N", "perRow": F, "range": [0.001, 1]},
               {"key": "V2", "label": "Thể tích NH₄SCN chuẩn độ", "unit": "ml", "perRow": F, "range": [0, 100]},
               {"key": "N2", "label": "Nồng độ NH₄SCN", "unit": "N", "perRow": F, "range": [0.001, 1]}],
    "formulas": [],
    "results": [{"key": "Cl", "label": "Hàm lượng ion Cl⁻ tan trong axit", "unit": "%", "expr": "0.0355 * (V1 * N1 - V2 * N2) / m * 100", "step": 0.001}],
    "requirementSet": "YC-CLL", "verification": ["V11"],
    "cases": [
        {"name": "Đá 5-10", "source": "Excel STT 62: m 5; V1 20; N 0,1; V2 19,86 (Excel 0,00994)", "sample": {"muc_dich": "ung_suat_truoc"}, "inputs": {"m": 5, "V1": 20, "N1": 0.1, "V2": 19.86, "N2": 0.1}, "expect": {"Cl": 0.010, "pass": T}},
        {"name": "Đá 10-40", "source": "Excel BB ĐÁ 10-40 (7.10): V2 19,9 (Excel 0,0071)", "sample": {"muc_dich": "ung_suat_truoc"}, "inputs": {"m": 5, "V1": 20, "N1": 0.1, "V2": 19.9, "N2": 0.1}, "expect": {"Cl": 0.007, "pass": T}}],
    "notes": "Mã CT-03-19 bổ sung ở B9 – ASIA điền giá. Mức yêu cầu trong Excel ghi chồng lấn (BTCT có ở cả hai dòng) – cần QLKT đối chiếu TCVN 7570 (V11)."})

MAC = ('NEU(loai == "da_dam", NEU(loai_da_goc == "tram_tich", TRA_KHOANG(MAC_DA_TRAM_TICH, LAM_TRON(Nd, 0.1)), '
       'NEU(loai_da_goc == "xam_nhap", TRA_KHOANG(MAC_DA_XAM_NHAP, LAM_TRON(Nd, 0.1)), TRA_KHOANG(MAC_DA_PHUN_TRAO, LAM_TRON(Nd, 0.1)))), 0)')
w('cau-hinh/bieu-mau/cll-nen-dap.json', {
    "code": "BM-CLL-NEN-DAP", "version": 1, "name": "Cốt liệu lớn – độ nén dập trạng thái bão hòa & mác đá", "standard": "TCVN 7572-11:2006", "parameterCodes": ["CT-03-11"],
    "rows": {"count": 0, "label": "Lần", "labels": []}, "sampleParams": [loai, loai_da, cap_bt],
    "inputs": [{"key": "D", "label": "Đường kính xi lanh", "unit": "mm", "perRow": F, "kind": "chon", "options": ["75", "150"]},
               {"key": "m1", "label": "Khối lượng mẫu thử", "unit": "g", "perRow": F, "range": [100, 10000]},
               {"key": "m2", "label": "Khối lượng còn lại trên sàng kiểm tra", "unit": "g", "perRow": F, "range": [0, 10000]}],
    "formulas": [{"key": "Nd", "label": "Độ nén dập", "unit": "%", "perRow": F, "expr": "(m1 - m2) / m1 * 100"}],
    "results": [
        {"key": "Nd_kq", "label": "Độ nén dập ở trạng thái bão hòa nước", "unit": "%", "expr": "Nd", "step": 0.1},
        {"key": "mac_da", "label": "Mác đá dăm (theo độ nén dập bão hòa)", "unit": "MPa", "step": 1, "text": {"0": "Không áp dụng (sỏi)"}, "expr": MAC}],
    "requirementSet": "YC-CLL", "verification": ["V10", "V13", "V23"],
    "cases": [
        {"name": "Đá 5-10, đá gốc trầm tích", "source": "Excel STT 62: 429 → 375 g (Excel 12,59; mác ghi tay 100)", "sample": {"loai": "da_dam", "loai_da_goc": "tram_tich"}, "inputs": {"D": "75", "m1": 429, "m2": 375}, "expect": {"Nd_kq": 12.6, "mac_da": 100}},
        {"name": "Đá 10-40, xi lanh 150", "source": "Excel BB ĐÁ 10-40 (7.10): 3119 → 2722 g (Excel 12,73; mác 100)", "sample": {"loai": "da_dam", "loai_da_goc": "tram_tich"}, "inputs": {"D": "150", "m1": 3119, "m2": 2722}, "expect": {"Nd_kq": 12.7, "mac_da": 100}},
        {"name": "Sỏi, cấp BT B15–B25: nén dập 12,7 % ≥ 12 → không đạt", "source": "Ca tự tạo", "sample": {"loai": "soi", "cap_bt": "B15_B25"}, "inputs": {"D": "150", "m1": 3119, "m2": 2722}, "expect": {"mac_da": "Không áp dụng (sỏi)", "pass": F}}],
    "notes": "Mác đá tra Bảng 6 TCVN 7570:2006 theo loại đá gốc (bảng tra MAC_DA_*). Excel hiện GÕ TAY mác đá – phần mềm tự tra."})

w('cau-hinh/bieu-mau/cll-kiem-silic.json', {
    "code": "BM-CLL-KIEM", "version": 1, "name": "Cốt liệu lớn – khả năng phản ứng kiềm-silic (phương pháp hóa)", "standard": "TCVN 7572-14:2006", "parameterCodes": ["CT-03-20"],
    "rows": {"count": 3, "label": "Lần", "labels": ["1", "2", "3"]},
    "constants": {"V_mau": 20},
    "inputs": [{"key": "g1", "label": "Chén + SiO₂", "unit": "g", "perRow": T, "range": [1, 200]},
               {"key": "g2", "label": "Chén + tạp chất", "unit": "g", "perRow": T, "range": [1, 200]},
               {"key": "V2", "label": "Thể tích HCl mẫu thử (V2)", "unit": "ml", "perRow": T, "range": [0, 100]},
               {"key": "V3", "label": "Thể tích HCl mẫu trắng (V3)", "unit": "ml", "perRow": T, "range": [0, 100]},
               {"key": "C", "label": "Nồng độ HCl", "unit": "N", "perRow": F, "range": [0.001, 1]}],
    "formulas": [
        {"key": "Sc", "label": "SiO₂ hòa tan Sc", "unit": "mmol/L", "perRow": T, "expr": "3330 * (g1 - g2)"},
        {"key": "Rc", "label": "Độ giảm kiềm Rc", "unit": "mmol/L", "perRow": T, "expr": "(20 * C / V_mau) * (V3 - V2) * 1000"},
        {"key": "Sc_tb", "perRow": F, "expr": "TRUNG_BINH(Sc)"},
        {"key": "Rc_tb", "perRow": F, "expr": "TRUNG_BINH(Rc)"}],
    "results": [
        {"key": "Sc_kq", "label": "Hàm lượng SiO₂ hòa tan (Sc)", "unit": "mmol/L", "expr": "Sc_tb", "step": 0.1},
        {"key": "Rc_kq", "label": "Độ giảm kiềm (Rc)", "unit": "mmol/L", "expr": "Rc_tb", "step": 0.1},
        {"key": "vung", "label": "Khả năng phản ứng kiềm", "expr": "NEU(Rc_tb >= 70, NEU(Sc_tb <= Rc_tb, 1, 0), NEU(Sc_tb <= 35 + Rc_tb / 2, 1, 0))", "step": 1,
         "text": {"1": "Trong vùng cốt liệu vô hại", "0": "Ngoài vùng vô hại – cần thử bổ sung bằng phương pháp thanh vữa"}}],
    "requirementSet": "YC-CLL", "verification": ["V12"],
    "cases": [
        {"name": "Đá 10-40", "source": "Excel BB ĐÁ 10-40 (7.10): Sc 45,29 / 39,96 / 40,63; Rc 250 / 253,5 / 298,3 (Excel GÕ TAY 'Trong vùng CL vô hại')", "sample": {},
         "inputs": {"g1": [30.1052, 30.3152, 31.0122], "g2": [30.0916, 30.3032, 31.0], "V2": [13.25, 14.25, 13.354], "V3": [18.25, 19.32, 19.32], "C": 0.05},
         "expect": {"Sc_kq": 42.0, "Rc_kq": 267.3, "vung": "Trong vùng cốt liệu vô hại", "pass": T}},
        {"name": "Sc lớn hơn Rc → ngoài vùng vô hại", "source": "Ca tự tạo", "sample": {},
         "inputs": {"g1": [30.2] * 3, "g2": [30.0] * 3, "V2": [18] * 3, "V3": [19] * 3, "C": 0.05}, "expect": {"vung": "Ngoài vùng vô hại – cần thử bổ sung bằng phương pháp thanh vữa", "pass": F}}],
    "notes": "Ranh giới vùng vô hại theo biểu đồ Sc–Rc (Rc ≥ 70: Sc ≤ Rc; Rc < 70: Sc ≤ 35 + Rc/2) – soạn theo thông lệ, BẮT BUỘC QLKT đối chiếu TCVN 7572-14 (V12). Mã CT-03-20 bổ sung ở B9 – ASIA điền giá."})

w('cau-hinh/muc-yeu-cau/cot-lieu-lon.json', {
    "code": "YC-CLL", "version": 1, "name": "Cốt liệu lớn cho bê tông và vữa – mức yêu cầu",
    "document": "TCVN 7570:2006 (như trong Excel ASIA) – cần QLKT đối chiếu bản gốc và QCVN 16:2023",
    "rules": [
        {"key": "cap_phoi", "label": "Thành phần hạt", "result": "tich_luy_kq", "op": "envelope", "by": "co_hat", "envelope": ENV, "print": "Bao cấp phối cỡ hạt {v} mm"},
        {"key": "bun", "label": "Hàm lượng bùn, bụi, sét", "result": "bbs_tb", "op": "<=", "by": "cap_bt", "printAll": T, "table": {"tren_B30": 1.0, "B25_B30": 2.0, "B15_B25": 2.0, "duoi_B15": 3.0}, "print": "≤ {v} %"},
        {"key": "thoi_det", "label": "Hàm lượng hạt thoi dẹt", "result": "td_tong", "op": "<=", "by": "cap_bt", "printAll": T, "table": {"tren_B30": 15, "B25_B30": 35, "B15_B25": 35, "duoi_B15": 35}, "print": "≤ {v} %"},
        {"key": "la", "label": "Độ hao mòn Los Angeles", "result": "LA", "op": "<=", "value": 50, "print": "≤ {v} %"},
        {"key": "cl", "label": "Hàm lượng ion Cl⁻", "result": "Cl", "op": "<=", "by": "muc_dich", "printAll": T, "table": {"ung_suat_truoc": 0.01, "thong_thuong": 0.05}, "print": "≤ {v} %"},
        {"key": "nen_dap_soi", "label": "Độ nén dập (sỏi)", "result": "Nd_kq", "op": "<", "by": "cap_bt", "onlyIf": {"loai": "soi"}, "printAll": T, "table": {"tren_B30": 8, "B25_B30": 8, "B15_B25": 12, "duoi_B15": 16}, "print": "< {v} %"},
        {"key": "nen_dap_soi_dam", "label": "Độ nén dập (sỏi dăm)", "result": "Nd_kq", "op": "<", "by": "cap_bt", "onlyIf": {"loai": "soi_dam"}, "printAll": T, "table": {"tren_B30": 10, "B25_B30": 10, "B15_B25": 14, "duoi_B15": 18}, "print": "< {v} %"},
        {"key": "kiem", "label": "Khả năng phản ứng kiềm", "result": "vung", "op": "=", "value": 1, "print": "Trong vùng cốt liệu vô hại"}],
    "verification": ["V10", "V11", "V12", "V13"]})

def tbl(code, name, bands):
    return {"code": code, "version": 1, "name": name, "kind": "khoang", "xLabel": "Độ nén dập bão hòa (%)", "closed": "upper", "bands": bands, "verification": ["V13"]}
w('cau-hinh/bang-tra/mac-da-tram-tich.json', tbl("MAC_DA_TRAM_TICH", "Mác đá dăm – đá trầm tích (TCVN 7570 Bảng 6)",
  [{"to": 11, "value": 120}, {"from": 11, "to": 13, "value": 100}, {"from": 13, "to": 15, "value": 80}, {"from": 15, "to": 20, "value": 60}, {"from": 20, "to": 28, "value": 40}, {"from": 28, "to": 38, "value": 30}, {"from": 38, "to": 54, "value": 20}]))
w('cau-hinh/bang-tra/mac-da-xam-nhap.json', tbl("MAC_DA_XAM_NHAP", "Mác đá dăm – đá phún xuất xâm nhập, biến chất (TCVN 7570 Bảng 6)",
  [{"to": 12, "value": 140}, {"from": 12, "to": 16, "value": 120}, {"from": 16, "to": 20, "value": 100}, {"from": 20, "to": 25, "value": 80}, {"from": 25, "to": 34, "value": 60}]))
w('cau-hinh/bang-tra/mac-da-phun-trao.json', tbl("MAC_DA_PHUN_TRAO", "Mác đá dăm – đá phún xuất phun trào (TCVN 7570 Bảng 6)",
  [{"to": 9, "value": 140}, {"from": 9, "to": 11, "value": 120}, {"from": 11, "to": 13, "value": 100}, {"from": 13, "to": 15, "value": 80}, {"from": 15, "to": 20, "value": 60}, {"from": 20, "to": 28, "value": 40}]))
print("ok")
