import path from "node:path";

/**
 * Tìm tệp trong kho (PDF, ảnh) theo đường dẫn lưu ở CSDL. Đường dẫn cũ có thể là đường dẫn tuyệt đối của MÁY KHÁC
 * (khôi phục sao lưu sang máy mới, đổi thư mục) → lấy phần sau thư mục kho cũ (tên có chữ "files") rồi ghép vào kho hiện tại.
 * Luôn trả đường dẫn nằm TRONG kho; không được thì ném lỗi (chặn thoát thư mục).
 */
export function resolveStored(root: string, p: string): string {
  const inside = (x: string) => x.startsWith(root + path.sep);
  const abs = path.resolve(/* turbopackIgnore: true */ root, p);
  if (inside(abs)) return abs;
  const tail = p.replaceAll("\\", "/").match(/\/[^/]*files[^/]*\/(.+)$/)?.[1];
  const moved = tail ? path.resolve(/* turbopackIgnore: true */ root, tail) : "";
  if (!inside(moved)) throw new Error("Đường dẫn tệp không hợp lệ");
  return moved;
}
