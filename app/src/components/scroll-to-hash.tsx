"use client";

import { useEffect } from "react";

/** Nội dung trang tải sau (Suspense) nên trình duyệt chưa kịp cuộn tới #phần – cuộn lại khi nội dung đã có */
export function ScrollToHash() {
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView({ block: "start" });
  }, []);
  return null;
}
