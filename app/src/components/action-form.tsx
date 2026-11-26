"use client";

import { useActionState, useEffect, useRef } from "react";

export type ActionResult = { ok?: string; error?: string } | null;

/**
 * Biểu mẫu gọi Server Action: tự hiển thị thông báo thành công / lỗi, khóa nút khi đang gửi.
 * Nút gửi đặt trong children với type="submit".
 */
export function ActionForm({
  action,
  children,
  className = "form",
  resetOnOk = false,
}: {
  action: (prev: ActionResult, fd: FormData) => Promise<ActionResult>;
  children: React.ReactNode;
  className?: string;
  resetOnOk?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (resetOnOk && state?.ok) ref.current?.reset();
  }, [state, resetOnOk]);
  return (
    <form ref={ref} action={formAction} className={className} aria-busy={pending}>
      <fieldset disabled={pending} style={{ border: 0, padding: 0, margin: 0, display: "contents" }}>
        {children}
      </fieldset>
      {state?.error && <p className="err" role="alert">{state.error}</p>}
      {state?.ok && <p className="okmsg" role="status">{state.ok}</p>}
    </form>
  );
}
