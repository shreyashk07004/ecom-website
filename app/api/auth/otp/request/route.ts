import { NextResponse } from "next/server";
import { jsonError, parseBody } from "@/lib/api";
import { db } from "@/lib/db";
import { isDemoMode, requestOtp } from "@/lib/otp";
import { otpRequestSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const [data, err] = await parseBody(req, otpRequestSchema);
  if (err) return err;
  const res = requestOtp(data.phone);
  if (!res.ok) return jsonError(res.error, 429);
  const existing = await db.user.findUnique({ where: { phone: data.phone }, select: { id: true } });
  return NextResponse.json({ ok: true, isNewUser: !existing, demo: isDemoMode() });
}
