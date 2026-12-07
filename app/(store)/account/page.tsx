import Link from "next/link";
import { Heart, MapPin, Package } from "lucide-react";
import { ProfileForm } from "@/components/account/profile-form";
import { StatusBadge } from "@/components/account/status-timeline";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, rupees } from "@/lib/format";

export default async function AccountPage() {
  const u = await requireUser("/account");
  const [user, orders, addressCount, wishCount] = await Promise.all([
    db.user.findUniqueOrThrow({ where: { id: u.id } }),
    db.order.findMany({ where: { userId: u.id }, orderBy: { createdAt: "desc" }, take: 3, include: { _count: { select: { items: true } } } }),
    db.address.count({ where: { userId: u.id } }),
    db.wishlist.count({ where: { userId: u.id } }),
  ]);
  const totalOrders = await db.order.count({ where: { userId: u.id } });
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3">
        {[
          [Package, totalOrders, "Orders", "/account/orders"],
          [MapPin, addressCount, "Addresses", "/account/addresses"],
          [Heart, wishCount, "Wishlist", "/wishlist"],
        ].map(([Icon, n, l, href]) => {
          const I = Icon as typeof Package;
          return (
            <Link key={l as string} href={href as string} className="rounded-lg bg-white p-4 ring-1 ring-border hover:ring-ink sm:p-5">
              <I className="size-5 text-ink" aria-hidden />
              <p className="mt-2 text-2xl font-semibold">{n as number}</p>
              <p className="text-sm text-muted-ink">{l as string}</p>
            </Link>
          );
        })}
      </div>
      <section className="rounded-lg bg-white p-6 ring-1 ring-border" aria-labelledby="profile">
        <h2 id="profile" className="mb-4 heading-md">Profile</h2>
        <ProfileForm name={user.name} email={user.email ?? ""} phone={user.phone} />
      </section>
      <section className="rounded-lg bg-white p-6 ring-1 ring-border" aria-labelledby="recent">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="recent" className="heading-md">Recent orders</h2>
          <Link href="/account/orders" className="text-sm text-ink hover:underline">View all</Link>
        </div>
        {orders.length === 0 ? (
          <p className="text-sm text-muted-ink">
            No orders yet. <Link href="/shop" className="text-ink underline">Start shopping</Link>
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {orders.map((o) => (
              <li key={o.id}>
                <Link href={`/account/orders/${o.id}`} className="flex items-center justify-between gap-3 py-3 hover:text-muted-ink">
                  <span>
                    <span className="font-mono font-medium">{o.orderNumber}</span>
                    <span className="block text-xs text-muted-ink">{formatDate(o.createdAt)} · {o._count.items} items</span>
                  </span>
                  <span className="text-right">
                    <StatusBadge status={o.status} />
                    <span className="block text-sm font-medium">{rupees(o.total)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
