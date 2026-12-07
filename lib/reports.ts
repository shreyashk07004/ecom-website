import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";

/** Orders that count as revenue: not cancelled/returned, and paid (or COD). */
export const revenueWhere: Prisma.OrderWhereInput = {
  status: { notIn: ["CANCELLED", "RETURNED"] },
  OR: [{ paymentStatus: "PAID" }, { paymentMethod: "COD" }],
};

const IST = 5.5 * 60 * 60 * 1000;
export const istDayKey = (d: Date) => new Date(d.getTime() + IST).toISOString().slice(0, 10);

export function startOfIstDay(daysAgo = 0) {
  const now = new Date(Date.now() + IST);
  now.setUTCHours(0, 0, 0, 0);
  return new Date(now.getTime() - IST - daysAgo * 86400000);
}

export async function salesReport(from: Date, to: Date) {
  const orders = await db.order.findMany({
    where: { ...revenueWhere, createdAt: { gte: from, lte: to } },
    include: { items: { include: { variant: { include: { product: { include: { category: true } } } }, hamper: true } } },
    orderBy: { createdAt: "asc" },
  });

  const byDay = new Map<string, { day: string; orders: number; revenue: number }>();
  for (let t = from.getTime(); t <= to.getTime(); t += 86400000) {
    const k = istDayKey(new Date(t));
    byDay.set(k, { day: k, orders: 0, revenue: 0 });
  }
  const byCategory = new Map<string, { name: string; units: number; revenue: number }>();
  const byProduct = new Map<string, { name: string; category: string; units: number; revenue: number }>();

  for (const o of orders) {
    const k = istDayKey(o.createdAt);
    const d = byDay.get(k) ?? { day: k, orders: 0, revenue: 0 };
    d.orders++;
    d.revenue += o.total;
    byDay.set(k, d);
    for (const i of o.items) {
      const cat = i.variant?.product.category.name ?? "Gift Hampers";
      const c = byCategory.get(cat) ?? { name: cat, units: 0, revenue: 0 };
      c.units += i.qty;
      c.revenue += i.lineTotal;
      byCategory.set(cat, c);
      const pk = i.variant?.productId ?? `h-${i.hamperId}`;
      const p = byProduct.get(pk) ?? { name: i.nameSnapshot, category: cat, units: 0, revenue: 0 };
      p.units += i.qty;
      p.revenue += i.lineTotal;
      byProduct.set(pk, p);
    }
  }
  const revenue = orders.reduce((s, o) => s + o.total, 0);
  return {
    orders: orders.length,
    revenue,
    aov: orders.length ? Math.round(revenue / orders.length) : 0,
    discounts: orders.reduce((s, o) => s + o.discount, 0),
    byDay: [...byDay.values()].sort((a, b) => a.day.localeCompare(b.day)),
    byCategory: [...byCategory.values()].sort((a, b) => b.revenue - a.revenue),
    byProduct: [...byProduct.values()].sort((a, b) => b.revenue - a.revenue),
  };
}
