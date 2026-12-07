"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BarChart3, Boxes, ClipboardList, Gift, Inbox, LayoutDashboard, MoreHorizontal, Package, Printer, Settings, Star, Store, Tag, Users } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/hampers", label: "Hampers", icon: Gift },
  { href: "/admin/packing", label: "Packing & print", icon: Printer },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/coupons", label: "Coupons", icon: Tag },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

const BOTTOM = ["/admin", "/admin/orders", "/admin/inventory", "/admin/packing"];

const isActive = (pathname: string, l: (typeof ADMIN_LINKS)[number]) => (l.exact ? pathname === l.href : pathname.startsWith(l.href));

export function AdminSidebar({ badges }: { badges: Record<string, number> }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="flex flex-col gap-0.5">
      {ADMIN_LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={isActive(pathname, l) ? "page" : undefined}
          className={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm text-inverse/75 transition hover:bg-white/10 hover:text-white", isActive(pathname, l) && "bg-primary-press text-white")}
        >
          <l.icon className="size-4" aria-hidden />
          <span className="flex-1">{l.label}</span>
          {badges[l.href] ? <span className="caption rounded-full bg-primary-subdued px-1.5 text-primary-deep">{badges[l.href]}</span> : null}
        </Link>
      ))}
      <Link href="/" className="mt-4 flex items-center gap-3 rounded-md px-3 py-2 text-sm text-inverse/75 hover:bg-white/10 hover:text-white">
        <Store className="size-4" aria-hidden /> View store
      </Link>
    </nav>
  );
}

export function AdminBottomNav({ badges }: { badges: Record<string, number> }) {
  const pathname = usePathname();
  const [more, setMore] = useState(false);
  return (
    <>
      <nav aria-label="Admin quick" className="no-print fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        {ADMIN_LINKS.filter((l) => BOTTOM.includes(l.href)).map((l) => (
          <Link key={l.href} href={l.href} className={cn("relative flex flex-col items-center gap-0.5 py-2 text-[11px]", isActive(pathname, l) ? "text-action" : "text-muted-ink")}>
            <l.icon className="size-5" aria-hidden />
            {l.label.split(" ")[0]}
            {badges[l.href] ? <span className="absolute top-1 right-[calc(50%-18px)] rounded-full bg-action px-1 text-[10px] text-white">{badges[l.href]}</span> : null}
          </Link>
        ))}
        <button type="button" onClick={() => setMore(true)} className="flex flex-col items-center gap-0.5 py-2 text-[11px] text-muted-ink">
          <MoreHorizontal className="size-5" aria-hidden /> More
        </button>
      </nav>
      <Sheet open={more} onOpenChange={setMore}>
        <SheetContent side="bottom" className="rounded-t-xl bg-white">
          <SheetHeader>
            <SheetTitle className="heading-md">Admin menu</SheetTitle>
          </SheetHeader>
          <div className="grid grid-cols-3 gap-2 px-4 pb-6">
            {ADMIN_LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setMore(false)} className={cn("flex flex-col items-center gap-1 rounded-2xl p-3 text-center text-xs ring-1 ring-border", isActive(pathname, l) && "bg-canvas-soft text-action ring-action")}>
                <l.icon className="size-5" aria-hidden /> {l.label}
              </Link>
            ))}
            <Link href="/" className="flex flex-col items-center gap-1 rounded-2xl p-3 text-xs ring-1 ring-border">
              <Store className="size-5" aria-hidden /> View store
            </Link>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
