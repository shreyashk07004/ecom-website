"use client";

import { useEffect, useRef, useState } from "react";
import { Info, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { maskPhone } from "@/lib/format";

type Step = "phone" | "otp" | "name";

export function OtpLogin({ onSuccess, compact = false }: { onSuccess: (user: { name: string; role: string }) => void; compact?: boolean }) {
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timer, setTimer] = useState(0);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (timer <= 0) return;
    const t = setTimeout(() => setTimer((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [timer]);

  const sendOtp = async () => {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/auth/otp/request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone }) });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error);
    setStep("otp");
    setOtp(Array(6).fill(""));
    setTimer(30);
    setTimeout(() => boxes.current[0]?.focus(), 50);
  };

  const verify = async (code: string, withName?: string) => {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/auth/otp/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, otp: code, ...(withName ? { name: withName } : {}) }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error);
      if (step === "otp") {
        setOtp(Array(6).fill(""));
        boxes.current[0]?.focus();
      }
      return;
    }
    if (data.needsName) {
      setStep("name");
      return;
    }
    toast.success(`Welcome${data.user?.name ? `, ${data.user.name.split(" ")[0]}` : ""}!`);
    onSuccess(data.user);
  };

  const setDigit = (i: number, v: string) => {
    const digits = v.replace(/\D/g, "");
    if (!digits) {
      const next = [...otp];
      next[i] = "";
      setOtp(next);
      return;
    }
    const next = [...otp];
    for (let k = 0; k < digits.length && i + k < 6; k++) next[i + k] = digits[k];
    setOtp(next);
    const focusAt = Math.min(5, i + digits.length);
    boxes.current[focusAt]?.focus();
    if (next.every((d) => d)) verify(next.join(""));
  };

  return (
    <div className="space-y-5">
      <p className="flex items-start gap-2 rounded-xl bg-surface-muted p-3 text-sm" role="note">
        <Info className="mt-0.5 size-4 shrink-0 text-muted-ink" aria-hidden />
        <span>
          <strong>Demo mode:</strong> no SMS is sent. Use OTP <strong className="font-mono tracking-widest">123456</strong>.
          {!compact && " Try admin 9999999999 or customer 8888888888."}
        </span>
      </p>

      {step === "phone" && (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            sendOtp();
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="login-phone">Mobile number</Label>
            <div className="flex">
              <span className="flex h-11 items-center rounded-l-xl border border-r-0 border-input bg-canvas px-3 text-sm text-muted-ink">+91</span>
              <Input
                id="login-phone"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="10-digit mobile number"
                className="rounded-l-none"
                autoFocus={!compact}
                aria-invalid={!!error}
                aria-describedby={error ? "login-error" : undefined}
              />
            </div>
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={busy || phone.length !== 10}>
            {busy && <Loader2 className="animate-spin" aria-hidden />} Send OTP
          </Button>
        </form>
      )}

      {step === "otp" && (
        <div className="space-y-4">
          <p className="text-sm">
            Enter the 6-digit code sent to <strong>{maskPhone(phone)}</strong>{" "}
            <button type="button" className="text-ink underline" onClick={() => setStep("phone")}>
              Change
            </button>
          </p>
          <fieldset>
            <legend className="sr-only">One-time password</legend>
            <div className="flex justify-between gap-2">
              {otp.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    boxes.current[i] = el;
                  }}
                  value={d}
                  inputMode="numeric"
                  autoComplete={i === 0 ? "one-time-code" : "off"}
                  maxLength={i === 0 ? 6 : 1}
                  aria-label={`Digit ${i + 1}`}
                  onChange={(e) => setDigit(i, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Backspace" && !otp[i] && i > 0) boxes.current[i - 1]?.focus();
                  }}
                  onPaste={(e) => {
                    e.preventDefault();
                    setDigit(0, e.clipboardData.getData("text"));
                  }}
                  className="size-12 rounded-xl border border-input bg-white text-center text-xl font-semibold outline-none focus:border-ink focus:ring-3 focus:ring-ink/30 sm:size-13"
                />
              ))}
            </div>
          </fieldset>
          <Button type="button" size="lg" className="w-full" disabled={busy || otp.some((d) => !d)} onClick={() => verify(otp.join(""))}>
            {busy && <Loader2 className="animate-spin" aria-hidden />} Verify &amp; continue
          </Button>
          <p className="text-center text-sm text-muted-ink">
            {timer > 0 ? (
              <>Resend OTP in 0:{String(timer).padStart(2, "0")}</>
            ) : (
              <button type="button" className="font-medium text-ink underline" onClick={sendOtp} disabled={busy}>
                Resend OTP
              </button>
            )}
          </p>
        </div>
      )}

      {step === "name" && (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            verify(otp.join(""), name);
          }}
        >
          <p className="text-sm">Welcome to Kesar &amp; Co.! What should we call you?</p>
          <div className="space-y-1.5">
            <Label htmlFor="login-name">Full name</Label>
            <Input id="login-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} autoFocus />
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={busy || name.trim().length < 2}>
            Create account
          </Button>
        </form>
      )}

      {error && (
        <p id="login-error" role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
