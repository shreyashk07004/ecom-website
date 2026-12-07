import "server-only";
import { db } from "./db";

export async function ordersForPrint(ids: string[]) {
  const orders = await db.order.findMany({
    where: { id: { in: ids } },
    include: { items: { include: { variant: true, hamper: { include: { items: { include: { variant: { include: { product: true } } } } } } } }, user: true },
    orderBy: { createdAt: "asc" },
  });
  return orders;
}

export function parseIds(sp: Record<string, string | string[] | undefined>): string[] {
  const v = sp.ids;
  const s = Array.isArray(v) ? v.join(",") : (v ?? "");
  return s.split(",").filter(Boolean).slice(0, 100);
}
