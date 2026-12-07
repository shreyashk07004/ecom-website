import type { Metadata } from "next";
import { CouponManager } from "@/components/admin/coupon-manager";
import { AdminPageHeader } from "@/components/admin/page-header";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Coupons" };

export default async function Coupons() {
  const [coupons, usage] = await Promise.all([
    db.coupon.findMany({ orderBy: { createdAt: "asc" } }),
    db.order.groupBy({ by: ["couponCode"], where: { couponCode: { not: null }, status: { not: "CANCELLED" } }, _count: true }),
  ]);
  return (
    <>
      <AdminPageHeader title="Coupons" description="One coupon per order. Usage counts exclude cancelled orders." />
      <CouponManager coupons={coupons.map((c) => ({ ...c, validTill: c.validTill?.toISOString() ?? null, used: usage.find((u) => u.couponCode === c.code)?._count ?? 0 }))} />
    </>
  );
}
