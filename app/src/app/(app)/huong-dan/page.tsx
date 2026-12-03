import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/dal";
import { HELP, HELP_FLOW, HELP_QUICK, HELP_TIPS } from "@/lib/help";
import { PageLoading } from "@/components/page-loading";
import { Crumb } from "@/components/catalog-ui";
import { ScrollToHash } from "@/components/scroll-to-hash";

export const metadata: Metadata = { title: "Hướng dẫn" };

/**
 * Trang Hướng dẫn (Tài liệu 12 – Đợt 4: luồng 3 tầng Phiếu · Mẫu · Chỉ tiêu, menu Việc của tôi · 1–5 · Tra cứu · Quản lý). Nội dung ở `lib/help.ts`; nút "?" trên thanh trên mở thẳng
 * phần của màn hình đang xem (`#id`). Phần dành cho vai trò của người xem xếp lên đầu.
 */
async function Content() {
  const u = await requireUser();
  const mine = (need: string[]) => need.length === 0 || need.some((p) => u.access.permissions.has(p as never));
  // Thứ tự: Bắt đầu, Việc của tôi → phần của vai trò mình → phần chung → phần của vai trò khác (mờ hơn)
  const head = ["bat-dau", "viec-cua-toi"];
  const first = HELP.filter((s) => head.includes(s.id));
  const forMe = HELP.filter((s) => !head.includes(s.id) && s.need.length > 0 && mine(s.need));
  const common = HELP.filter((s) => !head.includes(s.id) && s.need.length === 0);
  const others = HELP.filter((s) => s.need.length > 0 && !mine(s.need));
  const order = [...first, ...forMe, ...common, ...others];
  return (
    <div className="page" style={{ maxWidth: 960 }}>
      <ScrollToHash />
      <Crumb items={[["Hướng dẫn"]]} />
      <div className="phead">
        <div className="t">
          <h1>Hướng dẫn sử dụng</h1>
          <p>Phần dành cho vai trò của bạn ở trên, phần mờ hơn là của vai trò khác. Nút “?” trên mỗi trang mở thẳng phần của trang đó; chữ “Mở ›” mở thẳng màn hình.</p>
        </div>
        <div className="acts"><a href="/so-tay-asia-lims.pdf" target="_blank" rel="noopener" className="btn pri">Sổ tay có hình (PDF)</a><Link href="/tong-quan" className="btn">Tổng quan và tiến độ xây dựng phần mềm</Link></div>
      </div>
      <div className="grid g-2" style={{ marginBottom: 16, alignItems: "start" }}>
        {HELP_QUICK.filter((q) => u.access.permissions.has(q.need)).map((q) => (
          <section key={q.who} className="card">
            <div className="card-h"><h2>{q.who}</h2></div>
            <ol className="card-b stack-8" style={{ margin: 0, paddingLeft: 36 }}>{q.steps.map(([t, href], k) => <li key={k}>{t}{href && <> <Link href={href} className="sm">Mở ›</Link></>}</li>)}</ol>
          </section>
        ))}
      </div>
      <section className="card card-b" style={{ marginBottom: 16 }}>
        <div className="grid g-3" style={{ gap: 12 }}>{HELP_TIPS.map(([k, v]) => <div key={k}><b className="mono fw-6">{k}</b><div className="sm muted">{v}</div></div>)}</div>
      </section>
      <section className="card" style={{ marginBottom: 16 }}>
        <div className="card-h"><h2>Luồng công việc: Phiếu → Mẫu → Chỉ tiêu</h2><span className="r sm muted">mỗi bước là một mục menu</span></div>
        <div className="tbl-wrap"><table className="stack-sm">
          <thead><tr><th>Mục menu</th><th>Tầng</th><th>Ai làm</th><th>Việc chính</th></tr></thead>
          <tbody>{HELP_FLOW.map(([m, tier, who, what, href]) => <tr key={m}><td><Link href={href}><b className="fw-6">{m}</b></Link></td><td className="sm">{tier}</td><td className="sm">{who}</td><td className="sm wrap">{what}</td></tr>)}</tbody>
        </table></div>
      </section>
      <nav className="card card-b help-toc" aria-label="Mục lục hướng dẫn" style={{ marginBottom: 16, display: "flex", flexWrap: "wrap", gap: "6px 14px" }}>
        {order.map((s) => <a key={s.id} href={`#${s.id}`} className="sm">{s.title}</a>)}
      </nav>
      {order.map((s) => (
        <section key={s.id} id={s.id} className="card help-sec" style={{ marginBottom: 16, opacity: others.includes(s) ? 0.8 : 1, scrollMarginTop: 72 }}>
          <div className="card-h"><h2>{s.title}</h2><span className="r badge">{s.who}</span></div>
          <ol className="card-b stack-8" style={{ margin: 0, paddingLeft: 36 }}>
            {s.steps.map(([t, href], k) => <li key={k}>{t}{href && <> <Link href={href} className="sm">Mở ›</Link></>}</li>)}
          </ol>
        </section>
      ))}
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
