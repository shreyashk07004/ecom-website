"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Heart, Menu, Search, ShoppingBag, User, X, LayoutDashboard } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { useSession } from "@/components/providers/session-provider";
import { useWishlist } from "@/components/providers/wishlist-provider";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { SearchBox } from "./search-box";

type NavCategory = { slug: string; name: string };

const PRIMARY_LINKS = [
  { href: "/shop", label: "Shop all" },
  { href: "/category/dry-fruits-nuts", label: "Dry fruits" },
  { href: "/category/masalas-spice-blends", label: "Masalas" },
  { href: "/category/traditional-snacks", label: "Snacks" },
  { href: "/hampers", label: "Gift hampers" },
  { href: "/corporate", label: "Corporate" },
];

export function Header({ categories }: { categories: NavCategory[] }) {
  const pathname = usePathname();
  // Send people back to the page they were on (e.g. checkout) after logging in.
  const loginHref = pathname && pathname !== "/" && !pathname.startsWith("/login") ? `/login?next=${encodeURIComponent(pathname)}` : "/login";
  const { count, setDrawerOpen } = useCart();
  const { ids } = useWishlist();
  const { user } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto max-w-[1200px]">
        <div className="flex h-16 items-center gap-2 px-4 sm:px-6">
          <button
            type="button"
            className="-ml-1 rounded-full p-2 hover:bg-canvas-soft lg:hidden"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="size-5" />
          </button>
          <Logo className="shrink-0" />

          <nav aria-label="Main" className="mx-auto hidden items-center gap-2 lg:flex">
            {PRIMARY_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={pathname === l.href ? "page" : undefined}
                className={cn(
                  "rounded-full px-3 py-2 text-[15px] text-ink transition-colors hover:text-muted-ink",
                  pathname === l.href && "text-action",
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-0.5 lg:ml-0">
            <SearchBox className="mr-2 hidden w-64 xl:block" />
            <button
              type="button"
              className="rounded-full p-2.5 hover:bg-canvas-soft xl:hidden"
              aria-label={searchOpen ? "Close search" : "Search"}
              onClick={() => setSearchOpen((s) => !s)}
            >
              {searchOpen ? <X className="size-5" /> : <Search className="size-5" />}
            </button>
            <Link href="/wishlist" className="relative hidden rounded-full p-2.5 hover:bg-canvas-soft sm:block" aria-label={`Wishlist (${ids.length})`}>
              <Heart className="size-5" />
              {ids.length > 0 && <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-action" aria-hidden />}
            </Link>
            {user?.role === "ADMIN" && (
              <Link href="/admin" className="hidden rounded-full p-2.5 hover:bg-canvas-soft sm:block" aria-label="Admin panel">
                <LayoutDashboard className="size-5" />
              </Link>
            )}
            <Link href={user ? "/account" : loginHref} className="rounded-full p-2.5 hover:bg-canvas-soft" aria-label={user ? "My account" : "Log in"}>
              <User className="size-5" />
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative rounded-full p-2.5 hover:bg-canvas-soft"
              aria-label={`Open cart, ${count} items`}
            >
              <ShoppingBag className="size-5" />
              {count > 0 && (
                <span className="absolute top-0.5 right-0.5 flex min-w-5 items-center justify-center rounded-full bg-action px-1 text-[11px] leading-5 font-medium text-inverse">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
        {searchOpen && (
          <div className="border-t border-border p-3 xl:hidden">
            <SearchBox autoFocus onNavigate={() => setSearchOpen(false)} />
          </div>
        )}
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-[85%] max-w-sm bg-surface p-0">
          <SheetHeader className="border-b border-border p-5">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <Logo />
          </SheetHeader>
          <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-3 py-2">
            <p className="label-caps px-3 pt-3 pb-2 text-muted-ink">Shop</p>
            <Link href="/shop" className="block rounded-md px-3 py-2.5 hover:bg-canvas-soft">
              Shop all products
            </Link>
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={c.slug === "gift-hampers" ? "/hampers" : `/category/${c.slug}`}
                className="block rounded-md px-3 py-2.5 hover:bg-canvas-soft"
              >
                {c.name}
              </Link>
            ))}
            <p className="label-caps px-3 pt-5 pb-2 text-muted-ink">Kesar &amp; Co.</p>
            {[
              ["/corporate", "Corporate gifting"],
              ["/about", "Our story"],
              ["/contact", "Contact us"],
              ["/faq", "FAQs"],
              [user ? "/account" : loginHref, user ? `My account (${user.name.split(" ")[0]})` : "Log in / Sign up"],
              ["/wishlist", "Wishlist"],
              ...(user?.role === "ADMIN" ? [["/admin", "Admin panel"]] : []),
            ].map(([href, label]) => (
              <Link key={href + label} href={href} className="block rounded-md px-3 py-2.5 hover:bg-canvas-soft">
                {label}
              </Link>
            ))}
          </nav>
          <div className="border-t border-border p-5 text-sm text-muted-ink">
            <p>Call / WhatsApp {BRAND.phone}</p>
            <p>{BRAND.email}</p>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
