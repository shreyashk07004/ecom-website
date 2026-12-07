import { NextResponse } from "next/server";
import { jsonError, parseBody } from "@/lib/api";
import { setSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { verifyOtp } from "@/lib/otp";
import { otpVerifySchema } from "@/lib/validation";

export async function POST(req: Request) {
  const [data, err] = await parseBody(req, otpVerifySchema);
  if (err) return err;
  const check = verifyOtp(data.phone, data.otp);
  if (!check.ok) return jsonError(check.error, 401);

  let user = await db.user.findUnique({ where: { phone: data.phone } });
  if (!user) {
    // New customer: ask for a name first (OTP is re-checked on the second call).
    if (!data.name) return NextResponse.json({ ok: true, needsName: true });
    user = await db.user.create({ data: { phone: data.phone, name: data.name } });
  }
  const role = user.role === "ADMIN" ? "ADMIN" : "CUSTOMER";
  await setSession({ id: user.id, phone: user.phone, name: user.name, role });
  return NextResponse.json({ ok: true, user: { id: user.id, name: user.name, role } });
}
