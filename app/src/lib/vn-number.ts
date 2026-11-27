/**
 * ĐỌC SỐ KIỂU VIỆT NAM (dùng được cả trình duyệt và máy chủ).
 * - "78,96" · "78.96" · "1.466,25" · "1,466.25" · "1466" · "-0,5" → số
 * - Một dấu chấm và đúng 3 chữ số sau ("4.710") là MƠ HỒ (bốn nghìn bảy trăm mười hay 4,71?) → không đoán, báo người dùng gõ lại
 * Trả về: number | null (ô trống) | NaN (không phải số / mơ hồ). Dùng `vnNumberProblem` để lấy câu giải thích.
 */
export function parseVN(input: string | number | null | undefined): number | null {
  if (input == null) return null;
  if (typeof input === "number") return Number.isFinite(input) ? input : NaN;
  let t = input.trim().replace(/[\s ]/g, "");
  if (t === "") return null;
  if (!/^[+-]?[\d.,]+$/.test(t)) return NaN;
  const dots = (t.match(/\./g) ?? []).length, commas = (t.match(/,/g) ?? []).length;
  if (dots && commas) {
    // Dấu xuất hiện sau cùng là dấu thập phân, dấu còn lại là phân cách nghìn
    const dec = t.lastIndexOf(",") > t.lastIndexOf(".") ? "," : ".";
    const thou = dec === "," ? "." : ",";
    if ((t.split(dec).length - 1) > 1) return NaN;
    if (!new RegExp(`^[+-]?\\d{1,3}(\\${thou}\\d{3})*\\${dec}\\d+$`).test(t)) return NaN;
    t = t.split(thou).join("").replace(dec, ".");
  } else if (commas) {
    if (commas > 1) {
      if (!/^[+-]?\d{1,3}(,\d{3})+$/.test(t)) return NaN;
      t = t.replace(/,/g, "");
    } else t = t.replace(",", ".");
  } else if (dots) {
    if (dots > 1) {
      if (!/^[+-]?\d{1,3}(\.\d{3})+$/.test(t)) return NaN;
      t = t.replace(/\./g, "");
    } else if (/^[+-]?\d{1,3}\.\d{3}$/.test(t) && !/^[+-]?0\./.test(t)) return NaN; // mơ hồ
  }
  const n = Number(t);
  return Number.isFinite(n) ? n : NaN;
}

/** Câu giải thích khi không đọc được, để hiện cho người dùng */
export function vnNumberProblem(input: string): string | null {
  const v = parseVN(input);
  if (!Number.isNaN(v)) return null;
  const t = input.trim();
  if (/^[+-]?\d{1,3}\.\d{3}$/.test(t)) return `“${t}” không rõ: gõ ${t.replace(".", "")} (nếu là số nghìn) hoặc ${t.replace(".", ",")} (nếu là số thập phân)`;
  return `“${t}” không phải số`;
}
