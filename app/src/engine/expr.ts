import Decimal from "decimal.js";
import { parse, type MathNode } from "mathjs";
import type { LookupTable } from "./types";

/**
 * BỘ ĐÁNH GIÁ CÔNG THỨC – an toàn.
 * - Chỉ dùng mathjs để ĐỌC (phân tích cú pháp); KHÔNG dùng math.evaluate.
 * - Tự duyệt cây với danh sách loại nút và hàm được phép; mọi thứ khác bị từ chối.
 * - Tính bằng số thập phân chính xác (decimal.js), không có sai số kiểu 0,1 + 0,2.
 * - Giới hạn độ dài, độ sâu, kích thước dãy để không treo máy.
 */
const D = Decimal.clone({ precision: 40, rounding: Decimal.ROUND_HALF_UP });
export type Dec = InstanceType<typeof D>;
export { D as Dec };

export type Value = Dec | Dec[] | boolean | string | null;
export type Scope = Record<string, Value>;
export type Ctx = { scope: Scope; tables: Record<string, LookupTable> };

const MAX_LEN = 600, MAX_DEPTH = 40, MAX_ARRAY = 500;
const OPS = new Set(["add", "subtract", "multiply", "divide", "pow", "unaryMinus", "unaryPlus", "larger", "smaller", "largerEq", "smallerEq", "equal", "unequal", "and", "or", "not"]);

export class FormulaError extends Error {}

const cache = new Map<string, MathNode>();
export function compile(expr: string): MathNode {
  const hit = cache.get(expr);
  if (hit) return hit;
  if (expr.length > MAX_LEN) throw new FormulaError(`Công thức quá dài (> ${MAX_LEN} ký tự).`);
  let node: MathNode;
  try {
    node = parse(expr);
  } catch (e) {
    throw new FormulaError(`Công thức sai cú pháp: ${(e as Error).message}`);
  }
  validate(node, 0);
  cache.set(expr, node);
  return node;
}

function validate(n: MathNode, depth: number): void {
  if (depth > MAX_DEPTH) throw new FormulaError("Công thức lồng quá sâu.");
  const t = n.type;
  const a = n as unknown as Record<string, unknown>;
  switch (t) {
    case "ConstantNode":
      if (typeof a.value !== "number" && typeof a.value !== "string" && typeof a.value !== "boolean") throw new FormulaError("Hằng số không hợp lệ.");
      return;
    case "SymbolNode":
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(String(a.name))) throw new FormulaError(`Tên biến không hợp lệ: ${String(a.name)}`);
      return;
    case "ParenthesisNode":
      return validate(a.content as MathNode, depth + 1);
    case "OperatorNode":
      if (!OPS.has(String(a.fn))) throw new FormulaError(`Phép toán không được phép: ${String(a.op)}`);
      for (const x of a.args as MathNode[]) validate(x, depth + 1);
      return;
    case "ConditionalNode":
      validate(a.condition as MathNode, depth + 1);
      validate(a.trueExpr as MathNode, depth + 1);
      validate(a.falseExpr as MathNode, depth + 1);
      return;
    case "FunctionNode": {
      const fn = a.fn as MathNode;
      if (fn.type !== "SymbolNode") throw new FormulaError("Chỉ được gọi hàm theo tên.");
      const name = String((fn as unknown as { name: string }).name);
      if (!(name in FUNCS)) throw new FormulaError(`Hàm không có trong thư viện: ${name}`);
      for (const x of a.args as MathNode[]) validate(x, depth + 1);
      return;
    }
    case "AccessorNode": {
      // Chỉ cho phép lấy phần tử của dãy theo số thứ tự cố định: x[2]
      const obj = a.object as MathNode;
      const idx = a.index as { dimensions: MathNode[] };
      if (obj.type !== "SymbolNode" || idx.dimensions.length !== 1 || idx.dimensions[0].type !== "ConstantNode") throw new FormulaError("Chỉ được lấy phần tử dãy dạng ten[số].");
      return;
    }
    default:
      throw new FormulaError(`Thành phần không được phép trong công thức: ${t}`);
  }
}

/* ===== Chuyển đổi giá trị ===== */
export const dec = (v: number | string | Dec): Dec => new D(v);
function num(v: Value, what: string): Dec {
  if (v instanceof D) return v;
  if (typeof v === "boolean") return new D(v ? 1 : 0);
  throw new FormulaError(`${what}: cần một số`);
}
function series(v: Value, what: string): Dec[] {
  if (Array.isArray(v)) return v;
  if (v instanceof D) return [v];
  throw new FormulaError(`${what}: cần một dãy số`);
}
function bool(v: Value): boolean {
  if (typeof v === "boolean") return v;
  if (v instanceof D) return !v.isZero();
  return !!v;
}

/* ===== Hàm thư viện (tên tiếng Việt – Tài liệu 03 mục 4.4) ===== */
type Fn = (args: MathNode[], ctx: Ctx) => Value;
const ev = (n: MathNode, ctx: Ctx) => evaluate(n, ctx);
const ser = (n: MathNode, ctx: Ctx, f: string) => series(ev(n, ctx), f).filter((x) => x != null);
const tableArg = (n: MathNode, ctx: Ctx, f: string): LookupTable => {
  if (n.type !== "SymbolNode") throw new FormulaError(`${f}: tham số đầu là tên bảng tra`);
  const t = ctx.tables[(n as unknown as { name: string }).name];
  if (!t) throw new FormulaError(`${f}: không tìm thấy bảng tra ${(n as unknown as { name: string }).name}`);
  return t;
};

function interp(x0: Dec, y0: Dec, x1: Dec, y1: Dec, x: Dec): Dec {
  if (x1.eq(x0)) return y0;
  return y0.plus(y1.minus(y0).times(x.minus(x0)).div(x1.minus(x0)));
}
function bracket(xs: number[], x: Dec, f: string): [number, number] {
  const n = xs.length;
  if (x.lt(xs[0]) || x.gt(xs[n - 1])) throw new FormulaError(`${f}: giá trị ${x.toString()} nằm ngoài bảng (${xs[0]}–${xs[n - 1]})`);
  for (let i = 0; i < n - 1; i++) if (x.gte(xs[i]) && x.lte(xs[i + 1])) return [i, i + 1];
  return [n - 1, n - 1];
}

const FUNCS: Record<string, Fn> = {
  TONG: ([a], c) => ser(a, c, "TONG").reduce((s, x) => s.plus(x), new D(0)),
  TRUNG_BINH: ([a], c) => {
    const s = ser(a, c, "TRUNG_BINH");
    if (!s.length) throw new FormulaError("TRUNG_BINH: dãy rỗng");
    return s.reduce((t, x) => t.plus(x), new D(0)).div(s.length);
  },
  NHO_NHAT: ([a], c) => D.min(...ser(a, c, "NHO_NHAT")),
  LON_NHAT: ([a], c) => D.max(...ser(a, c, "LON_NHAT")),
  DEM: ([a], c) => new D(ser(a, c, "DEM").length),
  TRUNG_VI: ([a], c) => {
    const s = [...ser(a, c, "TRUNG_VI")].sort((x, y) => x.cmp(y));
    const m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : s[m - 1].plus(s[m]).div(2);
  },
  DO_LECH_CHUAN: ([a], c) => {
    const s = ser(a, c, "DO_LECH_CHUAN");
    if (s.length < 2) throw new FormulaError("DO_LECH_CHUAN: cần ít nhất 2 giá trị");
    const m = s.reduce((t, x) => t.plus(x), new D(0)).div(s.length);
    return s.reduce((t, x) => t.plus(x.minus(m).pow(2)), new D(0)).div(s.length - 1).sqrt();
  },
  CONG_DON: ([a], c) => {
    let run = new D(0);
    return ser(a, c, "CONG_DON").map((x) => (run = run.plus(x)));
  },
  TI_LE_PHAN_TRAM: ([a, b], c) => {
    const tot = num(ev(b, c), "TI_LE_PHAN_TRAM");
    const v = ev(a, c);
    if (tot.isZero()) throw new FormulaError("TI_LE_PHAN_TRAM: tổng bằng 0");
    return Array.isArray(v) ? v.map((x) => x.times(100).div(tot)) : num(v, "TI_LE_PHAN_TRAM").times(100).div(tot);
  },
  CAN: ([a], c) => {
    const v = num(ev(a, c), "CAN");
    if (v.isNeg()) throw new FormulaError("CAN: số âm");
    return v.sqrt();
  },
  TRI_TUYET_DOI: ([a], c) => num(ev(a, c), "TRI_TUYET_DOI").abs(),
  LOG10: ([a], c) => num(ev(a, c), "LOG10").log(10),
  PI: () => D.acos(-1),
  LAM_TRON: ([a, b], c) => roundStep(num(ev(a, c), "LAM_TRON"), num(ev(b, c), "LAM_TRON")),
  NEU: ([cond, a, b], c) => (bool(ev(cond, c)) ? ev(a, c) : ev(b, c)),
  NOI_SUY: ([t, x], c) => {
    const tb = tableArg(t, c, "NOI_SUY");
    if (tb.kind !== "1d") throw new FormulaError("NOI_SUY: cần bảng 1 chiều");
    const xv = num(ev(x, c), "NOI_SUY");
    const xs = tb.points.map((p) => p[0]);
    const [i, j] = bracket(xs, xv, "NOI_SUY");
    return interp(new D(tb.points[i][0]), new D(tb.points[i][1]), new D(tb.points[j][0]), new D(tb.points[j][1]), xv);
  },
  NOI_SUY_2D: ([t, x, y], c) => {
    const tb = tableArg(t, c, "NOI_SUY_2D");
    if (tb.kind !== "2d") throw new FormulaError("NOI_SUY_2D: cần bảng 2 chiều");
    const xv = num(ev(x, c), "NOI_SUY_2D"), yv = num(ev(y, c), "NOI_SUY_2D");
    const [i0, i1] = bracket(tb.xs, xv, `NOI_SUY_2D (${tb.xLabel})`);
    const [j0, j1] = bracket(tb.ys, yv, `NOI_SUY_2D (${tb.yLabel})`);
    const v = (i: number, j: number) => {
      const z = tb.values[i][j];
      if (z == null) throw new FormulaError(`NOI_SUY_2D: bảng không có giá trị tại ${tb.xLabel}=${tb.xs[i]}, ${tb.yLabel}=${tb.ys[j]}`);
      return new D(z);
    };
    // Nội suy theo y ở hai hàng x, rồi nội suy theo x
    const r0 = interp(new D(tb.ys[j0]), v(i0, j0), new D(tb.ys[j1]), v(i0, j1), yv);
    const r1 = interp(new D(tb.ys[j0]), v(i1, j0), new D(tb.ys[j1]), v(i1, j1), yv);
    return interp(new D(tb.xs[i0]), r0, new D(tb.xs[i1]), r1, xv);
  },
  TRA_KHOANG: ([t, x], c) => {
    const tb = tableArg(t, c, "TRA_KHOANG");
    if (tb.kind !== "khoang") throw new FormulaError("TRA_KHOANG: cần bảng khoảng");
    const xv = num(ev(x, c), "TRA_KHOANG");
    const up = tb.closed === "upper";
    const b = tb.bands.find((b) => (b.from == null || (up ? xv.gt(b.from) : xv.gte(b.from))) && (b.to == null || (up ? xv.lte(b.to) : xv.lt(b.to))));
    if (!b) throw new FormulaError(`TRA_KHOANG: ${xv.toString()} không thuộc khoảng nào của bảng ${tb.name}`);
    return typeof b.value === "number" ? new D(b.value) : b.value;
  },
};
export const FUNCTION_NAMES = Object.keys(FUNCS);

/** Làm tròn theo bước (0,1 / 0,01 / 0,5 …), quy tắc làm tròn thông thường (≥ 5 lên) */
export function roundStep(x: Dec, step: Dec | number): Dec {
  const s = step instanceof D ? step : new D(step);
  if (s.lte(0)) throw new FormulaError("Bước làm tròn phải > 0");
  return x.div(s).toDecimalPlaces(0, Decimal.ROUND_HALF_UP).times(s);
}

const BIN: Record<string, (a: Dec, b: Dec) => Value> = {
  add: (a, b) => a.plus(b),
  subtract: (a, b) => a.minus(b),
  multiply: (a, b) => a.times(b),
  divide: (a, b) => {
    if (b.isZero()) throw new FormulaError("Chia cho 0");
    return a.div(b);
  },
  pow: (a, b) => {
    if (b.abs().gt(100)) throw new FormulaError("Số mũ quá lớn");
    return a.pow(b);
  },
  larger: (a, b) => a.gt(b),
  smaller: (a, b) => a.lt(b),
  largerEq: (a, b) => a.gte(b),
  smallerEq: (a, b) => a.lte(b),
  equal: (a, b) => a.eq(b),
  unequal: (a, b) => !a.eq(b),
};

/** Biến có trong phạm vi (kể cả phạm vi cha của từng viên), không lấy thuộc tính có sẵn của Object */
function hasVar(scope: Scope, name: string): boolean {
  for (let o: object | null = scope; o && o !== Object.prototype; o = Object.getPrototypeOf(o)) if (Object.prototype.hasOwnProperty.call(o, name)) return true;
  return false;
}

export function evaluate(n: MathNode, ctx: Ctx): Value {
  const a = n as unknown as Record<string, unknown>;
  switch (n.type) {
    case "ConstantNode": {
      const v = a.value;
      return typeof v === "number" ? new D(String(v)) : (v as string | boolean);
    }
    case "SymbolNode": {
      const name = String(a.name);
      if (name === "PI") return D.acos(-1);
      if (!hasVar(ctx.scope, name)) throw new FormulaError(`Chưa có giá trị: ${name}`);
      const v = ctx.scope[name];
      if (v == null) throw new FormulaError(`Chưa nhập: ${name}`);
      if (Array.isArray(v) && v.length > MAX_ARRAY) throw new FormulaError("Dãy quá dài");
      return v;
    }
    case "ParenthesisNode":
      return evaluate(a.content as MathNode, ctx);
    case "ConditionalNode":
      return bool(evaluate(a.condition as MathNode, ctx)) ? evaluate(a.trueExpr as MathNode, ctx) : evaluate(a.falseExpr as MathNode, ctx);
    case "AccessorNode": {
      const arr = series(evaluate(a.object as MathNode, ctx), "Lấy phần tử");
      const i = Number((a.index as { dimensions: { value: number }[] }).dimensions[0].value);
      if (!Number.isInteger(i) || i < 1 || i > arr.length) throw new FormulaError(`Không có phần tử thứ ${i}`);
      return arr[i - 1];
    }
    case "FunctionNode": {
      const name = String((a.fn as unknown as { name: string }).name);
      return FUNCS[name](a.args as MathNode[], ctx);
    }
    case "OperatorNode": {
      const fn = String(a.fn);
      const args = a.args as MathNode[];
      if (fn === "unaryMinus") return num(evaluate(args[0], ctx), "-").neg();
      if (fn === "unaryPlus") return num(evaluate(args[0], ctx), "+");
      if (fn === "not") return !bool(evaluate(args[0], ctx));
      if (fn === "and") return bool(evaluate(args[0], ctx)) && bool(evaluate(args[1], ctx));
      if (fn === "or") return bool(evaluate(args[0], ctx)) || bool(evaluate(args[1], ctx));
      const l = evaluate(args[0], ctx), r = evaluate(args[1], ctx);
      // So sánh chữ (ví dụ loai_da == "tram_tich")
      if ((fn === "equal" || fn === "unequal") && (typeof l === "string" || typeof r === "string")) return fn === "equal" ? l === r : l !== r;
      if (Array.isArray(l) || Array.isArray(r)) throw new FormulaError("Phép tính trên dãy: dùng công thức theo từng viên hoặc hàm TONG/TRUNG_BINH…");
      return BIN[fn](num(l, fn), num(r, fn));
    }
    default:
      throw new FormulaError(`Không hỗ trợ: ${n.type}`);
  }
}

export function evalExpr(expr: string, ctx: Ctx): Value {
  return evaluate(compile(expr), ctx);
}

/** Các biến mà công thức dùng (để kiểm tra phụ thuộc khi cấu hình) */
export function symbolsOf(expr: string): string[] {
  const out = new Set<string>();
  compile(expr).traverse((node, path, parent) => {
    if (node.type === "SymbolNode" && !(parent?.type === "FunctionNode" && path === "fn")) out.add((node as unknown as { name: string }).name);
  });
  return [...out];
}
