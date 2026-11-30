"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, KeyRound, ArrowRight, ShieldCheck } from "lucide-react";
import Logo from "@/components/Logo";
import { Input, Field, GoldButton, Spinner, Badge } from "@/components/ui";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpValue, setOtpValue] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState<"email" | "otp" | "done">("email");
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendOtp(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const r = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const d = await r.json();
      if (!r.ok || !d?.ok) { setErr(d?.error || "Could not issue OTP"); setLoading(false); return; }
      setOtp(d.otp ?? "");
      setStep("otp");
      setLoading(false);
    } catch {
      setErr("Network error"); setLoading(false);
    }
  }

  async function reset(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const r = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: otpValue, newPassword }),
      });
      const d = await r.json();
      if (!r.ok || !d?.ok) { setErr(d?.error || "Reset failed"); setLoading(false); return; }
      setOk("Password reset successfully.");
      setStep("done");
      setLoading(false);
    } catch {
      setErr("Network error"); setLoading(false);
    }
  }

  return (
    <div className="hero-bg mx-auto grid min-h-[calc(100vh-130px)] max-w-xl items-center gap-6 px-4 py-16">
      <div className="navy-card w-full p-8">
        <div className="flex items-center gap-3">
          <Logo size={48} />
          <div>
            <h1 className="font-display text-2xl font-bold text-cream-50">Reset Password</h1>
            <p className="text-[0.72rem] text-navy-200">securecapitalsinternational@gmail.com</p>
          </div>
        </div>
        <Badge tone="gold">2FA + 256-bit SSL</Badge>

        {step === "email" && (
          <form onSubmit={sendOtp} className="mt-5 space-y-4">
            <p className="text-sm text-navy-100">Enter your account email to receive a 6-digit recovery code.</p>
            <Field label="Email">
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
            </Field>
            {err && <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">{err}</p>}
            <GoldButton type="submit" disabled={loading} className="w-full">{loading ? <Spinner /> : <>Send Recovery Code <ArrowRight size={15} /></>}</GoldButton>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={reset} className="mt-5 space-y-4">
            {otp && (
              <div className="rounded-xl border border-gold-500/40 bg-gold-500/[0.08] p-4 text-center">
                <p className="text-[0.66rem] font-bold uppercase tracking-[0.24em] text-gold-400">Recovery Code (dev delivery)</p>
                <p className="font-mono mt-2 text-3xl font-bold tracking-[0.35em] text-gold-200">{otp}</p>
                <p className="mt-2 text-[0.68rem] text-navy-200">No email service is configured in this environment — this code is displayed here.</p>
              </div>
            )}
            <Field label="6-Digit Recovery Code">
              <Input inputMode="numeric" pattern="[0-9]{6}" placeholder="123456" value={otpValue} onChange={(e) => setOtpValue(e.target.value)} required />
            </Field>
            <Field label="New Password (min 8 characters)">
              <Input type="password" placeholder="••••••••" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={8} />
            </Field>
            {err && <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">{err}</p>}
            <GoldButton type="submit" disabled={loading} className="w-full">{loading ? <Spinner /> : <>Reset Password <ArrowRight size={15} /></>}</GoldButton>
          </form>
        )}

        {step === "done" && (
          <div className="mt-6 rounded-xl border border-green-500/40 bg-green-500/10 p-5 text-center">
            <p className="text-sm font-semibold text-green-300">{ok}</p>
            <button onClick={() => router.push("/login")} className="gold-btn mt-4 !px-6 !py-3">Go to Login</button>
          </div>
        )}

        <p className="mt-5 border-t border-navy-700/60 pt-4 text-center text-[0.72rem] text-navy-200">
          <a href="/login" className="text-gold-400 hover:text-gold-300">← Back to login</a>
        </p>
      </div>
    </div>
  );
}
