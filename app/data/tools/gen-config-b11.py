# Sinh cấu hình B11 – VỮA/KEO DÁN GẠCH (TCVN 7899-1, -2:2008). Ca kiểm tra từ Excel "VỮA KEO.xlsm" sheet input (10515.26 – C2).
# Chạy từ thư mục app: python -X utf8 data/tools/gen-config-b11.py
import json, math, os

def w(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w', encoding='utf-8').write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")

T = True; F = False
A = math.pi * 50 ** 2 / 4  # diện tích đầu kéo D = 50 mm
loai = {"key": "loai_keo", "label": "Loại keo", "options": [{"value": "C1", "label": "C1 – thông thường"}, {"value": "C2", "label": "C2 – cải tiến"}]}
dac = {"key": "dac_tinh", "label": "Đặc tính bổ sung", "options": [{"value": "thuong", "label": "Thường"}, {"value": "F", "label": "F – đóng rắn nhanh"}, {"value": "E", "label": "E – thời gian mở kéo dài"}]}

def to_N(sig):  # Excel đang nhập ứng suất (N/mm²) – dựng lại LỰC KÉO ĐỨT (N), là số đo gốc trên máy
    return [round(x * A, 1) for x in sig]

BOND = [
    ("F1", "CT-18-01", "điều kiện tiêu chuẩn", [{"name": "Dưỡng hộ điều kiện tiêu chuẩn (23 ± 2 °C; 50 ± 5 %)", "days": 28}, {"name": "Kéo đứt"}],
     [1.548, 1.683, 1.925, 1.547, 1.812, 1.976, 1.734, 1.861, 1.948, 1.705], 1.8),
    ("F2", "CT-18-02", "sau ngâm nước", [{"name": "Dưỡng hộ tiêu chuẩn", "days": 7}, {"name": "Ngâm nước 23 °C", "days": 20}, {"name": "Kéo đứt ngay sau khi vớt"}],
     [1.382, 1.519, 1.463, 1.574, 1.326, 1.488, 1.554, 1.407, 1.596, 1.345], 1.5),
    ("F3", "CT-18-03", "sau lão hóa nhiệt", [{"name": "Dưỡng hộ tiêu chuẩn", "days": 14}, {"name": "Sấy 70 °C", "days": 14}, {"name": "Để nguội, kéo đứt", "hours": 24}],
     [1.283, 1.417, 1.156, 1.369, 1.224, 1.438, 1.327, 1.192, 1.408, 1.256], 1.3),
    ("F4", "CT-18-04", "sau chu kỳ đóng băng – tan băng", [{"name": "Dưỡng hộ tiêu chuẩn", "days": 7}, {"name": "Ngâm nước", "days": 21}, {"name": "25 chu kỳ đóng băng – tan băng (QLKT khai thời gian theo bản gốc)", "days": 2}, {"name": "Kéo đứt"}],
     [1.127, 1.184, 1.063, 1.152, 1.098, 1.176, 1.041, 1.139, 1.087, 1.193], 1.1),
]
for code, param, cond, stages, sig, exp in BOND:
    w(f'cau-hinh/bieu-mau/keo-bam-dinh-{code.lower()}.json', {
        "code": f"BM-KEO-{code}", "version": 1, "name": f"Keo dán gạch – cường độ bám dính khi kéo, {cond}", "standard": "TCVN 7899-2:2008", "parameterCodes": [param],
        "rows": {"count": 10, "label": "Mẫu"}, "sampleParams": [loai],
        "constants": {"D": 50},
        "inputs": [{"key": "Fk", "label": "Lực kéo đứt", "unit": "N", "perRow": T, "range": [50, 20000]}],
        "formulas": [{"key": "sig", "label": "Cường độ bám dính từng mẫu", "unit": "N/mm²", "perRow": T, "expr": "Fk / (PI * D ^ 2 / 4)"}],
        "outlier": {"var": "sig", "thresholdPct": 20, "maxReject": 5, "minKeep": 5, "basis": "TCVN 7899-2:2008 – loại giá trị ngoài ±20 % trung bình; còn < 5 giá trị thì thử lại"},
        "results": [{"key": "sigma_tb", "label": f"Cường độ bám dính khi kéo – {cond}", "unit": "N/mm²", "expr": "TRUNG_BINH(sig_hop_le)", "step": 0.1}],
        "requirementSet": "YC-KEO", "verification": ["V15", "V16"],
        "env": {"tMin": 21, "tMax": 25, "hMin": 45, "hMax": 55, "note": "TCVN 7899-2: (23 ± 2) °C; (50 ± 5) %"},
        "stages": stages,
        "cases": [
            {"name": f"10515.26 – keo C2 ({code})", "source": f"Excel VỮA KEO sheet input – Excel nhập thẳng ứng suất (TB {sum(sig)/10:.3f} N/mm²); ca này dựng lại lực kéo đứt = ứng suất × 1963,5 mm²",
             "sample": {"loai_keo": "C2"}, "inputs": {"Fk": to_N(sig)}, "expect": {"sigma_tb": exp, "rejected": "", "pass": T}},
        ] + ([
            {"name": "1 mẫu lệch > 20 % → loại, TB các mẫu còn lại", "source": "Ca tự tạo", "sample": {"loai_keo": "C2"},
             "inputs": {"Fk": to_N([1.8, 1.8, 1.8, 1.8, 1.8, 1.8, 1.8, 1.8, 1.8, 0.9])}, "expect": {"rejected": "10", "sigma_tb": 1.8, "pass": T}},
            {"name": "6 mẫu lệch → còn < 5 giá trị → thử lại", "source": "Ca tự tạo", "sample": {"loai_keo": "C2"},
             "inputs": {"Fk": to_N([1.0, 1.0, 1.0, 1.0, 2.0, 2.0, 0.4, 0.4, 2.2, 2.2])}, "expect": {"retest": T}},
        ] if code == "F1" else []),
        "notes": "Diện tích đầu kéo D = 50 mm (L4). Kiểu phá hoại (AF-S, AF-T, CF-A, CF-S, CF-T, BT) ghi ở ghi chú phiên thử – bổ sung ô chọn theo mẫu khi ASIA cần in."})

MOC = [10, 15, 20, 25, 30]
F5 = [1.752, 1.545, 1.247, 1.099, 0.912]
w('cau-hinh/bieu-mau/keo-thoi-gian-mo.json', {
    "code": "BM-KEO-TGM", "version": 1, "name": "Keo dán gạch – thời gian mở", "standard": "TCVN 7899-2:2008", "parameterCodes": ["CT-18-05"],
    "rows": {"count": 5, "label": "Mốc"}, "sampleParams": [loai, dac], "constants": {"D": 50, "nguong": 0.5},
    "inputs": [{"key": "t", "label": "Thời điểm đặt gạch", "unit": "phút", "perRow": T, "range": [1, 120]},
               {"key": "Fk", "label": "Lực kéo đứt", "unit": "N", "perRow": T, "range": [0, 20000]}],
    "formulas": [
        {"key": "sig", "label": "Cường độ bám dính", "unit": "N/mm²", "perRow": T, "expr": "Fk / (PI * D ^ 2 / 4)"},
        {"key": "dat", "label": "Mốc đạt (phút)", "perRow": T, "expr": "NEU(sig >= nguong, t, 0)"}],
    "results": [{"key": "t_mo", "label": "Thời gian mở", "unit": "phút", "expr": "LON_NHAT(dat)", "step": 1, "prefix": {"when": "LON_NHAT(dat) == LON_NHAT(t)", "text": "≥ "}}],
    "requirementSet": "YC-KEO", "verification": ["V15"],
    "env": {"tMin": 21, "tMax": 25, "hMin": 45, "hMax": 55, "note": "TCVN 7899-2: (23 ± 2) °C; (50 ± 5) %"},
    "cases": [{"name": "10515.26 – mốc 30 phút vẫn đạt 0,912 N/mm² → ghi ≥ 30 phút", "source": "Excel VỮA KEO: Excel cũ ghi 25 phút (L16 – đã chốt theo TCVN 7899)", "sample": {"loai_keo": "C2", "dac_tinh": "thuong"},
               "inputs": {"t": MOC, "Fk": to_N(F5)}, "expect": {"t_mo": "≥ 30", "pass": T}},
              {"name": "Mốc 25 phút tụt dưới 0,5 → thời gian mở 20 phút", "source": "Ca tự tạo", "sample": {"loai_keo": "C1", "dac_tinh": "thuong"},
               "inputs": {"t": MOC, "Fk": to_N([1.2, 0.9, 0.6, 0.45, 0.3])}, "expect": {"t_mo": 20, "pass": T}}],
    "notes": "Thời gian mở = khoảng thời gian lớn nhất mà cường độ bám dính ≥ 0,5 N/mm² (TCVN 7899-1/-2). Mốc lớn nhất đã thử vẫn đạt → in “≥ mốc đó”."})

w('cau-hinh/muc-yeu-cau/keo-dan-gach.json', {
    "code": "YC-KEO", "version": 1, "name": "Keo dán gạch – mức yêu cầu", "document": "TCVN 7899-1:2008 – như Excel ASIA, cần QLKT đối chiếu bản gốc",
    "rules": [
        {"key": "bam_dinh", "label": "Cường độ bám dính khi kéo", "result": "sigma_tb", "op": ">=", "by": "loai_keo", "printAll": T, "table": {"C1": 0.5, "C2": 1.0}, "print": "≥ {v} N/mm²"},
        {"key": "t_mo", "label": "Thời gian mở", "result": "t_mo", "op": ">=", "by": "dac_tinh", "printAll": T, "table": {"thuong": 20, "F": 10, "E": 30}, "print": "≥ {v} phút"}],
    "verification": ["V15", "V16"]})
print("ok")
