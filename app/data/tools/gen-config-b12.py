# Sinh cấu hình B12 – ỐNG NHỰA HDPE gân xoắn luồn cáp (TCVN 8699:2011, TCVN 6145, 6147-1, 6149).
# Ca kiểm tra từ Excel "ống HDPEx.xlsx" sheet "25" (lô 240470.01, HDPEx/195). Chạy từ thư mục app: python -X utf8 data/tools/gen-config-b12.py
import json, os

def w(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w', encoding='utf-8').write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")

T = True; F = False
SRC = "Excel ống HDPEx sheet 25 (lô 240470.01, HDPEx/195)"
NONE = {"count": 0, "label": "Lần", "labels": []}
dn = {"key": "dn", "label": "Đường kính danh nghĩa", "unit": "mm"}

def form(code, param, name, std, **kw):
    base = {"code": code, "version": 1, "name": f"Ống nhựa – {name}", "standard": std, "parameterCodes": [param], "rows": NONE, "formulas": [],
            "requirementSet": "YC-ONG", "verification": ["V17"]}
    base.update(kw)
    w(f"cau-hinh/bieu-mau/ong-{code.split('-')[-1].lower()}.json", base)

def choice(key, label, opts):
    return {"key": key, "label": label, "perRow": F, "kind": "chon", "options": opts}

def code_expr(var, opts):
    e = str(len(opts))
    for i in range(len(opts) - 1, 0, -1):
        e = f'NEU({var} == "{opts[i-1]}", {i}, {e})'
    return e

MAU = ["Màu cam", "Màu trắng", "Màu khác"]
NQ = ["Bề mặt trong và ngoài nhẵn, không có vết xước", "Có vết xước / khuyết tật"]
form("BM-ONG-MAU", "CT-19-01", "màu sắc và ngoại quan", "TCVN 8699:2011",
     inputs=[choice("mau", "Màu sắc", MAU), choice("nq", "Ngoại quan", NQ)],
     results=[{"key": "mau_kq", "label": "Màu sắc", "expr": code_expr("mau", MAU), "step": 1, "text": {str(i + 1): t for i, t in enumerate(MAU)}},
              {"key": "nq_kq", "label": "Ngoại quan", "expr": code_expr("nq", NQ), "step": 1, "text": {str(i + 1): t for i, t in enumerate(NQ)}}],
     cases=[{"name": "Lô 240470.01", "source": SRC, "sample": {}, "inputs": {"mau": "Màu cam", "nq": NQ[0]}, "expect": {"mau_kq": "Màu cam", "pass": T}},
            {"name": "Màu khác → không đạt", "source": "Ca tự tạo", "sample": {}, "inputs": {"mau": "Màu khác", "nq": NQ[0]}, "expect": {"pass": F}}])

form("BM-ONG-KT", "CT-19-02", "kích thước", "TCVN 6145:2007",
     rows={"count": 4, "label": "Vị trí đo", "labels": ["1", "2", "3", "4"]}, sampleParams=[dn],
     inputs=[{"key": "de", "label": "Đường kính ngoài", "unit": "mm", "perRow": T, "range": [10, 1000]},
             {"key": "e", "label": "Độ dày thành", "unit": "mm", "perRow": T, "range": [0.5, 50]},
             {"key": "p", "label": "Bước ren", "unit": "mm", "perRow": T, "range": [1, 200]},
             {"key": "h", "label": "Độ cao bước ren", "unit": "mm", "perRow": T, "range": [1, 100]}],
     results=[{"key": "de_tb", "label": "Đường kính ngoài", "unit": "mm", "expr": "TRUNG_BINH(de)", "step": 0.01},
              {"key": "e_tb", "label": "Độ dày thành ống", "unit": "mm", "expr": "TRUNG_BINH(e)", "step": 0.01},
              {"key": "p_tb", "label": "Bước ren", "unit": "mm", "expr": "TRUNG_BINH(p)", "step": 0.01},
              {"key": "h_tb", "label": "Độ cao bước ren", "unit": "mm", "expr": "TRUNG_BINH(h)", "step": 0.01}],
     cases=[{"name": "HDPEx/195 – lô 240470.01", "source": SRC + " – Excel chỉ lưu giá trị TB 192,57 / 3,05 / 45,8 / 21,87; số đo từng vị trí DỰNG LẠI cho khớp TB", "sample": {"dn": 195},
             "inputs": {"de": [192.5, 192.6, 192.6, 192.58], "e": [3.0, 3.1, 3.05, 3.05], "p": [45.8, 45.8, 45.8, 45.8], "h": [21.85, 21.89, 21.87, 21.87]},
             "expect": {"de_tb": 192.57, "e_tb": 3.05, "p_tb": 45.8, "h_tb": 21.87, "pass": T}}],
     notes="Dung sai theo DN lấy từ Excel (DN195: Ø 195 ± 4; thành ≥ 2,8; bước ren 45 ± 1,5; cao ren 22 ± 0,5) – QLKT đối chiếu TCVN 8699 (V17).")

form("BM-ONG-NEN", "CT-19-03", "độ bền nén", "TCVN 8699:2011",
     inputs=[{"key": "Fn", "label": "Lực nén", "unit": "N", "perRow": F, "range": [10, 100000]},
             {"key": "d0", "label": "Đường kính ngoài trước khi nén", "unit": "mm", "perRow": F, "range": [10, 1000]},
             {"key": "d1", "label": "Đường kính ngoài sau khi nén", "unit": "mm", "perRow": F, "range": [10, 1000]}],
     results=[{"key": "bd", "label": "Độ biến dạng đường kính ngoài", "unit": "%", "expr": "(d0 - d1) / d0 * 100", "step": 0.01}],
     cases=[{"name": "Lô 240470.01", "source": SRC + ": lực 1466,25 N; 193,25 → 187,47 mm → 2,99 %", "sample": {}, "inputs": {"Fn": 1466.25, "d0": 193.25, "d1": 187.47}, "expect": {"bd": 2.99, "pass": T}}])

form("BM-ONG-VICAT", "CT-19-04", "nhiệt độ hóa mềm Vicat", "TCVN 6147-1:2003",
     inputs=[{"key": "tv", "label": "Nhiệt độ khi kim lún 3 mm (đọc trên máy)", "unit": "°C", "perRow": F, "range": [20, 300]}],
     results=[{"key": "vicat", "label": "Nhiệt độ hóa mềm Vicat", "unit": "°C", "expr": "tv", "step": 1}],
     cases=[{"name": "Lô 240470.01", "source": SRC + ": 92 °C", "sample": {}, "inputs": {"tv": 92}, "expect": {"vicat": 92, "pass": T}}])

DA = ["Không bị đánh thủng", "Bị đánh thủng"]
form("BM-ONG-DIEN-AP", "CT-19-05", "độ bền điện áp đánh thủng (10 kV/mm, 1 phút)", "TCVN 8699:2011",
     inputs=[choice("kq", "Kết quả", DA)],
     results=[{"key": "dien_ap", "label": "Điện áp đánh thủng 10 kV/mm trong 1 phút", "expr": code_expr("kq", DA), "step": 1, "text": {"1": DA[0], "2": DA[1]}}],
     cases=[{"name": "Lô 240470.01", "source": SRC, "sample": {}, "inputs": {"kq": DA[0]}, "expect": {"dien_ap": DA[0], "pass": T}}])

form("BM-ONG-HUT", "CT-19-06", "độ hấp thụ nước (60 °C/5 h)", "TCVN 8699:2011",
     inputs=[{"key": "m0", "label": "Khối lượng trước ngâm", "unit": "g", "perRow": F, "range": [0.1, 10000]},
             {"key": "m1", "label": "Khối lượng sau ngâm", "unit": "g", "perRow": F, "range": [0.1, 10000]}],
     results=[{"key": "hut", "label": "Độ hấp thụ nước", "unit": "%", "expr": "(m1 - m0) / m0 * 100", "step": 0.001}],
     stages=[{"name": "Ngâm nước 60 °C", "hours": 5}, {"name": "Lau khô, cân"}],
     cases=[{"name": "Lô 240470.01", "source": SRC + ": kết quả 0,054 % – khối lượng DỰNG LẠI", "sample": {}, "inputs": {"m0": 100.0, "m1": 100.054}, "expect": {"hut": 0.054, "pass": T}}])

form("BM-ONG-HOI-PHUC", "CT-19-07", "nén biến dạng 60 % và độ hồi phục sau 10 h", "TCVN 8699:2011",
     inputs=[{"key": "d0", "label": "Đường kính ngoài trước khi nén", "unit": "mm", "perRow": F, "range": [10, 1000]},
             {"key": "d2", "label": "Đường kính ngoài sau 10 h hồi phục", "unit": "mm", "perRow": F, "range": [10, 1000]}],
     results=[{"key": "hp", "label": "Độ hồi phục đường kính sau 10 h", "unit": "%", "expr": "d2 / d0 * 100", "step": 0.01}],
     stages=[{"name": "Nén biến dạng 60 % đường kính", "hours": 1}, {"name": "Hồi phục", "hours": 10}, {"name": "Đo lại"}],
     cases=[{"name": "Lô 240470.01", "source": SRC + ": 193,25 → 182,5 mm → 94,44 %", "sample": {}, "inputs": {"d0": 193.25, "d2": 182.5}, "expect": {"hp": 94.44, "pass": T}}])

form("BM-ONG-CHAY", "CT-19-08", "thử cháy", "TCVN 8699:2011",
     inputs=[{"key": "t_moi", "label": "Thời gian mồi cháy", "unit": "s", "perRow": F, "range": [1, 600]},
             {"key": "t_tat", "label": "Thời gian tự tắt sau khi bỏ mồi", "unit": "s", "perRow": F, "range": [0, 600]}],
     results=[{"key": "chay", "label": "Thời gian tự tắt", "unit": "s", "expr": "t_tat", "step": 1}],
     warnings=[{"code": "SAI_LECH_PP", "level": "canh_bao", "when": "t_moi != 55", "message": "Thời gian mồi khác 55 s – ghi sai lệch phương pháp"}],
     cases=[{"name": "Lô 240470.01", "source": SRC + ": mồi 55 s, tắt sau 7 s", "sample": {}, "inputs": {"t_moi": 55, "t_tat": 7}, "expect": {"chay": 7, "pass": T}},
            {"name": "Mồi 40 s → cảnh báo sai lệch phương pháp", "source": "Ca tự tạo", "sample": {}, "inputs": {"t_moi": 40, "t_tat": 7}, "expect": {"flags": "SAI_LECH_PP"}}])

DD = ["HNO₃ 0,3 %", "NaOH 0,4 %", "NaCl 0,1 %", "H₂SO₄ 0,3 %"]
form("BM-ONG-BEN-MAU", "CT-19-09", "độ bền màu trong dung dịch (60 °C/5 h)", "TCVN 8699:2011",
     rows={"count": 4, "label": "Dung dịch", "labels": DD},
     inputs=[{"key": "doi", "label": "Đổi màu (0 = không, 1 = có)", "perRow": T, "range": [0, 1]}],
     results=[{"key": "ben_mau", "label": "Độ bền màu trong dung dịch", "expr": "LON_NHAT(doi)", "step": 1, "text": {"0": "Không đổi màu", "1": "Có dung dịch làm đổi màu"}}],
     cases=[{"name": "Lô 240470.01", "source": SRC + ": cả 4 dung dịch không đổi màu", "sample": {}, "inputs": {"doi": [0, 0, 0, 0]}, "expect": {"ben_mau": "Không đổi màu", "pass": T}}])

HC = ["NaCl 0,1 %", "H₂SO₄ 0,3 %", "HNO₃ 0,4 %", "NaOH 0,4 %", "Ethyl alcohol 95 %"]
form("BM-ONG-HOA-CHAT", "CT-19-10", "độ bền chịu ăn mòn hóa học (60 °C/5 h)", "TCVN 8699:2011",
     rows={"count": 5, "label": "Dung dịch", "labels": HC},
     inputs=[{"key": "m0", "label": "Khối lượng trước", "unit": "g", "perRow": T, "range": [0.1, 10000]},
             {"key": "m1", "label": "Khối lượng sau", "unit": "g", "perRow": T, "range": [0.1, 10000]}],
     formulas=[{"key": "dm", "label": "Thay đổi khối lượng", "unit": "%", "perRow": T, "expr": "(m1 - m0) / m0 * 100"},
               {"key": "dm_abs", "perRow": T, "expr": "TRI_TUYET_DOI(dm)"}],
     results=[{"key": "hoa_chat", "label": "Thay đổi khối lượng lớn nhất", "unit": "%", "expr": "LON_NHAT(dm_abs)", "step": 0.01}],
     cases=[{"name": "Lô 240470.01", "source": SRC + ": Δm 0,05 / 0,03 / 0,04 / 0,02 / 0,05 % – khối lượng DỰNG LẠI", "sample": {},
             "inputs": {"m0": [100] * 5, "m1": [100.05, 100.03, 100.04, 100.02, 100.05]}, "expect": {"hoa_chat": 0.05, "pass": T}}])

TT = ["Đạt – không rò rỉ, không vỡ", "Không đạt"]
form("BM-ONG-THUY-TINH", "CT-19-11", "độ bền áp suất thủy tĩnh (80 °C)", "TCVN 6149",
     inputs=[{"key": "gio", "label": "Thời gian thử", "unit": "h", "perRow": F, "range": [1, 1000]}, choice("kq", "Kết quả", TT)],
     results=[{"key": "thuy_tinh", "label": "Độ bền áp suất thủy tĩnh", "expr": code_expr("kq", TT), "step": 1, "text": {"1": TT[0], "2": TT[1]}}],
     cases=[{"name": "Ca mẫu", "source": "Ca tự tạo – Excel không có số liệu", "sample": {}, "inputs": {"gio": 165, "kq": TT[0]}, "expect": {"pass": T}}])

form("BM-ONG-UON", "CT-19-12", "tính uốn cong", "TCVN 8699:2011",
     inputs=[{"key": "L", "label": "Độ dài dây cung", "unit": "mm", "perRow": F, "range": [10, 10000], "required": F},
             {"key": "f", "label": "Độ cao cung", "unit": "mm", "perRow": F, "range": [1, 5000], "required": F},
             {"key": "goc", "label": "Độ cong góc uốn (đo)", "unit": "°", "perRow": F, "range": [0, 180]}],
     results=[{"key": "uon", "label": "Độ cong góc uốn", "unit": "°", "expr": "goc", "step": 1}],
     cases=[{"name": "Lô 240470.01", "source": SRC + ": dây cung 1950, cao cung 150, góc 42°", "sample": {}, "inputs": {"L": 1950, "f": 150, "goc": 42}, "expect": {"uon": 42, "pass": T}}],
     notes="Excel ghi góc 42° cùng dây cung/độ cao cung – chưa rõ công thức suy góc; phần mềm nhập góc đo trực tiếp (V17).")

w('cau-hinh/muc-yeu-cau/ong-nhua.json', {
    "code": "YC-ONG", "version": 1, "name": "Ống nhựa gân xoắn HDPE luồn cáp – mức yêu cầu", "document": "TCVN 8699:2011 – như Excel ASIA, cần QLKT đối chiếu bản gốc",
    "rules": [
        {"key": "mau", "label": "Màu sắc", "result": "mau_kq", "op": "<=", "value": 2, "print": "Màu cam hoặc trắng"},
        {"key": "nq", "label": "Ngoại quan", "result": "nq_kq", "op": "=", "value": 1, "print": "Bề mặt trong và ngoài nhẵn, không có vết xước"},
        {"key": "de", "label": "Đường kính ngoài", "result": "de_tb", "op": "between", "by": "dn", "printAll": T, "table": {"195": [191, 199]}, "print": "{min} – {max} mm"},
        {"key": "e", "label": "Độ dày thành ống", "result": "e_tb", "op": ">=", "by": "dn", "printAll": T, "table": {"195": 2.8}, "print": "≥ {v} mm"},
        {"key": "p", "label": "Bước ren", "result": "p_tb", "op": "between", "by": "dn", "printAll": T, "table": {"195": [43.5, 46.5]}, "print": "{min} – {max} mm"},
        {"key": "h", "label": "Độ cao bước ren", "result": "h_tb", "op": "between", "by": "dn", "printAll": T, "table": {"195": [21.5, 22.5]}, "print": "{min} – {max} mm"},
        {"key": "nen", "label": "Độ biến dạng khi nén", "result": "bd", "op": "<=", "value": 3.5, "print": "≤ {v} %"},
        {"key": "vicat", "label": "Nhiệt độ hóa mềm Vicat", "result": "vicat", "op": ">=", "value": 76, "print": "≥ {v} °C"},
        {"key": "dien_ap", "label": "Điện áp đánh thủng", "result": "dien_ap", "op": "=", "value": 1, "print": "Không bị đánh thủng"},
        {"key": "hut", "label": "Độ hấp thụ nước", "result": "hut", "op": "<=", "value": 5, "print": "≤ {v} %"},
        {"key": "hp", "label": "Độ hồi phục sau nén 60 %", "result": "hp", "op": ">=", "value": 90, "print": "≥ {v} %"},
        {"key": "chay", "label": "Thời gian tự tắt khi thử cháy", "result": "chay", "op": "<=", "value": 30, "print": "≤ {v} s (mồi 55 s)"},
        {"key": "ben_mau", "label": "Độ bền màu", "result": "ben_mau", "op": "=", "value": 0, "print": "Không đổi màu"},
        {"key": "hoa_chat", "label": "Độ bền hóa chất", "result": "hoa_chat", "op": "<=", "value": 0.5, "print": "± 0,5 %"},
        {"key": "thuy_tinh", "label": "Độ bền áp suất thủy tĩnh", "result": "thuy_tinh", "op": "=", "value": 1, "print": "Không rò rỉ, không vỡ"},
        {"key": "uon", "label": "Độ cong góc uốn", "result": "uon", "op": ">=", "value": 30, "print": "≥ {v}°"}],
    "verification": ["V17"]})
print("ok")
