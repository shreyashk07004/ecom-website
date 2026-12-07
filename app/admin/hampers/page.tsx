import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { buttonVariants } from "@/components/ui/button";
import { db } from "@/lib/db";
import { rupees } from "@/lib/format";

export const metadata: Metadata = { title: "Hampers" };

export default async function AdminHampers() {
  const hampers = await db.hamper.findMany({ include: { items: { include: { variant: true } }, _count: { select: { orderItems: true } } }, orderBy: { price: "asc" } });
  return (
    <>
      <AdminPageHeader title="Gift hampers" description="Curated boxes built from your products.">
        <Link href="/admin/hampers/new" className={buttonVariants({})}><Plus aria-hidden /> New hamper</Link>
      </AdminPageHeader>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {hampers.map((h) => {
          const stock = Math.min(...h.items.map((i) => Math.floor(i.variant.stockQty / i.quantity)));
          return (
            <Link key={h.id} href={`/admin/hampers/${h.id}`} className="flex gap-4 rounded-lg bg-white p-4 ring-1 ring-border hover:ring-ink">
              <Image src={h.image} alt="" width={96} height={96} className="size-24 rounded-2xl bg-canvas" />
              <div className="text-sm">
                <p className=" text-lg leading-tight">{h.name}</p>
                <p className="mt-1">{rupees(h.price)} <span className="text-muted-ink line-through">{rupees(h.mrp)}</span></p>
                <p className="text-muted-ink">{h.items.length} items · {h._count.orderItems} sold</p>
                <p className={stock === 0 ? "text-destructive" : "text-muted-ink"}>Can make {stock} more{!h.isActive && " · Hidden"}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
