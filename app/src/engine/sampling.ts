/**
 * SỐ LƯỢNG MẪU CẦN NHẬN & PHÂN VIÊN (Tài liệu 03 mục 4.3).
 * - Kiểu "dem" (gạch…): cộng số viên từng chỉ tiêu, trừ phần dùng lại, + dự phòng thử lại + mẫu lưu; phân viên theo thứ tự.
 * - Kiểu "khoi_luong" (cốt liệu…): cộng khối lượng nhỏ nhất theo cỡ hạt (TCVN 7572-1 Bảng 3) × hệ số + mẫu lưu.
 */
export type SamplingItem = {
  key: string;
  label: string;
  /** Mã chỉ tiêu trong danh mục (CT-…), để tiếp nhận tự chọn dòng này */
  parameter?: string;
  /** Kiểu đếm: số viên */
  count?: number;
  /** Dùng chung viên với chỉ tiêu khác (ví dụ đo kích thước xong dùng tiếp cho nén) */
  reuse?: string;
  /** Tùy chọn dùng lại (ví dụ hút nước dùng 5 nửa viên sau nén) – bật khi tiếp nhận */
  reuseOption?: { of: string; label: string };
  /** Kiểu khối lượng: kg theo từng dải cỡ hạt (null = phải đập xuống cỡ nhỏ hơn liền kề) */
  kg?: (number | null)[];
  note?: string;
};
export type SamplingSpec = {
  code: string;
  version: number;
  name: string;
  groupNo: number;
  mode: "dem" | "khoi_luong";
  unit: string;
  standard: string;
  items: SamplingItem[];
  spare?: { count: number; label: string };
  retain: { count?: number; sameAs?: string; label: string };
  /** Kiểu khối lượng: các dải cỡ hạt và cách quy cỡ hạt mẫu về dải theo Dmax */
  bands?: string[];
  bandOf?: Record<string, string>;
  factor?: number;
  verification: string[];
  cases: { name: string; select: string[]; attrs?: Record<string, string | boolean>; expect: { total: number; allocation?: Record<string, string> } }[];
  notes?: string;
};

export type Allocation = { key: string; label: string; amount: number; range?: string; note?: string };
export type SamplingOut = { total: number; unit: string; allocation: Allocation[]; warnings: string[] };

const r2 = (x: number) => Math.round(x * 100) / 100;
const range = (a: number, n: number) => (n === 1 ? `${a}` : `${a}–${a + n - 1}`);

export function computeSampling(spec: SamplingSpec, select: string[], attrs: Record<string, string | boolean> = {}): SamplingOut {
  const chosen = spec.items.filter((i) => select.includes(i.key));
  const warnings: string[] = [];
  const allocation: Allocation[] = [];
  if (spec.mode === "dem") {
    let next = 1;
    const ranges = new Map<string, string>();
    for (const it of chosen) {
      const shareWith = it.reuse && select.includes(it.reuse) ? it.reuse : it.reuseOption && attrs[it.reuseOption.of] && select.includes(it.reuseOption.of) ? it.reuseOption.of : null;
      if (shareWith) {
        // Viên dùng chung: lấy dải của chỉ tiêu kia (nếu chưa cấp thì cấp trước)
        if (!ranges.has(shareWith)) {
          const other = spec.items.find((x) => x.key === shareWith)!;
          ranges.set(shareWith, range(next, other.count ?? 0));
          next += other.count ?? 0;
        }
        ranges.set(it.key, ranges.get(shareWith)!);
        allocation.push({ key: it.key, label: it.label, amount: 0, range: ranges.get(it.key), note: it.reuse === shareWith ? "Dùng chung viên" : it.reuseOption?.label });
        continue;
      }
      if (!ranges.has(it.key)) {
        ranges.set(it.key, range(next, it.count ?? 0));
        next += it.count ?? 0;
      }
      allocation.push({ key: it.key, label: it.label, amount: it.count ?? 0, range: ranges.get(it.key), note: it.note });
    }
    if (chosen.length && spec.spare) { allocation.push({ key: "du_phong", label: spec.spare.label, amount: spec.spare.count, range: range(next, spec.spare.count) }); next += spec.spare.count; }
    if (chosen.length && spec.retain.count) { allocation.push({ key: "luu", label: spec.retain.label, amount: spec.retain.count, range: range(next, spec.retain.count) }); next += spec.retain.count; }
    return { total: next - 1, unit: spec.unit, allocation, warnings };
  }
  // Kiểu khối lượng
  const size = String(attrs.co_hat ?? "");
  const band = spec.bandOf?.[size];
  if (!band) return { total: 0, unit: spec.unit, allocation: [], warnings: [size ? `Chưa cấu hình dải cỡ hạt cho ${size}` : "Chọn cỡ hạt để tính khối lượng"] };
  const bi = spec.bands!.indexOf(band);
  let sum = 0;
  for (const it of chosen) {
    let i = bi, v = it.kg?.[i] ?? null;
    while (v == null && i > 0) { i--; v = it.kg?.[i] ?? null; }
    if (v == null) { warnings.push(`${it.label}: chưa có khối lượng cho dải ${band}`); continue; }
    sum += v;
    allocation.push({ key: it.key, label: it.label, amount: v, note: i !== bi ? `Đập xuống cỡ ${spec.bands![i]} trước khi thử` : it.note });
  }
  const factor = spec.factor ?? 1;
  const test = r2(sum * factor);
  let retain = spec.retain.count ?? 0;
  if (spec.retain.sameAs) retain = allocation.find((a) => a.key === spec.retain.sameAs)?.amount ?? spec.items.find((x) => x.key === spec.retain.sameAs)?.kg?.[bi] ?? 0;
  if (chosen.length && factor !== 1) allocation.push({ key: "he_so", label: `Hệ số rút gọn/dự phòng × ${String(factor).replace(".", ",")}`, amount: r2(test - sum) });
  if (chosen.length && retain) allocation.push({ key: "luu", label: spec.retain.label, amount: retain });
  return { total: chosen.length ? r2(test + retain) : 0, unit: spec.unit, allocation, warnings };
}

export function runSamplingCases(spec: SamplingSpec) {
  return spec.cases.map((c) => {
    const out = computeSampling(spec, c.select, c.attrs);
    const diffs: string[] = [];
    if (Math.abs(out.total - c.expect.total) > 1e-9) diffs.push(`tổng: mong đợi ${c.expect.total}, được ${out.total} ${spec.unit}`);
    for (const [k, v] of Object.entries(c.expect.allocation ?? {})) {
      const a = out.allocation.find((x) => x.key === k);
      if (a?.range !== v) diffs.push(`${k}: mong đợi viên ${v}, được ${a?.range ?? "—"}`);
    }
    return { name: c.name, ok: diffs.length === 0, diffs, out };
  });
}
