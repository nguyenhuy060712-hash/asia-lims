# Sinh cấu hình B9 – CỐT LIỆU MỊN (cát tự nhiên, cát nghiền). Ca kiểm tra lấy từ Excel "cốt liệu mịn.xls".
# Chạy từ thư mục app: python -X utf8 data/tools/gen-config-b9.py ; rồi npm test và npm run db:migrate.
import json, os

def w(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w', encoding='utf-8').write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")

T = True; F = False
SIEVES = ["5", "2,5", "1,25", "0,63", "0,315", "0,14", "<0,14"]
loai_cat = {"key": "loai_cat", "label": "Loại cát", "options": [
    {"value": "tu_nhien_tho", "label": "Cát tự nhiên – thô"}, {"value": "tu_nhien_min", "label": "Cát tự nhiên – mịn"},
    {"value": "nghien_tho", "label": "Cát nghiền – thô"}, {"value": "nghien_min", "label": "Cát nghiền – mịn"}]}
muc_dich_cat = {"key": "muc_dich_cat", "label": "Dùng cho", "options": [
    {"value": "bt_tren_B30", "label": "Bê tông cấp > B30"}, {"value": "bt_den_B30", "label": "Bê tông cấp ≤ B30"}, {"value": "vua", "label": "Vữa"}]}
muc_dich_cl = {"key": "muc_dich", "label": "Dùng cho", "options": [
    {"value": "ung_suat_truoc", "label": "BT cốt thép ứng suất trước"}, {"value": "thong_thuong", "label": "BT, BTCT và vữa thông thường"}]}

w('cau-hinh/bieu-mau/clm-thanh-phan-hat.json', {
    "code": "BM-CLM-TPH", "version": 1, "name": "Cốt liệu mịn – thành phần hạt & mô đun độ lớn", "standard": "TCVN 7572-2:2006", "parameterCodes": ["CT-02-01"],
    "rows": {"count": 7, "label": "Sàng (mm)", "labels": SIEVES}, "sampleParams": [loai_cat],
    "inputs": [{"key": "sot_g", "label": "Lượng sót trên sàng", "unit": "g", "perRow": T, "range": [0, 50000]}],
    "formulas": [
        {"key": "tong", "label": "Tổng khối lượng", "unit": "g", "perRow": F, "expr": "TONG(sot_g)"},
        {"key": "sot_pt", "label": "Sót riêng", "unit": "%", "perRow": T, "expr": "sot_g * 100 / tong"},
        {"key": "tich_luy", "label": "Sót tích lũy", "unit": "%", "perRow": F, "series": T, "expr": "CONG_DON(sot_pt)"}],
    "results": [
        {"key": "sot_rieng", "label": "Lượng sót riêng trên sàng", "unit": "%", "expr": "sot_pt", "step": 0.1, "perRow": T},
        {"key": "tich_luy_kq", "label": "Lượng sót tích lũy trên sàng", "unit": "%", "expr": "tich_luy", "step": 0.1, "perRow": T},
        {"key": "Mk", "label": "Mô đun độ lớn", "expr": "(tich_luy[2] + tich_luy[3] + tich_luy[4] + tich_luy[5] + tich_luy[6]) / 100", "step": 0.01},
        {"key": "lot_140", "label": "Hàm lượng hạt lọt qua sàng 140 µm", "unit": "%", "expr": "sot_pt[7]", "step": 0.1}],
    "requirementSet": "YC-CLM", "verification": ["V14", "V18"],
    "stages": [{"name": "Sấy mẫu đến khối lượng không đổi", "hours": 24}, {"name": "Sàng, cân"}],
    "cases": [
        {"name": "Cát nghiền mịn (STT 3, 12953.26)", "source": "Excel cốt liệu mịn – lọt 140 µm 22,62 %; Mk 1,44", "sample": {"loai_cat": "nghien_min"},
         "inputs": {"sot_g": [0, 0, 12.25, 187.25, 255.84, 315.25, 225.25]}, "expect": {"Mk": 1.44, "lot_140": 22.6, "pass": T}},
        {"name": "Cát nghiền thô (STT 5, 18012.26)", "source": "Excel sheet THÔ (10.10) – sót tích lũy 2,28 / 17,90 / 48,89 / 83,02 / 93,53; lọt 140 µm 6,47 %; Mk 2,46", "sample": {"loai_cat": "nghien_tho"},
         "inputs": {"sot_g": [0, 218, 1497, 2969, 3270, 1007, 620]}, "expect": {"tich_luy_kq": [0, 2.3, 17.9, 48.9, 83.0, 93.5, 100], "Mk": 2.46, "lot_140": 6.5, "pass": T}},
        {"name": "Cát nghiền thô nhiều hạt mịn → lọt 140 µm vượt 16 %", "source": "Ca tự tạo", "sample": {"loai_cat": "nghien_tho"},
         "inputs": {"sot_g": [0, 200, 1400, 2800, 3000, 800, 1800]}, "expect": {"pass": F}}],
    "notes": "Mk = (A2,5 + A1,25 + A0,63 + A0,315 + A0,14)/100 (A: sót tích lũy %, TCVN 7572-2). Báo cáo sót 0,1 %, Mk 0,01 (Tài liệu 03 mục 5.3) – Excel in 2 số lẻ."})

w('cau-hinh/bieu-mau/clm-bun-bui-set.json', {
    "code": "BM-CLM-BUN", "version": 1, "name": "Cốt liệu mịn – hàm lượng bùn, bụi, sét", "standard": "TCVN 7572-8:2006", "parameterCodes": ["CT-02-04"],
    "rows": {"count": 2, "label": "Lần", "labels": ["1", "2"]}, "sampleParams": [muc_dich_cat],
    "inputs": [{"key": "m1", "label": "Khối lượng mẫu trước khi rửa", "unit": "g", "perRow": T, "range": [50, 20000]},
               {"key": "m2", "label": "Khối lượng mẫu sau khi rửa, sấy", "unit": "g", "perRow": T, "range": [50, 20000]}],
    "formulas": [{"key": "bbs", "label": "Bùn bụi sét từng lần", "unit": "%", "perRow": T, "expr": "(m1 - m2) / m1 * 100"}],
    "results": [{"key": "bbs_tb", "label": "Hàm lượng bùn, bụi, sét", "unit": "%", "expr": "TRUNG_BINH(bbs)", "step": 0.1}],
    "warnings": [{"code": "K02", "level": "canh_bao", "when": "LON_NHAT(bbs) - NHO_NHAT(bbs) > 0.5", "message": "Hai lần thử chênh nhau > 0,5 % – kiểm tra lại thao tác rửa/sấy"}],
    "requirementSet": "YC-CLM", "verification": ["V14", "V18"],
    "cases": [
        {"name": "Cát dùng cho bê tông ≤ B30", "source": "Ca tự tạo – thay bằng số liệu thật của ASIA", "sample": {"muc_dich_cat": "bt_den_B30"},
         "inputs": {"m1": [500, 500], "m2": [493.5, 492.9]}, "expect": {"bbs_tb": 1.4, "pass": T}},
        {"name": "Cùng số liệu, bê tông > B30 → không đạt (≤ 1,5 %)", "source": "Ca tự tạo", "sample": {"muc_dich_cat": "bt_tren_B30"},
         "inputs": {"m1": [500, 500], "m2": [492, 491.5]}, "expect": {"bbs_tb": 1.7, "pass": F}}]})

w('cau-hinh/bieu-mau/clm-huu-co.json', {
    "code": "BM-CLM-HUU-CO", "version": 1, "name": "Cốt liệu mịn – tạp chất hữu cơ (so màu)", "standard": "TCVN 7572-9:2006", "parameterCodes": ["CT-02-05"],
    "rows": {"count": 0, "label": "Lần", "labels": []},
    "inputs": [{"key": "mau", "label": "Màu dung dịch so với màu chuẩn", "perRow": F, "kind": "chon", "options": ["Nhạt hơn màu chuẩn", "Bằng màu chuẩn", "Thẫm hơn màu chuẩn"]}],
    "formulas": [],
    "results": [{"key": "huu_co", "label": "Tạp chất hữu cơ", "step": 1,
                 "expr": "NEU(mau == \"Nhạt hơn màu chuẩn\", 1, NEU(mau == \"Bằng màu chuẩn\", 2, 3))",
                 "text": {"1": "Nhạt hơn màu chuẩn", "2": "Bằng màu chuẩn", "3": "Thẫm hơn màu chuẩn"}}],
    "requirementSet": "YC-CLM", "verification": ["V14"],
    "stages": [{"name": "Ngâm mẫu trong dung dịch NaOH", "hours": 24}, {"name": "So màu"}],
    "cases": [
        {"name": "Nhạt hơn màu chuẩn → đạt", "source": "Excel CÁT mịn: kết quả 'Nhạt hơn màu chuẩn'", "sample": {}, "inputs": {"mau": "Nhạt hơn màu chuẩn"}, "expect": {"huu_co": "Nhạt hơn màu chuẩn", "pass": T}},
        {"name": "Thẫm hơn màu chuẩn → không đạt", "source": "Ca tự tạo", "sample": {}, "inputs": {"mau": "Thẫm hơn màu chuẩn"}, "expect": {"pass": F}}]})

w('cau-hinh/bieu-mau/clm-clo.json', {
    "code": "BM-CLM-CL", "version": 1, "name": "Cốt liệu mịn – hàm lượng ion Cl⁻ tan trong axit", "standard": "TCVN 7572-15:2006", "parameterCodes": ["CT-02-14"],
    "rows": {"count": 0, "label": "Lần", "labels": []}, "sampleParams": [muc_dich_cl],
    "inputs": [{"key": "m", "label": "Khối lượng mẫu thử", "unit": "g", "perRow": F, "range": [1, 100]},
               {"key": "V1", "label": "Thể tích AgNO₃ cho vào", "unit": "ml", "perRow": F, "range": [1, 100]},
               {"key": "N1", "label": "Nồng độ AgNO₃", "unit": "N", "perRow": F, "range": [0.001, 1]},
               {"key": "V2", "label": "Thể tích NH₄SCN chuẩn độ", "unit": "ml", "perRow": F, "range": [0, 100]},
               {"key": "N2", "label": "Nồng độ NH₄SCN", "unit": "N", "perRow": F, "range": [0.001, 1]}],
    "formulas": [],
    "results": [{"key": "Cl", "label": "Hàm lượng ion Cl⁻ tan trong axit", "unit": "%", "expr": "0.0355 * (V1 * N1 - V2 * N2) / m * 100", "step": 0.001}],
    "requirementSet": "YC-CLM", "verification": ["V11"],
    "cases": [{"name": "Cát nghiền thô STT 5 – Cl⁻ 0,014 %", "source": "Excel sheet THÔ (10.10): kết quả 0,014 (số đo gốc DỰNG LẠI cho khớp – Excel không lưu số đo)", "sample": {"muc_dich": "thong_thuong"},
               "inputs": {"m": 5, "V1": 20, "N1": 0.1, "V2": 19.8, "N2": 0.1}, "expect": {"Cl": 0.014, "pass": T}}]})

kiem = json.load(open('cau-hinh/bieu-mau/cll-kiem-silic.json', encoding='utf-8'))
kiem.update({"code": "BM-CLM-KIEM", "name": "Cốt liệu mịn – khả năng phản ứng kiềm-silic (phương pháp hóa)", "parameterCodes": ["CT-02-15"], "requirementSet": "YC-CLM", "version": 1})
kiem["cases"][0]["name"] = "Số liệu mẫu đá 10-40 (cùng phương pháp)"
w('cau-hinh/bieu-mau/clm-kiem-silic.json', kiem)

ENV = {
    "nghien_tho": {"2,5": [0, 25], "1,25": [15, 50], "0,63": [35, 70], "0,315": [65, 90], "0,14": [80, 95]},
    "nghien_min": {"2,5": [0, 0], "1,25": [0, 15], "0,63": [5, 35], "0,315": [10, 65], "0,14": [65, 85]},
    "tu_nhien_tho": {"2,5": [0, 20], "1,25": [15, 45], "0,63": [35, 70], "0,315": [65, 90], "0,14": [90, 100]},
    "tu_nhien_min": {"2,5": [0, 0], "1,25": [0, 15], "0,63": [0, 35], "0,315": [5, 65], "0,14": [65, 90]},
}
w('cau-hinh/muc-yeu-cau/cot-lieu-min.json', {
    "code": "YC-CLM", "version": 1, "name": "Cốt liệu mịn cho bê tông và vữa – mức yêu cầu",
    "document": "QCVN 16:2023/BXD; TCVN 9205:2012 (cát nghiền); TCVN 7570:2006 (cát tự nhiên) – như Excel ASIA, cần QLKT đối chiếu bản gốc",
    "rules": [
        {"key": "cap_phoi", "label": "Thành phần hạt", "result": "tich_luy_kq", "op": "envelope", "by": "loai_cat", "envelope": ENV, "print": "Bao cấp phối {v}"},
        {"key": "lot_140", "label": "Hàm lượng hạt lọt sàng 140 µm", "result": "lot_140", "op": "<=", "by": "loai_cat", "printAll": T,
         "table": {"nghien_tho": 16, "nghien_min": 25, "tu_nhien_tho": 10, "tu_nhien_min": 35}, "print": "≤ {v} %"},
        {"key": "mk", "label": "Mô đun độ lớn", "result": "Mk", "op": "between", "by": "loai_cat", "onlyIf": {"loai_cat": "tu_nhien_tho|tu_nhien_min"},
         "table": {"tu_nhien_tho": [2.0, 3.3], "tu_nhien_min": [0.7, 2.0]}, "print": "{min} – {max}"},
        {"key": "bun", "label": "Hàm lượng bùn, bụi, sét", "result": "bbs_tb", "op": "<=", "by": "muc_dich_cat", "printAll": T,
         "table": {"bt_tren_B30": 1.5, "bt_den_B30": 3.0, "vua": 10.0}, "print": "≤ {v} %"},
        {"key": "huu_co", "label": "Tạp chất hữu cơ", "result": "huu_co", "op": "<=", "value": 2, "print": "Không thẫm hơn màu chuẩn"},
        {"key": "cl", "label": "Hàm lượng ion Cl⁻", "result": "Cl", "op": "<=", "by": "muc_dich", "printAll": T, "table": {"ung_suat_truoc": 0.01, "thong_thuong": 0.05}, "print": "≤ {v} %"},
        {"key": "kiem", "label": "Khả năng phản ứng kiềm", "result": "vung", "op": "=", "value": 1, "print": "Trong vùng cốt liệu vô hại"}],
    "verification": ["V11", "V12", "V14"]})
print("ok")
