"use client";
/**
 * Phần chạy trên trình duyệt của Kiểm và duyệt (M7, M8, M14): ô tick tự kiểm + đồng hồ chờ tối thiểu, tự tải lại tiến độ tạo PDF chạy nền.
 * Máy chủ vẫn kiểm lại mọi điều kiện (assertSelfCheck) – ở đây chỉ để báo sớm, rõ ràng.
 */
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/** Ô tick bắt buộc + đồng hồ chờ: chưa tick đủ → nút bị chặn, ghi rõ ô nào; còn thời gian chờ → "Còn N phút – làm việc khác" */
export function SelfCheckGate({ ticks, readyAt, submitLabel }: { ticks: Record<string, string>; readyAt: string | null; submitLabel: string }) {
  const [on, setOn] = useState<string[]>([]);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 15_000); return () => clearInterval(t); }, []);
  const left = readyAt ? new Date(readyAt).getTime() - now : 0;
  const missing = Object.entries(ticks).filter(([k]) => !on.includes(k)).map(([, v]) => v);
  const blocked = missing.length > 0 || left > 0;
  return (
    <div style={{ display: "grid", gap: 6 }}>
      {Object.entries(ticks).map(([k, v]) => (
        <label key={k} className="check"><input type="checkbox" name={`tick_${k}`} checked={on.includes(k)} onChange={() => setOn((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]))} /> {v}</label>
      ))}
      {left > 0 && <div className="banner info" role="status"><span>⏳ Còn {Math.ceil(left / 60_000)} phút mới được tự kiểm (tránh “nhập xong bấm luôn”) – làm việc khác, trang này tự mở khóa nút khi đủ giờ.</span></div>}
      {left <= 0 && readyAt && <span className="hint">✓ Đã đủ thời gian chờ tối thiểu.</span>}
      {missing.length > 0 && <span className="hint" aria-live="polite">Chưa tick: {missing.join(" · ")}</span>}
      <div className="acts"><button type="submit" className="btn pri" data-primary disabled={blocked} aria-disabled={blocked}>{submitLabel}</button></div>
    </div>
  );
}

/** Đang tạo PDF chạy nền: tự tải lại mỗi 3 giây cho đến khi xong (S20) */
export function ProgressRefresher({ running }: { running: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => router.refresh(), 3000);
    return () => clearInterval(t);
  }, [running, router]);
  return null;
}

/** Lý do phát hành từng phần: chọn sẵn + ghi thêm (M8) */
export function PartialReason({ reasons }: { reasons: Record<string, string> }) {
  const [code, setCode] = useState(Object.keys(reasons)[0]);
  return (
    <div className="grid g-2" style={{ gap: 8 }}>
      <div className="field"><label htmlFor="pr-code">Lý do phát hành từng phần</label>
        <select id="pr-code" name="reasonCode" className="inp" value={code} onChange={(e) => setCode(e.target.value)}>{Object.entries(reasons).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
      <div className="field"><label htmlFor="pr-note">Ghi thêm{code === "khac" ? " (bắt buộc)" : ""}</label><input id="pr-note" name="reasonNote" className="inp" required={code === "khac"} placeholder={code === "khac" ? "Ghi rõ lý do" : "Không bắt buộc"} /></div>
    </div>
  );
}
