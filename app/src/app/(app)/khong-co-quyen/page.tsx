import Link from "next/link";

export default function NoAccess() {
  return (
    <div className="page">
      <div className="card card-b" style={{ maxWidth: 520 }}>
        <h1>Bạn chưa có quyền mở trang này</h1>
        <p className="muted">Nếu cần dùng chức năng này, hãy liên hệ Quản trị viên để được gán vai trò phù hợp.</p>
        <Link className="btn" href="/tong-quan">Về Tổng quan</Link>
      </div>
    </div>
  );
}
