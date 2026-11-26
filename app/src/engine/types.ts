/**
 * ĐỊNH DẠNG CẤU HÌNH (Tài liệu 03 mục 4 & 5). Lưu dạng JSON trong thư mục cau-hinh/ và trong CSDL (có phiên bản).
 * Tên khóa (key) viết không dấu, gạch dưới; nhãn (label) tiếng Việt để hiển thị.
 */

/** Mức xác minh: g = đã xác minh bản gốc, y = nguồn thứ cấp, r = chưa xác minh, k = quyết định nội bộ */
export type VerifyLevel = "g" | "y" | "r" | "k";

export type InputField = {
  key: string;
  label: string;
  unit?: string;
  /** true: nhập cho từng viên/từng hàng; false: một giá trị cho cả mẫu */
  perRow: boolean;
  kind?: "so" | "chu" | "chon";
  options?: string[];
  /** Dải hợp lý – ngoài dải là cờ CHẶN (gõ nhầm) */
  range?: [number, number];
  required?: boolean;
};

export type Formula = {
  key: string;
  label?: string;
  unit?: string;
  expr: string;
  /** true: tính cho từng viên/hàng (kết quả là dãy); false: tính một lần */
  perRow: boolean;
};

export type OutlierRule = {
  /** Biến (dãy) cần xét */
  var: string;
  /** Lệch quá bao nhiêu % so với trung bình thì loại */
  thresholdPct: number;
  /** Số viên được loại tối đa; vượt quá → phải thử lại */
  maxReject: number;
  /** Số viên tối thiểu còn lại sau khi loại */
  minKeep: number;
  /** Căn cứ in trên biên bản */
  basis: string;
};

export type ResultDef = {
  key: string;
  label: string;
  unit?: string;
  expr: string;
  /** Bước làm tròn công bố, ví dụ 0.1 */
  step: number;
};

/** Biểu mẫu tính của một chỉ tiêu */
export type FormSpec = {
  code: string;
  version: number;
  name: string;
  standard: string;
  parameterCodes: string[];
  rows: { count: number; label: string; labels?: string[] };
  /** Thuộc tính lấy từ thông tin mẫu khi tiếp nhận (mác, kích thước…) */
  sampleParams?: { key: string; label: string; unit?: string }[];
  constants?: Record<string, number>;
  inputs: InputField[];
  formulas: Formula[];
  outlier?: OutlierRule;
  results: ResultDef[];
  /** Mã bộ mức yêu cầu dùng để so */
  requirementSet?: string;
  /** Các mã trong sổ xác minh mà biểu mẫu này dựa vào */
  verification: string[];
  stages?: { name: string; hours?: number; days?: number; note?: string }[];
  cases: TestCase[];
  notes?: string;
};

export type TestCase = {
  name: string;
  source: string;
  sample: Record<string, number | string>;
  inputs: Record<string, number | string | (number | null)[] | null>;
  expect: Record<string, number | string | boolean>;
};

export type RequirementRule = {
  key: string;
  label: string;
  /** Kết quả (key trong results) được đem so */
  result: string;
  op: ">=" | "<=" | ">" | "<" | "between" | "=";
  /** Ngưỡng cố định */
  value?: number | string;
  min?: number;
  max?: number;
  /** Ngưỡng phụ thuộc thuộc tính mẫu: by = "mac", table = { "5": 5, "7.5": 7.5 } */
  by?: string;
  table?: Record<string, number | [number, number]>;
  /** Câu in trên phiếu; {v} = ngưỡng, {min}/{max} */
  print: string;
};

export type RequirementSet = {
  code: string;
  version: number;
  name: string;
  document: string;
  rules: RequirementRule[];
  verification: string[];
};

export type LookupTable =
  | { code: string; version: number; name: string; kind: "2d"; xLabel: string; yLabel: string; xs: number[]; ys: number[]; values: (number | null)[][]; verification: string[] }
  | { code: string; version: number; name: string; kind: "1d"; xLabel: string; points: [number, number][]; verification: string[] }
  | { code: string; version: number; name: string; kind: "khoang"; xLabel: string; bands: { from?: number; to?: number; value: number | string }[]; verification: string[] };
