import { rateLimit } from "./rate-limit";

export const DEMO_OTP = "123456";
export const isDemoMode = () => process.env.DEMO_MODE !== "false";

/** "Send" an OTP. In demo mode no SMS is sent and the OTP is always 123456. */
export function requestOtp(phone: string): { ok: true } | { ok: false; error: string } {
  const perMinute = rateLimit(`otp:${phone}`, 3, 60_000);
  if (!perMinute.ok) {
    return { ok: false, error: `Too many OTP requests. Try again in ${perMinute.retryAfter}s.` };
  }
  const perHour = rateLimit(`otp-h:${phone}`, 10, 60 * 60_000);
  if (!perHour.ok) return { ok: false, error: "Too many OTP requests. Please try again later." };
  // Production: send via an SMS gateway here (MSG91, Twilio, etc.).
  return { ok: true };
}

export function verifyOtp(phone: string, otp: string): { ok: true } | { ok: false; error: string } {
  const attempts = rateLimit(`otp-verify:${phone}`, 8, 10 * 60_000);
  if (!attempts.ok) return { ok: false, error: "Too many attempts. Request a new OTP in a few minutes." };
  if (otp !== DEMO_OTP) return { ok: false, error: "That OTP is incorrect. (Demo OTP: 123456)" };
  return { ok: true };
}
