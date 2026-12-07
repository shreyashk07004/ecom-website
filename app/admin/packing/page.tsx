import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/page-header";
import { OrdersTable } from "@/components/admin/orders-table";
import { db } from "@/lib/db";
import { parseJson } from "@/lib/format";
import type { AddressSnapshot } from "@/lib/types";

export const metadata: Metadata = { title: "Packing & print" };

export default async function Packing() {
  const orders = await db.order.findMany({ where: { status: { in: ["PLACED", "CONFIRMED", "PACKED"] }, OR: [{ paymentMethod: "COD" }, { paymentStatus: "PAID" }] }, orderBy: [{ shippingMethod: "asc" }, { createdAt: "asc" }], include: { user: true, _count: { select: { items: true } } } });
  const rows = orders.map((o) => {
    const a = parseJson<AddressSnapshot | null>(o.addressSnapshot, null);
    return { id: o.id, orderNumber: o.orderNumber, createdAt: o.createdAt.toISOString(), customer: o.user.name, phone: o.user.phone, city: a?.city ?? "", items: o._count.items, total: o.total, status: o.status, paymentMethod: o.paymentMethod, paymentStatus: o.paymentStatus, shippingMethod: o.shippingMethod };
  });
  return (
    <>
      <AdminPageHeader title="Packing & print" description="Orders waiting to ship, express first. Select orders, print the pick list, packing slips and 4×6 labels, then mark them packed." />
      <OrdersTable rows={rows} />
    </>
  );
}
