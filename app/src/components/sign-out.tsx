"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Icon } from "./icons";

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      type="button" className="icon-btn" aria-label="Đăng xuất" title="Đăng xuất"
      onClick={async () => {
        await authClient.signOut();
        router.replace("/dang-nhap");
        router.refresh();
      }}
    >
      <Icon name="ra" size={20} />
    </button>
  );
}
