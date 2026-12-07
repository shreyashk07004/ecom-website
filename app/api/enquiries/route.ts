import { NextResponse } from "next/server";
import { jsonError, parseBody } from "@/lib/api";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { enquirySchema } from "@/lib/validation";

export async function POST(req: Request) {
  const [data, err] = await parseBody(req, enquirySchema);
  if (err) return err;
  if (!rateLimit(`enq:${data.phone}`, 5, 60 * 60_000).ok) return jsonError("Too many enquiries. Please try later.", 429);
  await db.enquiry.create({
    data: { type: data.type, name: data.name, phone: data.phone, email: data.email || null, company: data.company || null, quantity: data.quantity || null, message: data.message },
  });
  return NextResponse.json({ ok: true });
}
