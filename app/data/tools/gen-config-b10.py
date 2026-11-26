# Sinh cấu hình B10 – GẠCH BÊ TÔNG (TCVN 6477:2016). Ca kiểm tra từ Excel "KQTN GẠCH BÊ TÔNG.xlsx" sheet "10" (11075.26).
# Chạy từ thư mục app: python -X utf8 data/tools/gen-config-b10.py
import json, os

def w(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w', encoding='utf-8').write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")

T = True; F = False
mac = {"key": "mac", "label": "Mác gạch bê tông", "unit": "MPa"}
cao_dn = {"key": "cao_dn", "label": "Chiều cao danh nghĩa", "unit": "mm"}
rong_dn = {"key": "rong_dn", "label": "Chiều rộng danh nghĩa", "unit": "mm"}
xay = {"key": "xay_trat", "label": "Khối xây", "options": [{"value": "co_trat", "label": "Có trát"}, {"value": "khong_trat", "label": "Không trát"}]}
V3 = ["1", "2", "3"]
VIEN5 = {"count": 5, "label": "Viên"}

w('cau-hinh/bang-tra/he-so-hinh-dang-k.json', {
    "code": "BANG_K_6477", "version": 1, "name": "Hệ số hình dạng K – gạch bê tông (TCVN 6477 Phụ lục A)", "kind": "2d",
    "xLabel": "Chiều cao mẫu (mm)", "yLabel": "Chiều rộng mẫu (mm)",
    "xs": [40, 50, 65, 100, 150, 200, 250], "ys": [50, 100, 150, 200, 250],
    "values": [[0.80, 0.70, None, None, None], [0.85, 0.75, 0.70, None, None], [0.95, 0.85, 0.75, 0.70, 0.65], [1.15, 1.00, 0.90, 0.80, 0.75],
               [1.30, 1.20, 1.10, 1.00, 0.95], [1.45, 1.35, 1.25, 1.15, 1.10], [1.55, 1.45, 1.35, 1.25, 1.15]],
    "verification": ["V07"]})

w('cau-hinh/bieu-mau/gach-bt-nen.json', {
    "code": "BM-GBT-NEN", "version": 1, "name": "Gạch bê tông – cường độ chịu nén (có hệ số hình dạng)", "standard": "TCVN 6477:2016", "parameterCodes": ["CT-09-02"],
    "rows": {"count": 3, "label": "Viên"}, "sampleParams": [mac, cao_dn, rong_dn],
    "inputs": [{"key": "a", "label": "Chiều dài mặt nén", "unit": "mm", "perRow": T, "range": [50, 600]},
               {"key": "b", "label": "Chiều rộng mặt nén", "unit": "mm", "perRow": T, "range": [40, 400]},
               {"key": "P", "label": "Lực phá hủy", "unit": "kN", "perRow": T, "range": [1, 3000]}],
    "formulas": [
        {"key": "K", "label": "Hệ số hình dạng", "perRow": F, "expr": "NOI_SUY_2D(BANG_K_6477, cao_dn, NEU(rong_dn > 250, 250, rong_dn))"},
        {"key": "R", "label": "Cường độ nén từng viên", "unit": "MPa", "perRow": T, "expr": "P * 1000 / (a * b) * K"}],
    "results": [
        {"key": "R_tb", "label": "Cường độ nén trung bình", "unit": "MPa", "expr": "TRUNG_BINH(R)", "step": 0.1},
        {"key": "R_min", "label": "Cường độ nén nhỏ nhất của một viên", "unit": "MPa", "expr": "NHO_NHAT(R)", "step": 0.1},
        {"key": "K_kq", "label": "Hệ số hình dạng K đã dùng", "expr": "K", "step": 0.01}],
    "requirementSet": "YC-GBT", "verification": ["V06", "V07"],
    "stages": [{"name": "Dưỡng ẩm, làm phẳng mặt nén", "days": 1}, {"name": "Nén mẫu", "hours": 1}],
    "cases": [
        {"name": "Sheet 10 (11075.26) – gạch rỗng 6 lỗ 200×135×95, mác 5", "source": "Excel KQTN gạch BT: Excel dùng K = 0,78 (chỉ nội suy theo rộng ở hàng cao 65) → TB 6,01; nội suy cả 2 chiều theo TCVN 6477 Phụ lục A K = 0,91 → TB 7,0 (L14 – chờ ASIA xác nhận)",
         "sample": {"mac": 5, "cao_dn": 95, "rong_dn": 135}, "inputs": {"a": [199, 198, 195], "b": [134, 135, 132], "P": [184, 210, 215]},
         "expect": {"K_kq": 0.91, "R_tb": 7.0, "R_min": 6.3, "pass": T}},
        {"name": "Cùng số liệu, khai mác 7,5 → không đạt (min 6,3 < 6,7)", "source": "Ca tự tạo", "sample": {"mac": 7.5, "cao_dn": 95, "rong_dn": 135},
         "inputs": {"a": [199, 198, 195], "b": [134, 135, 132], "P": [184, 210, 215]}, "expect": {"pass": F}}],
    "notes": "K nội suy tuyến tính theo cả chiều cao và chiều rộng danh nghĩa (bảng BANG_K_6477). Excel cũ dùng K = 0,78 – sai khác L14/V07."})

w('cau-hinh/bieu-mau/gach-bt-do-rong.json', {
    "code": "BM-GBT-RONG", "version": 1, "name": "Gạch bê tông – độ rỗng", "standard": "TCVN 6477:2016", "parameterCodes": ["CT-09-05"],
    "rows": {"count": 3, "label": "Viên"},
    "inputs": [{"key": "D", "label": "Chiều dài đo", "unit": "mm", "perRow": T, "range": [50, 600]},
               {"key": "R", "label": "Chiều rộng đo", "unit": "mm", "perRow": T, "range": [40, 400]},
               {"key": "C", "label": "Chiều cao đo", "unit": "mm", "perRow": T, "range": [30, 400]},
               {"key": "mc", "label": "Khối lượng cát lấp lỗ rỗng", "unit": "g", "perRow": T, "range": [1, 20000]},
               {"key": "rho", "label": "Khối lượng thể tích xốp của cát", "unit": "g/cm³", "perRow": F, "range": [1, 2]}],
    "formulas": [
        {"key": "V", "label": "Thể tích viên", "unit": "cm³", "perRow": T, "expr": "D * R * C / 1000"},
        {"key": "rong", "label": "Độ rỗng từng viên", "unit": "%", "perRow": T, "expr": "mc / rho / V * 100"}],
    "results": [{"key": "rong_tb", "label": "Độ rỗng", "unit": "%", "expr": "TRUNG_BINH(rong)", "step": 0.1}],
    "requirementSet": "YC-GBT", "verification": ["V08"],
    "cases": [{"name": "Sheet 10 – thể tích từ kích thước đo (L15)", "source": "Excel: ρ 1,434; cát 498 / 385 / 374 g; Excel gõ cứng V = 2394 cm³ → TB 12,21 %. Phần mềm tính V từ kích thước đo của chính 3 viên (199×134×95, 198×135×95, 195×132×95)",
               "sample": {}, "inputs": {"D": [199, 198, 195], "R": [134, 135, 132], "C": [95, 95, 95], "mc": [498, 385, 374], "rho": 1.434}, "expect": {"rong_tb": 11.6, "pass": T}}],
    "notes": "Đo độ rỗng TRƯỚC khi nén trên chính 3 viên nén (viên 1–3)."})

w('cau-hinh/bieu-mau/gach-bt-tham.json', {
    "code": "BM-GBT-THAM", "version": 1, "name": "Gạch bê tông – độ thấm nước", "standard": "TCVN 6477:2016", "parameterCodes": ["CT-09-04"],
    "rows": {"count": 3, "label": "Viên"}, "sampleParams": [xay],
    "inputs": [{"key": "V", "label": "Thể tích nước thấm", "unit": "ml", "perRow": T, "range": [0, 5000]},
               {"key": "A", "label": "Diện tích mặt thấm (0,0045 hoặc 0,018)", "unit": "m²", "perRow": F, "range": [0.004, 0.02]},
               {"key": "t", "label": "Thời gian thấm", "unit": "h", "perRow": F, "range": [0.5, 24]}],
    "formulas": [{"key": "T", "label": "Độ thấm từng viên", "unit": "L/m².h", "perRow": T, "expr": "V / (A * t) / 1000"}],
    "results": [{"key": "T_tb", "label": "Độ thấm nước", "unit": "L/m².h", "expr": "TRUNG_BINH(T)", "step": 0.1}],
    "requirementSet": "YC-GBT", "verification": ["V08"],
    "stages": [{"name": "Gắn ống thấm, chờ ổn định", "hours": 1}, {"name": "Đo lượng nước thấm", "hours": 2}],
    "cases": [{"name": "Sheet 10 – khối xây có trát", "source": "Excel: V 89 / 102 / 100 ml; A 0,0045; t 2 → 9,89 / 11,33 / 11,11 → TB 10,78", "sample": {"xay_trat": "co_trat"},
               "inputs": {"V": [89, 102, 100], "A": 0.0045, "t": 2}, "expect": {"T_tb": 10.8, "pass": T}}]})

hut = {
    "code": "BM-GBT-HUT-NUOC", "version": 1, "name": "Gạch bê tông – độ hút nước", "standard": "TCVN 6355-4:2009 (theo TCVN 6477)", "parameterCodes": ["CT-09-03"],
    "rows": {"count": 3, "label": "Viên"}, "sampleParams": [mac],
    "inputs": [{"key": "m0", "label": "Khối lượng viên khô", "unit": "g", "perRow": T, "range": [100, 30000]},
               {"key": "m1", "label": "Khối lượng viên sau khi ngâm nước", "unit": "g", "perRow": T, "range": [100, 35000]}],
    "formulas": [{"key": "X", "label": "Độ hút nước từng viên", "unit": "%", "perRow": T, "expr": "(m1 - m0) / m0 * 100"}],
    "results": [{"key": "X_tb", "label": "Độ hút nước trung bình", "unit": "%", "expr": "TRUNG_BINH(X)", "step": 0.1}],
    "requirementSet": "YC-GBT", "verification": ["V01", "V06"],
    "stages": [{"name": "Sấy 105–110 °C đến khối lượng không đổi", "hours": 24}, {"name": "Ngâm nước", "hours": 24}, {"name": "Cân"}],
    "cases": [{"name": "Sheet 10 – mác 5", "source": "Excel: 4710/4303; 4685/4288; 4832/4365 → 9,46 / 9,26 / 10,70 → TB 9,81", "sample": {"mac": 5},
               "inputs": {"m0": [4303, 4288, 4365], "m1": [4710, 4685, 4832]}, "expect": {"X_tb": 9.8, "pass": T}}]}
w('cau-hinh/bieu-mau/gach-bt-hut-nuoc.json', hut)

kt_inputs = [{"key": "cong", "label": "Độ cong vênh", "unit": "mm", "perRow": T, "range": [0, 50]},
             {"key": "sut_nho", "label": "Số vết sứt góc 5–10 mm", "perRow": T, "range": [0, 50]},
             {"key": "sut_lon", "label": "Số vết sứt > 10 mm", "perRow": T, "range": [0, 50]},
             {"key": "nut_nho", "label": "Số vết nứt ≤ 20 mm", "perRow": T, "range": [0, 50]},
             {"key": "nut_lon", "label": "Số vết nứt > 20 mm", "perRow": T, "range": [0, 50]}]
KC = {"0": "Không có"}
w('cau-hinh/bieu-mau/gach-bt-khuyet-tat.json', {
    "code": "BM-GBT-KT", "version": 1, "name": "Gạch bê tông – khuyết tật ngoại quan", "standard": "TCVN 6477:2016", "parameterCodes": ["CT-09-01"],
    "rows": VIEN5, "inputs": kt_inputs, "formulas": [],
    "results": [
        {"key": "cong_max", "label": "Độ cong vênh lớn nhất", "unit": "mm", "expr": "LON_NHAT(cong)", "step": 0.1},
        {"key": "sut_nho_max", "label": "Vết sứt góc 5–10 mm (nhiều nhất trên một viên)", "expr": "LON_NHAT(sut_nho)", "step": 1, "text": KC},
        {"key": "sut_lon_max", "label": "Vết sứt > 10 mm", "expr": "LON_NHAT(sut_lon)", "step": 1, "text": KC},
        {"key": "nut_nho_max", "label": "Vết nứt ≤ 20 mm (nhiều nhất trên một viên)", "expr": "LON_NHAT(nut_nho)", "step": 1, "text": KC},
        {"key": "nut_lon_max", "label": "Vết nứt > 20 mm", "expr": "LON_NHAT(nut_lon)", "step": 1, "text": KC}],
    "requirementSet": "YC-GBT", "verification": ["V06"],
    "cases": [
        {"name": "5 viên đạt", "source": "Ca tự tạo – thay bằng số liệu thật", "sample": {}, "inputs": {"cong": [1, 2, 1.5, 0, 2.5], "sut_nho": [0, 1, 2, 0, 0], "sut_lon": [0] * 5, "nut_nho": [0, 0, 1, 0, 0], "nut_lon": [0] * 5},
         "expect": {"cong_max": 2.5, "sut_lon_max": "Không có", "pass": T}},
        {"name": "Một viên nứt > 20 mm → không đạt", "source": "Ca tự tạo", "sample": {}, "inputs": {"cong": [1] * 5, "sut_nho": [0] * 5, "sut_lon": [0] * 5, "nut_nho": [0] * 5, "nut_lon": [0, 0, 1, 0, 0]}, "expect": {"pass": F}}]})

MAC = ["3.5", "5", "7.5", "10", "12.5", "15", "20"]
w('cau-hinh/muc-yeu-cau/gach-be-tong.json', {
    "code": "YC-GBT", "version": 1, "name": "Gạch bê tông – mức yêu cầu", "document": "TCVN 6477:2016; QCVN 16:2023/BXD – như Excel ASIA, cần QLKT đối chiếu bản gốc",
    "rules": [
        {"key": "nen_tb", "label": "Cường độ nén trung bình", "result": "R_tb", "op": ">=", "by": "mac", "table": dict(zip(MAC, [3.5, 5, 7.5, 10, 12.5, 15, 20])), "print": "≥ {v} MPa"},
        {"key": "nen_min", "label": "Cường độ nén nhỏ nhất một viên", "result": "R_min", "op": ">=", "by": "mac", "table": dict(zip(MAC, [3.1, 4.5, 6.7, 9, 11.2, 13.5, 18])), "print": "≥ {v} MPa"},
        {"key": "hut", "label": "Độ hút nước", "result": "X_tb", "op": "<=", "by": "mac", "table": dict(zip(MAC[:6], [14, 14, 12, 12, 12, 12])), "print": "≤ {v} %"},
        {"key": "tham", "label": "Độ thấm nước (khối xây có trát)", "result": "T_tb", "op": "<=", "by": "xay_trat", "onlyIf": {"xay_trat": "co_trat"}, "table": {"co_trat": 16}, "print": "≤ {v} L/m².h"},
        {"key": "rong", "label": "Độ rỗng", "result": "rong_tb", "op": "<=", "value": 65, "print": "≤ {v} %"},
        {"key": "cong", "label": "Độ cong vênh", "result": "cong_max", "op": "<=", "value": 3, "print": "≤ {v} mm"},
        {"key": "sut_nho", "label": "Vết sứt góc 5–10 mm", "result": "sut_nho_max", "op": "<=", "value": 2, "print": "≤ {v} vết"},
        {"key": "sut_lon", "label": "Vết sứt > 10 mm", "result": "sut_lon_max", "op": "<=", "value": 0, "print": "Không cho phép"},
        {"key": "nut_nho", "label": "Vết nứt ≤ 20 mm", "result": "nut_nho_max", "op": "<=", "value": 1, "print": "≤ {v} vết"},
        {"key": "nut_lon", "label": "Vết nứt > 20 mm", "result": "nut_lon_max", "op": "<=", "value": 0, "print": "Không cho phép"}],
    "verification": ["V06", "V08"]})

w('cau-hinh/so-mau/gach-be-tong.json', {
    "code": "SM-GBT", "version": 1, "name": "Gạch bê tông – số viên cần nhận", "groupNo": 9, "mode": "dem", "unit": "viên", "standard": "TCVN 6477:2016",
    "items": [
        {"key": "CT-09-01", "parameter": "CT-09-01", "label": "Kích thước & khuyết tật ngoại quan", "count": 5, "reuse": "CT-09-02", "note": "Đo trên viên 1–5, dùng tiếp cho nén/thấm"},
        {"key": "CT-09-05", "parameter": "CT-09-05", "label": "Độ rỗng", "count": 3, "reuse": "CT-09-02", "note": "Đo trên chính viên nén, trước khi nén"},
        {"key": "CT-09-02", "parameter": "CT-09-02", "label": "Cường độ nén", "count": 3},
        {"key": "CT-09-04", "parameter": "CT-09-04", "label": "Độ thấm nước", "count": 3},
        {"key": "CT-09-03", "parameter": "CT-09-03", "label": "Độ hút nước", "count": 3}],
    "spare": {"count": 1, "label": "Dự phòng thử lại"}, "retain": {"count": 3, "label": "Mẫu lưu"},
    "verification": ["V19"],
    "cases": [{"name": "Đủ 5 chỉ tiêu → 13 viên", "select": ["CT-09-01", "CT-09-05", "CT-09-02", "CT-09-04", "CT-09-03"], "expect": {"total": 13, "allocation": {"CT-09-02": "1–3", "CT-09-04": "4–6", "CT-09-03": "7–9", "du_phong": "10", "luu": "11–13"}}}],
    "notes": "Tiêu chuẩn lấy 10 viên/lô; đề nghị nhận 13 (thêm dự phòng 1 + lưu 3) – Giám đốc duyệt (V19)."})
print("ok")
