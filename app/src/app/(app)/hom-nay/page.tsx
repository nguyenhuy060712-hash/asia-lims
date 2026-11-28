import { Suspense } from "react";
import { redirect } from "next/navigation";
import { PageLoading } from "@/components/page-loading";

/** Trang "Hôm nay" cũ đã chuyển sang "Việc của tôi" (Tài liệu 09 mục 11.1, 15) – giữ đường dẫn cũ để không gãy liên kết */
async function Go({ searchParams }: { searchParams: Promise<{ ai?: string }> }) {
  const { ai } = await searchParams;
  redirect(ai === "tat_ca" ? "/viec?ai=phong" : "/viec");
  return null;
}

export default function Page(props: { searchParams: Promise<{ ai?: string }> }) {
  return <Suspense fallback={<PageLoading />}><Go {...props} /></Suspense>;
}
