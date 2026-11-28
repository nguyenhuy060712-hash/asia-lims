import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { assignment, sample } from "@/db/schema";
import { requireAnyPermission } from "@/lib/dal";
import { todayVN } from "@/lib/catalog-core";
import { usersWithPermission } from "@/lib/admin-core";
import { BOARD_COLS, boardTests, loadBoard, type ColKey } from "@/lib/board-core";
import { PageLoading } from "@/components/page-loading";
import { StepTabs } from "@/components/step-tabs";
import { Crumb } from "@/components/catalog-ui";
import { Drawer, PauseForm } from "@/components/workbench-ui";
import { pauseAction } from "../ket-qua/workflow-actions";
import { Board } from "./board";

export const metadata: Metadata = { title: "Bảng công việc" };
type SP = { cua?: string; pt?: string; q?: string; gap?: string; tre?: string; vang?: string; gom?: string; them?: string; mo?: string; viec?: string };
const KEEP = ["cua", "pt", "q", "gap", "tre", "vang", "gom", "them"] as const;

/** M6 – Bảng công việc theo việc (Tài liệu 09 mục 11.6): kéo thả = bước tiếp theo; chọn nhiều; lọc; 50 thẻ mỗi cột */
async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requireAnyPermission(["thu_nghiem.nhap", "thu_nghiem.phan_cong", "ket_qua.soat_xet", "ket_qua.duyet", "tiep_nhan.tao"]);
  const sp = await searchParams;
  const today = todayVN();
  const more = BOARD_COLS.some((c) => c.key === sp.them) ? (sp.them as ColKey) : null;
  const [board, tests, staff] = await Promise.all([
    loadBoard(db, u, today, { mine: sp.cua === "1", test: sp.pt || undefined, q: sp.q, urgent: sp.gap === "1", soon: sp.tre === "1", absent: sp.vang === "1" }, { more }),
    boardTests(db),
    usersWithPermission(db, "thu_nghiem.nhap"),
  ]);
  const cur: Record<string, string> = {};
  for (const k of KEEP) if (sp[k]) cur[k] = sp[k]!;
  const href = (o: Record<string, string | null>) => {
    const p = new URLSearchParams(cur);
    for (const [k, v] of Object.entries(o)) { if (v) p.set(k, v); else p.delete(k); }
    const s = p.toString();
    return `/bang-cong-viec${s ? `?${s}` : ""}`;
  };
  const back = href({});
  const moreHref = Object.fromEntries(BOARD_COLS.map((c) => [c.key, href({ them: c.key })]));
  const toggle = (k: keyof SP, label: string) => <Link href={href({ [k]: sp[k] === "1" ? null : "1" })} className={`btn sm${sp[k] === "1" ? " pri" : ""}`} aria-pressed={sp[k] === "1"} scroll={false}>{label}</Link>;
  const pauseIds = sp.mo === "tam-dung" ? (sp.viec ?? "").split(",").filter(Boolean).slice(0, 300) : [];
  const pauseRows = pauseIds.length ? await db.select({ id: assignment.id, code: sample.code }).from(assignment).innerJoin(sample, eq(sample.id, assignment.sampleId)).where(inArray(assignment.id, pauseIds)) : [];
  const total = board.cols.reduce((t, c) => t + c.total, 0);

  return (
    <div className="page" style={{ maxWidth: "none" }}>
      <Crumb items={[["Thử nghiệm"], ["Bảng công việc"]]} />
      <div className="phead">
        <div className="t"><h1>Bảng công việc · {total} việc</h1><p>Mỗi thẻ là một việc (chỉ tiêu của một mẫu). Kéo thẻ sang cột kế tiếp để làm bước đó; bàn phím: Space nhấc thẻ, ←/→ chọn cột, Enter thả. Phát hành xong thì việc rời bảng.</p></div>
      </div>
      <StepTabs step="thu" current="/bang-cong-viec" access={u.access} />
      <div className="acts" style={{ flexWrap: "wrap", marginBottom: 10, alignItems: "center" }}>
        {toggle("cua", "Của tôi")}
        {toggle("gap", "⚡ Gấp")}
        {toggle("tre", "Sắp trễ")}
        {toggle("vang", `Người được giao vắng${board.absentCount ? "" : " (không ai)"}`)}
        <Link href={href({ gom: sp.gom === "phieu" ? null : "phieu" })} className={`btn sm${sp.gom === "phieu" ? " pri" : ""}`} aria-pressed={sp.gom === "phieu"} scroll={false}>Gom theo phiếu</Link>
        <form action="/bang-cong-viec" className="acts" style={{ marginLeft: "auto", alignItems: "center" }}>
          {Object.entries(cur).filter(([k]) => k !== "pt" && k !== "q" && k !== "them").map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
          <select name="pt" className="inp" aria-label="Phép thử" defaultValue={sp.pt ?? ""} style={{ height: 34, width: 200 }}><option value="">Mọi phép thử</option>{tests.map((t) => <option key={t.key} value={t.key}>{t.name}</option>)}</select>
          <input name="q" className="inp" aria-label="Khách, số phiếu, mã mẫu" placeholder="Khách, số phiếu, mã mẫu" defaultValue={sp.q ?? ""} style={{ height: 34, width: 200 }} />
          <button className="btn sm">Lọc</button>
          {Object.keys(cur).length > 0 && <Link href="/bang-cong-viec" className="btn ghost sm">Bỏ lọc</Link>}
        </form>
      </div>
      <Board cols={board.cols} me={u.id} perms={[...u.access.permissions]} staff={staff} back={back} group={sp.gom === "phieu"} moreHref={moreHref} />
      {pauseRows.length > 0 && (
        <Drawer closeHref={back} title={`Tạm dừng ${pauseRows.length} việc`} sub={[...new Set(pauseRows.map((r) => r.code))].join(", ")}>
          <PauseForm action={pauseAction} hidden={{ assignmentId: pauseRows.map((r) => r.id) }} staff={staff} me={u.id} />
        </Drawer>
      )}
    </div>
  );
}

export default function Page(props: { searchParams: Promise<SP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
