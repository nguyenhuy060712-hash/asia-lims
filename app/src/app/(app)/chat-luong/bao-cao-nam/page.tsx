import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/db/client";
import { requireUser } from "@/lib/dal";
import { fmtDate, todayVN } from "@/lib/catalog-core";
import { annualReport } from "@/lib/annual-core";
import { PageLoading } from "@/components/page-loading";
import { Crumb } from "@/components/catalog-ui";

export const metadata: Metadata = { title: "Báo cáo năm – Sở Xây dựng" };

/** A11 – Báo cáo hoạt động thí nghiệm hằng năm gửi Sở Xây dựng (hạn 15/12) + danh mục năng lực đã công bố */
async function Content({ searchParams }: { searchParams: Promise<{ nam?: string }> }) {
  const u = await requireUser();
  if (!(u.access.permissions.has("ket_qua.duyet") || u.access.permissions.has("cau_hinh.sua_bang"))) redirect("/khong-co-quyen");
  const today = todayVN();
  const cur = Number(today.slice(0, 4));
  const y = Number((await searchParams).nam) || cur;
  const r = await annualReport(db, y, today);
  const s = r.summary;
  const deadline = `${y}-12-15`;
  const daysLeft = Math.round((Date.parse(deadline) - Date.parse(today)) / 86_400_000);
  const kpi: [string, number, string?][] = [
    ["Phiếu yêu cầu", s.requests], ["Mẫu đã nhận", s.samples], ["Lượt chỉ tiêu", s.tests], ["Phiếu kết quả", s.reports],
    ["Thử lại", s.retests], ["Thuê thầu phụ", s.outsourced], ["Bản thay thế", s.replacements], ["Sự không phù hợp", s.nonconformities],
    ["Thử nghiệm viên", s.staff], ["Thiết bị", s.equipment], ["Thiết bị quá hạn HC", s.equipmentExpired, s.equipmentExpired ? "bad" : undefined], ["Mẫu chưa trả", s.pendingSamples],
  ];
  return (
    <div className="page">
      <Crumb items={[["Chất lượng"], ["Báo cáo năm – Sở Xây dựng"]]} />
      <div className="phead">
        <div className="t"><h1>Báo cáo hoạt động thí nghiệm năm {y}</h1><p>Gửi Sở Xây dựng trước 15/12 hằng năm (NĐ 62/2016 sửa bởi NĐ 14/2026/NĐ-CP). Kỳ số liệu {fmtDate(r.from)} – {fmtDate(r.to)}.</p></div>
        <div className="acts">
          {[cur - 1, cur].map((n) => <Link key={n} href={`/chat-luong/bao-cao-nam?nam=${n}`} className={`btn sm ${n === y ? "pri" : ""}`}>{n}</Link>)}
          <a className="btn pri" href={`/api/xuat/bao-cao-nam?nam=${y}`}>Xuất Excel (8 trang tính)</a>
        </div>
      </div>
      {y === cur && daysLeft >= 0 && <div className={`banner ${daysLeft <= 14 ? "warn" : "info"}`}><b>Hạn nộp 15/12/{y}</b><span>còn {daysLeft} ngày. Chưa có mẫu thống nhất toàn quốc – nếu Sở Xây dựng nơi đặt phòng có mẫu riêng, gửi mẫu đó để chỉnh cột cho khớp.</span></div>}
      <div className="grid g-4" style={{ margin: "16px 0" }}>
        {kpi.map(([l, v, tone]) => <div key={l} className="card kpi"><div className="l">{l}</div><div className="v" style={tone ? { color: `var(--${tone}-fg)` } : undefined}>{v.toLocaleString("vi-VN")}</div></div>)}
      </div>
      <div className="grid g-2" style={{ alignItems: "start" }}>
        <section className="card tbl-wrap">
          <div className="card-h"><h2>Theo nhóm vật liệu</h2></div>
          <table><thead><tr><th>Nhóm</th><th className="num">Phiếu YC</th><th className="num">Mẫu</th><th className="num">Chỉ tiêu</th><th className="num">Phiếu KQ</th></tr></thead>
            <tbody>{r.byGroup.map((g) => <tr key={g.no}><td className="wrap sm">{g.no}. {g.name}</td><td className="num">{g.requests}</td><td className="num">{g.samples}</td><td className="num">{g.tests}</td><td className="num">{g.reports}</td></tr>)}
              {r.byGroup.length === 0 && <tr><td colSpan={5} className="muted">Chưa có số liệu trong kỳ.</td></tr>}</tbody></table>
        </section>
        <section className="card tbl-wrap">
          <div className="card-h"><h2>Danh mục năng lực đã công bố</h2><span className="r sm muted">{r.capability.length} chỉ tiêu</span></div>
          <table><thead><tr><th>Nhóm</th><th>Chỉ tiêu</th><th>Tiêu chuẩn</th></tr></thead>
            <tbody>{r.capability.slice(0, 40).map((c) => <tr key={c.code}><td className="sm">{c.group.no}</td><td className="wrap sm">{c.name}</td><td className="wrap sm muted">{c.standards}</td></tr>)}</tbody></table>
          {r.capability.length > 40 && <div className="card-b sm muted">… và {r.capability.length - 40} chỉ tiêu khác (xem đủ trong tệp Excel).</div>}
        </section>
      </div>
      <section className="card card-b sm muted" style={{ marginTop: 16 }}>
        Tệp Excel gồm: Tổng hợp · Theo nhóm vật liệu · Theo chỉ tiêu · Năng lực công bố · Nhân sự (chứng chỉ) · Thiết bị (hiệu chuẩn) · Thầu phụ · Sự không phù hợp.
        Kiểm tra lại số nhân sự/chứng chỉ và thiết bị trong Danh mục trước khi nộp.
      </section>
    </div>
  );
}

export default function Page(props: { searchParams: Promise<{ nam?: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
