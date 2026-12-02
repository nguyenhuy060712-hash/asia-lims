/** Khung xương hiển thị trong lúc nội dung trang (phụ thuộc người dùng) đang tải */
export function PageLoading() {
  return (
    <div className="page" aria-busy="true" aria-label="Đang tải">
      <div className="crumb skel" style={{ width: 120, height: 12 }} />
      <div className="skel" style={{ width: 280, height: 32, margin: "8px 0 20px" }} />
      <div className="card" style={{ height: 240 }} />
    </div>
  );
}
