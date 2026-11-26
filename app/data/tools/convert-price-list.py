"""
Chuyển bảng đơn giá Excel của ASIA thành danh mục chỉ tiêu (JSON) để nạp vào phần mềm.
Chạy (từ thư mục PM ASIA):  python app/data/tools/convert-price-list.py
Nguồn: "Cac Ban thu nghiem/Don gia thi nghiem LAS-XD.xls", sheet "Don gia chot".
- Mỗi chỉ tiêu có mã nội bộ ổn định CT-<nhóm>-<số thứ tự> (TT trong Excel có chỗ sai -> đánh lại).
- Mã định mức (DA./TT./CQ./DB.) giữ nguyên ở trường normCode (có mã dùng chung nhiều chỉ tiêu).
- Dòng tiêu đề con (ví dụ "Thử kéo thép hình") được ghép vào tên các chỉ tiêu bên dưới.
- Giá đối thủ (cột K–P) đưa vào "market" – chỉ để tham khảo nội bộ.
"""
import sys, site, json
sys.path.append(site.getusersitepackages())
import xlrd
from collections import Counter

sh = xlrd.open_workbook("Cac Ban thu nghiem/Don gia thi nghiem LAS-XD.xls").sheet_by_name("Don gia chot")
V = lambda r, c: sh.cell_value(r, c)
COMP = {10: "Viện VLXD", 11: "Viện IBST (LAS 03)", 12: "Trọng điểm 1 (ITST)", 13: "Đơn giá Vingroup", 14: "Cty Minh Sơn (Bắc Ninh)", 15: "Cty BTD (Bắc Ninh)"}
groups, items, issues = [], [], []
g = sub = None
for r in range(12, sh.nrows):
    a, b, c, d, e, f, h, j = V(r, 0), str(V(r, 1)).strip(), str(V(r, 2)).strip(), str(V(r, 3)).strip(), V(r, 4), str(V(r, 5)).strip(), V(r, 7), str(V(r, 9)).strip()
    if not c or c.startswith("Ghi chú"):
        continue
    if not b and not d and isinstance(a, float):
        g = {"no": int(a), "name": c}
        groups.append(g)
        sub = None
        continue
    if not b and not d and a == "":
        sub = c
        continue
    if g is None:
        continue
    used = {i["seq"] for i in items if i["groupNo"] == g["no"]}
    seq = int(h) if isinstance(h, float) and h else max(used, default=0) + 1
    if seq in used:  # Excel đánh trùng số thứ tự -> lấy số kế tiếp
        issues.append(f"{g['no']}.{seq} trùng -> {g['no']}.{max(used) + 1}")
        seq = max(used) + 1
    exp = f"{g['no']}.{seq}"
    if str(a).strip() and str(a).strip() != exp:
        issues.append(f"{exp} (Excel ghi {a})")
    market = {COMP[k]: int(V(r, k)) for k in COMP if isinstance(V(r, k), float) and V(r, k) > 0}
    note = f
    for k in COMP:
        if isinstance(V(r, k), str) and V(r, k).strip():
            note = (note + "; " if note else "") + COMP[k] + ": " + V(r, k).strip()
    items.append({
        "code": f"CT-{g['no']:02d}-{seq:02d}", "groupNo": g["no"], "seq": seq, "normCode": b or None,
        "name": f"{sub} – {c}" if sub else c, "unit": d or "Mẫu",
        "price": int(e) if isinstance(e, float) and e > 0 else None,
        "note": note or None, "standards": j or None, "market": market,
    })
dup_codes = [k for k, v in Counter(i["code"] for i in items).items() if v > 1]
assert not dup_codes, dup_codes
shared = sorted(k for k, v in Counter(i["normCode"] for i in items if i["normCode"]).items() if v > 1)
json.dump({"source": 'Don gia thi nghiem LAS-XD.xls – sheet "Don gia chot"', "groups": groups, "items": items,
           "importNotes": {"ttRenumbered": issues, "sharedNormCodes": shared}},
          open("app/data/danh-muc-chi-tieu.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("nhom", len(groups), "chi tieu", len(items), "chua co gia", sum(1 for i in items if i["price"] is None),
      "TT danh lai", len(issues), "ma dinh muc dung chung", len(shared))
