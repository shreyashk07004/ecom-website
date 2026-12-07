import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, parseBody } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { db } from "@/lib/db";

const body = z.object({
  add: z.string().optional(),
  remove: z.string().optional(),
  merge: z.array(z.string()).max(200).optional(),
});

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return jsonError("Not logged in", 401);
  const [data, err] = await parseBody(req, body);
  if (err) return err;
  const toAdd = [...(data.merge ?? []), ...(data.add ? [data.add] : [])];
  if (toAdd.length) {
    const existing = await db.product.findMany({ where: { id: { in: toAdd } }, select: { id: true } });
    for (const p of existing) {
      await db.wishlist.upsert({
        where: { userId_productId: { userId: user.id, productId: p.id } },
        create: { userId: user.id, productId: p.id },
        update: {},
      });
    }
  }
  if (data.remove) await db.wishlist.deleteMany({ where: { userId: user.id, productId: data.remove } });
  const ids = (await db.wishlist.findMany({ where: { userId: user.id }, select: { productId: true } })).map((w) => w.productId);
  return NextResponse.json({ ids });
}
