/** Khung xương hiển thị trong lúc nội dung trang (phụ thuộc người dùng) đang tải */
export function PageLoading() {
  return (
    <div className="page" aria-busy="true" aria-label="Đang tải">
      <div className="crumb" style={{ width: 120, height: 12, background: "var(--surface-2)", borderRadius: 4 }} />
      <div style={{ width: 280, height: 26, background: "var(--surface-2)", borderRadius: 6, margin: "8px 0 20px" }} />
      <div className="card" style={{ height: 240, background: "var(--surface)" }} />
    </div>
  );
}
