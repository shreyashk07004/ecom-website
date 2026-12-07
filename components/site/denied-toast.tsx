"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

/** Shows a toast when a non-admin is bounced from /admin (middleware adds ?denied=admin). */
export function DeniedToast() {
  const sp = useSearchParams();
  const router = useRouter();
  useEffect(() => {
    if (sp.get("denied") === "admin") {
      toast.error("That area is for store admins only.");
      router.replace("/", { scroll: false });
    }
  }, [sp, router]);
  return null;
}
