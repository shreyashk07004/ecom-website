import type { Metadata } from "next";
import { AccountNav } from "@/components/account/account-nav";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: { default: "My account", template: "%s | My account | Kesar & Co." }, robots: { index: false } };

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/account");
  return (
    <div className="container-page py-8">
      <p className="label-caps text-muted-ink">My account</p>
      <h1 className="mt-1 mb-6 display-lg">Namaste, {user.name.split(" ")[0]}</h1>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[220px_1fr]">
        <div className="min-w-0 lg:sticky lg:top-24">
          <AccountNav />
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
