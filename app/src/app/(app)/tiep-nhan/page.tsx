import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/db/client";
import { materialGroup } from "@/db/schema";
import { REQUEST_FILTERS, listRequests } from "@/lib/request-list";
import { LAB_VIEW, requireAnyPermission } from "@/lib/dal";
import { cleanQuery, listSaved } from "@/lib/list-core";
import { SegBar } from "@/components/workbench-ui";
import { REQUEST_STEPS } from "@/lib/workbench-core";
import { fmtDate, todayVN } from "@/lib/catalog-core";
import { ObjIcon } from "@/components/icons";
import { PageLoading } from "@/components/page-loading";
import { Crumb, Empty, SearchBar } from "@/components/catalog-ui";
import { ListFilters, Pager, ViewToggle } from "@/components/data-list";
import { DueTag } from "@/components/record";
import { Bulk } from "@/components/bulk";
import { normalManyAction, urgentManyAction } from "../ket-qua/workflow-actions";

export const metadata: Metadata = { title: "Phiếu yêu cầu" };
type SP = { q?: string; loc?: string; trang?: string; xem?: string };
/** Trạng thái phiếu theo 5 bước (Tài liệu 12 mục 2.3) – nhãn lấy từ REQUEST_STEPS */
const STEP_BADGE = ["", "info", "warn", "ok", "ok"];
const stepBadge = (step: number) => step < 0 ? <span className="badge bad">Đã hủy</span> : <span className={`badge ${STEP_BADGE[step] ?? ""}`}>{REQUEST_STEPS[step]}</span>;
const BASE = "/tiep-nhan";

/** M2 – Danh sách phiếu yêu cầu theo khung danh sách chung: bộ lọc sẵn + bộ lọc đã lưu, Bảng/Thẻ, tick nhiều, phân trang ở máy chủ */
async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requireAnyPermission(LAB_VIEW);
  const sp = await searchParams;
  const { q, loc } = sp;
  const view = sp.xem === "the" ? "the" : "bang";
  const { rows, asg, steps, total, page, pages } = await listRequests(db, { q, loc, page: Number(sp.trang) || 1 });
  const groups = new Map((await db.select().from(materialGroup)).map((g) => [g.no, g.name]));
  const saved = await listSaved(db, u.id, "phieu");
  const today = todayVN();
  const canRecv = u.access.permissions.has("tiep_nhan.tao");
  const query = cleanQuery({ q, loc }, ["q", "loc"]);
  const cur = { q, loc, xem: sp.xem };
  const open = (r: (typeof rows)[number]) => r.status !== "huy" && r.samples.some((s) => !["da_phat_hanh", "da_tra", "huy"].includes(s.status));
  const pick = (r: (typeof rows)[number]) => canRecv && <input type="checkbox" name="pick" value={r.id} aria-label={`Chọn phiếu ${r.no ?? "nháp"}`} />;

  return (
    <div className="page">
      <Crumb items={[["1 · Nhận mẫu"], ["Phiếu yêu cầu"]]} />
      <div className="phead">
        <ObjIcon kind="phieu" />
        <div className="t"><h1>Phiếu yêu cầu · {total.toLocaleString("vi-VN")}</h1><p>Chọn bộ lọc sẵn hoặc gõ tìm; lưu bộ lọc hay dùng bằng ☆. Tick nhiều phiếu để làm một lần.</p></div>
        {canRecv && <div className="acts"><Link href="/tiep-nhan/moi" className="btn pri">+ Nhận mẫu mới</Link></div>}
      </div>
      <ListFilters base={BASE} list="phieu" presets={Object.entries(REQUEST_FILTERS).map(([key, label]) => ({ key, label }))} current={loc} query={query} saved={saved} keep={{ xem: sp.xem }} />
      <SearchBar q={q} placeholder="Số phiếu, khách hàng, mã mẫu, tên mẫu, số tem, mã lần nhận, biên bản giao mẫu" extra={<>{loc && <input type="hidden" name="loc" value={loc} />}{sp.xem && <input type="hidden" name="xem" value={sp.xem} />}<ViewToggle base={BASE} cur={cur} view={view} /></>} />
      <Bulk unit="phiếu" actions={canRecv ? [{ label: "Gắn Gấp", action: urgentManyAction }, { label: "Bỏ Gấp", action: normalManyAction }] : []}>
        <section className="card tbl-wrap">
          {rows.length === 0 ? <Empty>{q || loc ? "Không có phiếu nào khớp bộ lọc." : "Chưa có phiếu nào – bấm “+ Nhận mẫu mới”."}</Empty> : view === "the" ? (
            <div className="lcards">
              {rows.map((r) => (
                <article key={r.id} className="lcard">
                  <span className="pick">{pick(r)}</span>
                  <Link href={`/tiep-nhan/${r.id}`} className="mono"><b>{r.no ?? "(nháp)"}</b></Link>
                  <div className="sm"><b className="fw-5">{r.customer.name}</b></div>
                  <div className="sm muted">{groups.get(r.groupNo)} · {r.samples.length} mẫu · nhận {fmtDate(r.receivedOn)}</div>
                  {r.status === "da_tiep_nhan" && <SegBar tasks={asg.filter((a) => r.samples.some((s) => s.id === a.sampleId))} legend={false} />}
                  <div className="acts" style={{ gap: 8 }}>
                    {r.dueOn && <DueTag date={r.dueOn} today={today} open={open(r)} prefix="Hạn " />}
                    {r.priority === "gap" && <span className="st t-red"><b aria-hidden="true">!</b>Gấp</span>}
                    {stepBadge(steps.get(r.id) ?? -1)}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <table>
              <thead><tr>{canRecv && <th style={{ width: 32 }}><input type="checkbox" data-pick-all aria-label="Chọn tất cả phiếu trên trang" /></th>}<th>Số phiếu</th><th>Khách hàng</th><th>Nhóm vật liệu</th><th className="num">Mẫu</th><th>Ngày nhận</th><th>Tiến độ</th><th>Hạn trả</th><th>Trạng thái</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    {canRecv && <td>{pick(r)}</td>}
                    <td className="mono sm"><Link href={`/tiep-nhan/${r.id}`}>{r.no ?? "(nháp)"}</Link>{r.customerRef && <div className="muted">KH: {r.customerRef}</div>}{r.batch && <div><Link href={`/tiep-nhan/dot/${r.batch.id}`} className="muted">Lần nhận {r.batch.code}</Link></div>}</td>
                    <td className="wrap n">{r.customer.name}</td>
                    <td className="wrap n">{groups.get(r.groupNo)}</td>
                    <td className="num">{r.samples.length}</td>
                    <td className="sm">{fmtDate(r.receivedOn)}</td>
                    <td style={{ minWidth: 100 }}>{r.status === "da_tiep_nhan" ? <SegBar tasks={asg.filter((a) => r.samples.some((s) => s.id === a.sampleId))} legend={false} /> : null}{r.priority === "gap" && <span className="st t-red" style={{ marginTop: 4 }}><b aria-hidden="true">!</b>Gấp</span>}</td>
                    <td className="sm">{r.dueOn ? <DueTag date={r.dueOn} today={today} open={open(r)} /> : "—"}</td>
                    <td>{stepBadge(steps.get(r.id) ?? -1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </Bulk>
      <Pager base={BASE} cur={cur} page={page} pages={pages} total={total} unit="phiếu" />
    </div>
  );
}

export default function Page(props: { searchParams: Promise<SP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
