/**
 * KHỐI NHẬT KÝ bên phải bàn làm việc (Tài liệu 09 mục 11.3): mọi thay đổi do phần mềm ghi + Ghi chú nội bộ
 * + Nhắn (nhắc tên – người được nhắc nhận trong chuông) + đính tệp. Dùng cho phiếu yêu cầu và mẫu.
 */
import { actionLabel } from "@/lib/audit-labels";
import type { NoteEntity, TimelineItem } from "@/lib/activity-core";
import { noteAction } from "@/app/(app)/ket-qua/activity-actions";
import { ActionForm } from "./action-form";

const dt = (d: Date) => d.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });
const kb = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1).replace(".", ",")} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export function ActivityPanel({ entity, entityId, items, staff, me, labelOf }: {
  entity: NoteEntity; entityId: string; items: TimelineItem[]; staff: { id: string; name: string }[]; me: string;
  /** Tên ngắn của hồ sơ con trong nhật ký (mã mẫu, "M26-0012 · Nén") */
  labelOf?: (entity: string, id: string | null) => string | null;
}) {
  return (
    <section className="card" id="nhat-ky" aria-label="Nhật ký và trao đổi">
      <div className="card-h"><h2>Nhật ký</h2><span className="r sm muted">{items.length} mục</span></div>
      <div className="card-b" style={{ display: "grid", gap: 12 }}>
        <ActionForm action={noteAction} resetOnOk>
          <input type="hidden" name="entity" value={entity} />
          <input type="hidden" name="entityId" value={entityId} />
          <label htmlFor={`nb-${entityId}`} className="sr-only">Ghi chú hoặc tin nhắn</label>
          <textarea id={`nb-${entityId}`} name="body" className="inp" style={{ minHeight: 64 }} maxLength={2000} placeholder="Ghi chú nội bộ… (khách gọi, hẹn gửi mẫu, lưu ý khi thử)" />
          <details>
            <summary className="sm" style={{ cursor: "pointer" }}>@ Nhắc tên người cần biết (họ nhận trong chuông)</summary>
            <div className="perm-grid" style={{ gap: 4, marginTop: 6, gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))" }}>
              {staff.filter((x) => x.id !== me).map((x) => <label key={x.id} className="check sm"><input type="checkbox" name="mention" value={x.id} /> {x.name}</label>)}
            </div>
          </details>
          <div className="acts">
            <label className="btn sm" style={{ cursor: "pointer" }}>📎 Đính tệp<input type="file" name="file" className="sr-only" accept="image/*,application/pdf,.eml,.msg,.txt,.doc,.docx,.xls,.xlsx" /></label>
            <button type="submit" className="btn sm" style={{ marginLeft: "auto" }}>Ghi</button>
          </div>
        </ActionForm>
        <div className="log-list">
          {items.length === 0 && <span className="sm muted">Chưa có mục nào.</span>}
          {items.map((it, i) => {
            if (it.kind === "note") return (
              <div key={i} className={`log-item ${it.noteKind === "nhan" ? "msg" : "note"}`}>
                <div><span className="who">{it.who}</span> <span className="muted sm">{it.noteKind === "nhan" ? `nhắn ${it.mentions.map((m) => "@" + m).join(", ")}` : "ghi chú"}</span> · <time>{dt(it.at)}</time></div>
                <div style={{ whiteSpace: "pre-wrap" }}>{it.body}</div>
                {it.attachment && <a href={`/api/tep/${it.attachment.id}`} target="_blank" rel="noopener" className="sm">📎 {it.attachment.name}</a>}
              </div>
            );
            if (it.kind === "file") return (
              <div key={i} className="log-item"><span className="who">{it.who ?? "—"}</span> <span className="muted sm">đính tệp</span> · <time>{dt(it.at)}</time><div><a href={`/api/tep/${it.id}`} target="_blank" rel="noopener">📎 {it.name}</a> <span className="muted sm">({kb(it.size)})</span></div></div>
            );
            const sub = labelOf?.(it.entity, it.entityId);
            return (
              <div key={i} className="log-item"><span className="who">{it.who ?? "Hệ thống"}</span> · <time>{dt(it.at)}</time><div>{actionLabel(it.action)}{sub ? <span className="muted"> · {sub}</span> : null}</div>{it.reason && <div className="sm muted">Lý do: {it.reason}</div>}</div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
