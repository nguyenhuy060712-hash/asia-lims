/**
 * BIỂU TƯỢNG NÉT TỰ VẼ (Tài liệu 05 mục 2.4) – khung 24 × 24, nét 2, màu theo chữ xung quanh.
 * Chỉ là hình minh họa cạnh chữ nên luôn ẩn với trình đọc màn hình; nút chỉ có biểu tượng phải có aria-label.
 */
const P = {
  // Loại hồ sơ
  phieu: "M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5",
  mau: "M9 3h6M10 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4a1.5 1.5 0 0 0 1.3-2L14 9V3",
  chi_tieu: "M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9",
  khach: "M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6",
  // Thanh trên
  tim: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M20 20l-4-4",
  quet: "M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10",
  chuong: "M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0",
  hoi: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6M12 17h.01",
  menu: "M4 7h16M4 12h16M4 17h16",
  ra: "M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 8l-4 4 4 4M6 12h9",
  // Dùng chung
  phai: "M9 6l6 6-6 6",
  len: "M12 19V5M6 11l6-6 6 6",
  them: "M5 12h.01M12 12h.01M19 12h.01",
  dong: "M6 6l12 12M18 6L6 18",
  ghim: "M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4L14.5 7",
  xe: "M3 6h11v11H3zM14 10h4l3 3v4h-7M7 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4M17.5 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4",
  tien: "M3 6h18v12H3zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M6 9v.01M18 15v.01",
  tep: "M4 6a2 2 0 0 1 2-2h4l2 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z",
  nhat_ky: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2",
  khoa: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  bang: "M4 5h16v14H4zM4 10h16M4 15h16",
  the: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  may: "M4 20h16M6 20V8h12v12M9 8V4h6v4M9 13h6",
} as const;

export type IconName = keyof typeof P;
export type ObjKind = "phieu" | "mau" | "chi_tieu" | "khach";

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={name === "them" ? 3.5 : 2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name]} />
    </svg>
  );
}

/** Ô biểu tượng màu theo loại hồ sơ: Phiếu chàm · Mẫu xanh ngọc · Chỉ tiêu cam đất · Khách tím */
export function ObjIcon({ kind, size = "md" }: { kind: ObjKind; size?: "s" | "md" | "lg" }) {
  return <span className={`obj o-${kind}${size === "md" ? "" : ` ${size}`}`} aria-hidden="true"><Icon name={kind} size={size === "s" ? 16 : size === "lg" ? 26 : 22} /></span>;
}
