import { Suspense } from "react";
import { fmtDate } from "@/lib/catalog-core";
import type { Metadata } from "next";
import Link from "next/link";
import { asc, desc } from "drizzle-orm";
import { db } from "@/db/client";
import { configVersion, verificationItem } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { KIND_LABEL, activateDueConfigs, usageOf, type ConfigKind, type ConfigRow } from "@/lib/config-core";
import type { FormSpec, RequirementSet } from "@/engine/types";
import { PageLoading } from "@/components/page-loading";
import { Crumb, Empty } from "@/components/catalog-ui";
import { StatusBadge, UsageBadge } from "@/components/config-ui";

export const metadata: Metadata = { title: "Cấu hình kỹ thuật" };

async function Content() {
  await requirePermission("cau_hinh.xem");
  await activateDueConfigs(db);
  const rows = await db.select().from(configVersion).orderBy(asc(configVersion.code), desc(configVersion.version));
  const register = await db.select().from(verificationItem);
  // Mỗi mã: bản đang dùng + bản nháp/chờ duyệt (nếu có)
  const byCode = new Map<string, ConfigRow[]>();
  for (const r of rows) byCode.set(`${r.kind}|${r.code}`, [...(byCode.get(`${r.kind}|${r.code}`) ?? []), r]);
  const items = [...byCode.values()].map((vs) => ({
    live: vs.find((v) => v.status === "phat_hanh") ?? null,
    pending: vs.find((v) => v.status === "nhap" || v.status === "cho_duyet" || v.status === "cho_hieu_luc") ?? null,
    latest: vs[0],
    count: vs.length,
  }));
  const waiting = rows.filter((r) => r.status === "cho_duyet").length;
  const red = register.filter((r) => r.level === "r").length;
  const upcoming = rows.filter((r) => r.status === "cho_hieu_luc").sort((a, b) => (a.effectiveFrom ?? "").localeCompare(b.effectiveFrom ?? ""));
  const kinds: ConfigKind[] = ["bieu_mau", "muc_yeu_cau", "bang_tra", "so_mau"];

  return (
    <div className="page">
      <Crumb items={[["Cấu hình kỹ thuật"]]} />
      <div className="phead">
        <div className="t"><h1>Cấu hình kỹ thuật</h1><p>Công thức tính, mức yêu cầu, bảng tra – có phiên bản, phải chạy đúng ca kiểm tra và được duyệt mới dùng.</p></div>
        <div className="acts"><Link href="/cau-hinh/xac-minh" className="btn">Sổ xác minh căn cứ</Link></div>
      </div>
      <div className="grid g-4" style={{ marginBottom: 16 }}>
        <div className="card kpi"><div className="l">Cấu hình</div><div className="v">{items.length}</div></div>
        <div className="card kpi"><div className="l">Đang dùng</div><div className="v">{items.filter((i) => i.live).length}</div></div>
        <div className="card kpi"><div className="l">Chờ duyệt</div><div className="v" style={waiting ? { color: "var(--warn)" } : undefined}>{waiting}</div></div>
        <div className="card kpi"><div className="l">Căn cứ chưa xác minh 🔴</div><div className="v" style={red ? { color: "var(--bad)" } : undefined}>{red}</div></div>
      </div>
      {upcoming.length > 0 && (
        <div className="banner info" style={{ marginBottom: 16 }}><b>Sắp có hiệu lực</b><span>{upcoming.map((r) => `${r.code} phiên bản ${r.version} – từ ${fmtDate(r.effectiveFrom)}`).join(" · ")}. Đến ngày đó tự chuyển sang đang dùng; mẫu nhận trước vẫn theo bản cũ.</span></div>
      )}
      {kinds.map((k) => {
        const list = items.filter((i) => i.latest.kind === k);
        return (
          <section key={k} className="card tbl-wrap" style={{ marginBottom: 16 }}>
            <div className="card-h"><h2>{KIND_LABEL[k]}</h2><span className="r sm muted">{list.length} mục</span></div>
            {list.length === 0 ? <Empty>Chưa có.</Empty> : (
              <table>
                <thead><tr><th>Mã</th><th>Tên</th><th>{k === "bieu_mau" ? "Tiêu chuẩn · chỉ tiêu" : k === "bang_tra" ? "Tra theo" : "Căn cứ"}</th><th>Đang dùng</th><th>Bản đang soạn</th><th>Mức dùng</th></tr></thead>
                <tbody>
                  {list.map(({ live, pending, latest }) => {
                    const show = live ?? latest;
                    const c = show.content as FormSpec & RequirementSet;
                    const u = usageOf(c.verification ?? [], register);
                    return (
                      <tr key={latest.id}>
                        <td className="mono sm"><Link href={`/cau-hinh/${show.id}`}>{latest.code}</Link></td>
                        <td className="wrap"><Link href={`/cau-hinh/${show.id}`}>{latest.name}</Link></td>
                        <td className="wrap sm">{k === "bieu_mau" ? <>{c.standard}{c.parameterCodes?.length ? <> · <span className="mono">{c.parameterCodes.join(", ")}</span></> : <span className="badge warn" style={{ marginLeft: 6 }}>chưa có trong bảng giá</span>}</> : k === "bang_tra" ? (show.content as { xLabel?: string }).xLabel : k === "so_mau" ? (show.content as { standard?: string }).standard : c.document}</td>
                        <td>{live ? <span className="badge ok">Phiên bản {live.version}</span> : <span className="badge">Chưa có</span>}</td>
                        <td>{pending ? <Link href={`/cau-hinh/${pending.id}`} style={{ fontWeight: 400 }}><StatusBadge status={pending.status} /> <span className="sm">phiên bản {pending.version}</span></Link> : <span className="muted">—</span>}</td>
                        <td>{live ? <UsageBadge usage={u.usage} blocking={u.blocking} /> : <span className="badge bad">⛔ Chưa duyệt</span>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>
        );
      })}
      <p className="sm muted">Biểu mẫu tính (công thức) do người phát triển soạn trong thư mục <span className="mono">cau-hinh/</span> và nạp vào thành bản nháp; mức yêu cầu và bảng tra sửa trực tiếp tại đây. Mọi thay đổi đều phải qua ca kiểm tra và Giám đốc duyệt.</p>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
