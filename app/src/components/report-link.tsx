import { getCurrentUser } from "@/lib/dal";
import { canOpenMinutes, canOpenReport } from "@/lib/permissions";

/** Số phiếu kết quả: có quyền mở PDF → liên kết; không có quyền → chỉ hiện số (cùng quy tắc với /api/phieu) */
export async function ReportLink({ id, children }: { id: string; children: React.ReactNode }) {
  const u = await getCurrentUser();
  if (!u || !canOpenReport(u.access.permissions)) return <span>{children}</span>;
  return <a href={`/api/phieu/${id}`} target="_blank" rel="noopener">{children}</a>;
}

/** Chỉ hiện nút biên bản thử nghiệm cho người mở được (cùng quy tắc với /api/bien-ban) */
export async function MinutesLink({ sampleId, className, children }: { sampleId: string; className?: string; children: React.ReactNode }) {
  const u = await getCurrentUser();
  if (!u || !canOpenMinutes(u.access.permissions)) return null;
  return <a className={className} href={`/api/bien-ban/${sampleId}`} target="_blank" rel="noopener">{children}</a>;
}
