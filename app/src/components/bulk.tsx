"use client";
/**
 * TICK NHIỀU → THAO TÁC (Tài liệu 12 mục 3 ② ⑤, học Odoo): bọc quanh bảng/thẻ có ô `<input type="checkbox" name="pick" value=id>`
 * và (tùy chọn) ô chọn tất cả `data-pick-all`. Khi có dòng được tick, hiện thanh thao tác; mỗi thao tác là một Server Action
 * nhận danh sách id (tên trường `field`, mặc định "id"). Quyền vẫn kiểm ở máy chủ trong từng action.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { ActionForm, type ActionResult } from "./action-form";

export type BulkAction = { label: string; action: (p: ActionResult, fd: FormData) => Promise<ActionResult>; pri?: boolean; field?: string; extra?: React.ReactNode; hint?: string };

export function Bulk({ actions, unit = "dòng", children }: { actions: BulkAction[]; unit?: string; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [ids, setIds] = useState<string[]>([]);
  const read = useCallback(() => {
    const el = box.current;
    if (!el) return;
    const all = [...el.querySelectorAll<HTMLInputElement>('input[name="pick"]')];
    const next = all.filter((x) => x.checked).map((x) => x.value);
    setIds((prev) => (prev.length === next.length && prev.every((v, i) => v === next[i]) ? prev : next));
    const head = el.querySelector<HTMLInputElement>("input[data-pick-all]");
    if (head) { const n = all.filter((x) => x.checked).length; head.checked = n > 0 && n === all.length; head.indeterminate = n > 0 && n < all.length; }
  }, []);
  // Danh sách đổi (chuyển trang, làm mới sau thao tác) → đọc lại ô đã tick
  useEffect(() => { read(); });
  function onChange(e: React.ChangeEvent<HTMLDivElement>) {
    const t = e.target as unknown as HTMLInputElement;
    if (t.matches?.("input[data-pick-all]")) box.current?.querySelectorAll<HTMLInputElement>('input[name="pick"]').forEach((x) => { x.checked = t.checked; });
    read();
  }
  function clear() { box.current?.querySelectorAll<HTMLInputElement>('input[name="pick"], input[data-pick-all]').forEach((x) => { x.checked = false; }); read(); }
  return (
    <div ref={box} onChange={onChange}>
      {ids.length > 0 && actions.length > 0 && (
        <div className="bulkbar" role="region" aria-label="Thao tác với các dòng đã chọn">
          <b>Đã chọn {ids.length} {unit}</b>
          {actions.map((a) => (
            <ActionForm key={a.label} action={a.action} className="acts">
              {ids.map((id) => <input key={id} type="hidden" name={a.field ?? "id"} value={id} />)}
              {a.extra}
              <button type="submit" className={`btn sm${a.pri ? " pri" : ""}`}>{a.label}</button>
              {a.hint && <span className="hint">{a.hint}</span>}
            </ActionForm>
          ))}
          <button type="button" className="btn ghost sm" onClick={clear}>Bỏ chọn</button>
        </div>
      )}
      {children}
    </div>
  );
}
