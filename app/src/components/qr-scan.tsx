"use client";
/**
 * Quét QR tem bằng camera máy tính bảng (Tài liệu 09 mục 10.2, D07): nút quét mã trên thanh trên.
 * Dùng BarcodeDetector có sẵn trong trình duyệt (Chrome/Edge Android, máy tính bảng) – không cần thư viện.
 * Trình duyệt không hỗ trợ → ô gõ/dán mã (máy quét cầm tay gõ như bàn phím) hoặc dùng app camera của máy (tem chứa đường dẫn).
 */
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";

type Detector = { detect: (src: HTMLVideoElement) => Promise<{ rawValue: string }[]> };
declare global { interface Window { BarcodeDetector?: new (o: { formats: string[] }) => Detector } }

/** Đổi nội dung QR thành trang cần mở: tem mẫu chứa đường dẫn /mau/<id>; còn lại coi là mã để tìm nhanh */
export function scanTarget(text: string) {
  const m = text.match(/\/mau\/([0-9a-f-]{36})/i);
  if (m) return `/mau/${m[1]}?quet=1`;
  const v = text.trim();
  return v ? `/tra-cuu?q=${encodeURIComponent(v)}&nhay=1` : null;
}

export function QrScan() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    let stream: MediaStream | null = null;
    let stop = false;
    const go = (t: string) => { const to = scanTarget(t); if (to) { setOpen(false); router.push(to); } };
    (async () => {
      if (!window.BarcodeDetector || !navigator.mediaDevices?.getUserMedia) { setMsg("Trình duyệt này chưa quét được trong trang – gõ/dán mã bên dưới, hoặc dùng app camera của máy để quét tem."); input.current?.focus(); return; }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (!video.current) return;
        video.current.srcObject = stream;
        await video.current.play();
        const det = new window.BarcodeDetector({ formats: ["qr_code"] });
        setMsg("Đưa tem vào khung hình…");
        while (!stop) {
          const codes = await det.detect(video.current).catch(() => []);
          if (codes[0]?.rawValue) { go(codes[0].rawValue); return; }
          await new Promise((r) => setTimeout(r, 250));
        }
      } catch { setMsg("Không mở được camera (chưa cho phép hoặc máy không có camera) – gõ/dán mã bên dưới."); input.current?.focus(); }
    })();
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", esc);
    return () => { stop = true; stream?.getTracks().forEach((t) => t.stop()); window.removeEventListener("keydown", esc); };
  }, [open, router]);

  return (
    <>
      <button type="button" className="icon-btn" aria-label="Quét QR tem mẫu" title="Quét QR tem mẫu" onClick={() => { setMsg(""); setOpen(true); }}><Icon name="quet" size={20} /></button>
      {open && (
        <>
          <div className="drawer-bg" onClick={() => setOpen(false)} />
          <div className="drawer qr-dlg" role="dialog" aria-modal="true" aria-label="Quét QR tem mẫu">
            <div className="drawer-h"><div className="t"><h2>Quét QR tem mẫu</h2><div className="sm muted">Mở thẳng mẫu và các việc tới hạn của mẫu.</div></div><button type="button" className="icon-btn" aria-label="Đóng (Esc)" onClick={() => setOpen(false)}><Icon name="dong" /></button></div>
            <div className="drawer-b">
              <video ref={video} muted playsInline className="qr-video" />
              {msg && <p className="sm" role="status">{msg}</p>}
              <form onSubmit={(e) => { e.preventDefault(); const to = scanTarget(input.current?.value ?? ""); if (to) { setOpen(false); router.push(to); } }} className="acts">
                <input ref={input} className="inp" aria-label="Mã mẫu, số tem hoặc nội dung QR" placeholder="Mã mẫu, số tem, hoặc dán nội dung QR" style={{ flex: 1 }} />
                <button className="btn pri">Mở</button>
              </form>
            </div>
          </div>
        </>
      )}
    </>
  );
}
