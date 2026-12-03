"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";

export type ActionResult = { ok?: string; error?: string } | null;

/**
 * Biểu mẫu gọi Server Action: tự hiển thị thông báo thành công / lỗi, khóa nút khi đang gửi.
 * Nút gửi đặt trong children với type="submit".
 * Báo lỗi → GIỮ NGUYÊN các ô đã điền (React tự xóa biểu mẫu sau mỗi lần gửi qua `action`, nên gửi bằng onSubmit); thành công → làm mới biểu mẫu.
 */
export function ActionForm({
  action,
  children,
  className = "form",
}: {
  action: (prev: ActionResult, fd: FormData) => Promise<ActionResult>;
  children: React.ReactNode;
  className?: string;
  /** Không còn cần: thành công luôn làm mới biểu mẫu */
  resetOnOk?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state && !state.error) ref.current?.reset();
  }, [state]);
  const onSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    const by = e.nativeEvent.submitter;
    if (e.defaultPrevented || by?.hasAttribute("formaction")) return; // nút có hành động riêng: để React xử lý
    e.preventDefault();
    const fd = new FormData(e.currentTarget, by);
    startTransition(() => formAction(fd));
  };
  return (
    <form ref={ref} action={formAction} onSubmit={onSubmit} className={className} aria-busy={pending}>
      <fieldset className="plain" disabled={pending} style={{ display: "contents" }}>
        {children}
      </fieldset>
      {state?.error && <p className="err" role="alert">{state.error}</p>}
      {state?.ok && <p className="okmsg" role="status">{state.ok}</p>}
    </form>
  );
}
