import { redirect } from "next/navigation";

/** Trang "Hôm nay" cũ đã chuyển sang "Việc của tôi" (Tài liệu 09 mục 11.1, 15) – giữ đường dẫn cũ để không gãy liên kết */
export default async function Page({ searchParams }: { searchParams: Promise<{ ai?: string }> }) {
  const { ai } = await searchParams;
  redirect(ai === "tat_ca" ? "/viec?ai=phong" : "/viec");
}
