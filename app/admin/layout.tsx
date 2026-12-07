import type { Metadata } from "next";
import Link from "next/link";
import { AdminBottomNav, AdminSidebar } from "@/components/admin/admin-nav";
import { StoreToggle } from "@/components/admin/store-toggle";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/catalog";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin | Kesar & Co." }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const [settings, newOrders, pendingReviews, openEnquiries, toPack] = await Promise.all([
    getSettings(),
    db.order.count({ where: { status: { in: ["PLACED", "CONFIRMED"] } } }),
    db.review.count({ where: { isApproved: false } }),
    db.enquiry.count({ where: { handled: false } }),
    db.order.count({ where: { status: "CONFIRMED", OR: [{ paymentMethod: "COD" }, { paymentStatus: "PAID" }] } }),
  ]);
  const badges = { "/admin/orders": newOrders, "/admin/reviews": pendingReviews, "/admin/enquiries": openEnquiries, "/admin/packing": toPack };
  return (
    <div className="min-h-dvh bg-canvas lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="no-print sticky top-0 hidden h-dvh flex-col overflow-y-auto bg-brand-dark p-4 text-inverse lg:flex">
        <Link href="/admin" className="mb-6 flex items-center gap-2 px-2">
          <span className="flex size-9 items-center justify-center rounded-md bg-action text-lg text-inverse">K</span>
          <span>
            <span className="block text-lg leading-tight tracking-[-0.2px]">Kesar &amp; Co.</span>
            <span className="text-[11px] tracking-widest text-inverse/50 uppercase">Admin</span>
          </span>
        </Link>
        <AdminSidebar badges={badges} />
        <div className="mt-auto space-y-3 pt-6">
          <StoreToggle open={settings.storeOpen} dark />
          <p className="px-2 text-xs text-inverse/50">Signed in as {user.name}</p>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
          <Link href="/admin" className=" text-lg">
            Kesar &amp; Co. <span className="text-xs text-muted-ink">Admin</span>
          </Link>
          <StoreToggle open={settings.storeOpen} />
        </header>
        <main id="main" className="mx-auto max-w-7xl p-4 pb-24 sm:p-6 lg:p-8 lg:pb-8">
          {children}
        </main>
      </div>
      <AdminBottomNav badges={badges} />
    </div>
  );
}
