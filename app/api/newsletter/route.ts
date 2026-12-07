import { NextResponse } from "next/server";
import { parseBody } from "@/lib/api";
import { db } from "@/lib/db";
import { newsletterSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const [data, err] = await parseBody(req, newsletterSchema);
  if (err) return err;
  await db.newsletterSubscriber.upsert({ where: { email: data.email.toLowerCase() }, create: { email: data.email.toLowerCase() }, update: {} });
  return NextResponse.json({ ok: true });
}
