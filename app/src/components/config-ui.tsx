import { LEVEL_LABEL, STATUS_LABEL, USAGE_LABEL, type Usage } from "@/lib/config-core";
import type { VerifyLevel } from "@/engine/types";

const STATUS_CLASS: Record<string, string> = { nhap: "", cho_duyet: "warn", phat_hanh: "ok", ngung: "", cho_hieu_luc: "info" };
export function StatusBadge({ status }: { status: string }) {
  return <span className={`badge ${STATUS_CLASS[status] ?? ""}`}>{STATUS_LABEL[status] ?? status}</span>;
}

const USAGE_CLASS: Record<Usage, string> = { chinh_thuc: "ok", co_dieu_kien: "warn", chay_thu: "bad" };
export function UsageBadge({ usage, blocking }: { usage: Usage; blocking?: string[] }) {
  return (
    <span className={`badge ${USAGE_CLASS[usage]}`} title={blocking?.length ? `Do mục: ${blocking.join(", ")}` : undefined}>
      {usage === "chinh_thuc" ? "✓ " : usage === "chay_thu" ? "⛔ " : "◐ "}{USAGE_LABEL[usage]}
    </span>
  );
}

const DOT: Record<VerifyLevel, string> = { g: "🟢", y: "🟡", r: "🔴", k: "⚫" };
const LEVEL_CLASS: Record<VerifyLevel, string> = { g: "ok", y: "warn", r: "bad", k: "info" };
export function LevelBadge({ level }: { level: string }) {
  const l = (["g", "y", "r", "k"].includes(level) ? level : "r") as VerifyLevel;
  return <span className={`badge ${LEVEL_CLASS[l]}`}><span aria-hidden>{DOT[l]}</span> {LEVEL_LABEL[l]}</span>;
}
