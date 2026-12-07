"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { OtpLogin } from "@/components/auth/otp-login";

export function LoginClient() {
  const router = useRouter();
  const sp = useSearchParams();
  const raw = sp.get("next") ?? "";
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : null;
  return (
    <OtpLogin
      onSuccess={(user) => {
        router.replace(next ?? (user.role === "ADMIN" ? "/admin" : "/account"));
        router.refresh();
      }}
    />
  );
}
