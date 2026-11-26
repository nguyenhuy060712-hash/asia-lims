"use client";

export function PrintButton({ label = "🖨 In" }: { label?: string }) {
  return <button type="button" className="btn pri" onClick={() => window.print()}>{label}</button>;
}
