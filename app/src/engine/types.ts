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
  /** Công thức chung trả về dãy theo hàng (ví dụ CONG_DON) – hiện thành cột trong bảng */
  series?: boolean;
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
  /** Kết quả là dãy theo hàng (ví dụ % sót tích lũy từng sàng) */
  perRow?: boolean;
  /** Kết quả dạng chữ: giá trị số sau làm tròn → câu in (ví dụ 1 → "Trong vùng cốt liệu vô hại") */
  text?: Record<string, string>;
  /** Thêm tiền tố khi điều kiện đúng, ví dụ thời gian mở: mốc lớn nhất vẫn đạt → "≥ 30" */
  prefix?: { when: string; text: string };
};

/** Cảnh báo tự động (sai lệch phương pháp…): biểu thức `when` đúng → gắn cờ */
export type WarningRule = { code: string; level: "canh_bao" | "thong_tin"; when: string; perRow?: boolean; message: string };

/** Biểu mẫu tính của một chỉ tiêu */
export type FormSpec = {
  code: string;
  version: number;
  name: string;
  standard: string;
  parameterCodes: string[];
  /** Hàng nhập: cố định (count/labels) hoặc theo thuộc tính mẫu (by + sets, ví dụ bộ sàng theo cỡ hạt) */
  rows: { count: number; label: string; labels?: string[]; by?: string; sets?: Record<string, string[]> };
  /** Thuộc tính lấy từ thông tin mẫu khi tiếp nhận (mác, cỡ hạt…) */
  sampleParams?: { key: string; label: string; unit?: string; options?: { value: string; label: string }[] }[];
  constants?: Record<string, number>;
  inputs: InputField[];
  formulas: Formula[];
  outlier?: OutlierRule;
  results: ResultDef[];
  warnings?: WarningRule[];
  /** Mã bộ mức yêu cầu dùng để so */
  requirementSet?: string;
  /** Các mã trong sổ xác minh mà biểu mẫu này dựa vào */
  verification: string[];
  stages?: { name: string; hours?: number; days?: number; note?: string }[];
  /** Điều kiện môi trường bắt buộc khi thử (K07) – ngoài khoảng thì phải ghi sai lệch phương pháp */
  env?: { tMin?: number; tMax?: number; hMin?: number; hMax?: number; note?: string };
  cases: TestCase[];
  notes?: string;
};

export type TestCase = {
  name: string;
  source: string;
  sample: Record<string, number | string>;
  inputs: Record<string, number | string | (number | null)[] | null>;
  expect: Record<string, number | string | boolean | number[]>;
};

export type RequirementRule = {
  key: string;
  label: string;
  /** Kết quả (key trong results) được đem so */
  result: string;
  /** envelope = bao cấp phối: so từng hàng (sàng) với khoảng [min, max] */
  op: ">=" | "<=" | ">" | "<" | "between" | "=" | "envelope";
  /** Ngưỡng cố định */
  value?: number | string;
  min?: number;
  max?: number;
  /** Ngưỡng phụ thuộc thuộc tính mẫu: by = "mac", table = { "5": 5, "7.5": 7.5 } */
  by?: string;
  table?: Record<string, number | [number, number]>;
  /** Bao cấp phối: theo giá trị thuộc tính (cỡ hạt) → nhãn hàng (sàng) → [min, max] */
  envelope?: Record<string, Record<string, [number, number]>>;
  /** Chưa khai thuộc tính (ví dụ cấp bê tông) → in đủ các mức, không tự kết luận */
  printAll?: boolean;
  /** Chỉ áp dụng khi thuộc tính mẫu khớp, ví dụ { "loai": "soi" }; nhiều giá trị cách nhau bằng "|" */
  onlyIf?: Record<string, string>;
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
  | { code: string; version: number; name: string; kind: "khoang"; xLabel: string; /** "upper": khoảng (từ, đến] – mặc định [từ, đến) */ closed?: "upper"; bands: { from?: number; to?: number; value: number | string }[]; verification: string[] };
