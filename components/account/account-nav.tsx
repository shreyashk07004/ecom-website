"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, LogOut, MapPin, Package, Star, User } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/account", label: "Profile", icon: User, exact: true },
  { href: "/account/orders", label: "Orders", icon: Package },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account/reviews", label: "My reviews", icon: Star },
];

export function AccountNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { clear } = useCart();
  return (
    <nav aria-label="Account" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:rounded-lg lg:bg-white lg:p-3 lg:ring-1 lg:ring-border">
      {LINKS.map((l) => {
        const active = l.exact ? pathname === l.href : pathname.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={cn("flex shrink-0 items-center gap-2.5 rounded-full px-4 py-2 text-sm lg:rounded-xl", active ? "bg-ink text-white" : "bg-white ring-1 ring-border hover:bg-canvas lg:ring-0")}
          >
            <l.icon className="size-4" aria-hidden /> {l.label}
          </Link>
        );
      })}
      <button
        type="button"
        onClick={async () => {
          await fetch("/api/auth/logout", { method: "POST" });
          localStorage.removeItem("kc_wishlist_v1");
          clear();
          router.push("/");
          router.refresh();
        }}
        className="flex shrink-0 items-center gap-2.5 rounded-full bg-white px-4 py-2 text-sm text-destructive ring-1 ring-border hover:bg-canvas lg:rounded-xl lg:ring-0"
      >
        <LogOut className="size-4" aria-hidden /> Log out
      </button>
    </nav>
  );
}
