import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { GradientMesh } from "@/components/site/gradient-mesh";
import { getSessionUser } from "@/lib/auth";
import { LoginClient } from "./login-client";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await getSessionUser();
  const { next } = await searchParams;
  if (user) redirect(next?.startsWith("/") && !next.startsWith("//") ? next : "/account");
  return (
    <div className="container-page grid min-h-[70vh] items-center gap-10 py-10 lg:grid-cols-2">
      <div className="relative isolate hidden h-full min-h-[480px] flex-col justify-end overflow-hidden rounded-lg border border-line p-10 text-ink lg:flex">
        <GradientMesh className="-z-10" fade={false} />
        <Image src="/products/hamper-diwali-delight-box.jpg" alt="" width={360} height={360} className="animate-float mx-auto mb-auto aspect-square w-72 rounded-lg object-cover shadow-level-2 ring-4 ring-surface/70" />
        <p className="display-lg">Welcome back to the family kitchen.</p>
        <p className="body-lg mt-2 text-ink-secondary">Track orders, re-order favourites in one tap and save addresses for faster checkout.</p>
      </div>
      <div className="mx-auto w-full max-w-md">
        <h1 className="display-lg">Log in or sign up</h1>
        <p className="mt-1 mb-6 text-muted-ink">We&apos;ll send a one-time password to your mobile.</p>
        <div className="rounded-lg bg-white p-8 shadow-level-1 ring-1 ring-border">
          <Suspense>
            <LoginClient />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
