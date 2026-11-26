"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      className="btn ghost sm"
      onClick={async () => {
        await authClient.signOut();
        router.replace("/dang-nhap");
        router.refresh();
      }}
    >
      Đăng xuất
    </button>
  );
}
