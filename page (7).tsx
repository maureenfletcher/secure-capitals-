"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, KeyRound, ShieldCheck, BadgeCheck, ArrowRight, AlertCircle } from "lucide-react";
import Logo from "@/components/Logo";
import { Input, Field, GoldButton, Spinner, Badge } from "@/components/ui";
import { ADMIN_EMAIL, BRAND } from "@/lib/config";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [step, setStep] = useState<"credentials" | "2fa">("credentials");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password;

    if (!cleanEmail || !cleanPassword) {
      setErr("Please enter both your email address and password.");
      return;
    }

    setLoading(true);

    try {
      // 1. Attempt client-side Supabase Auth signInWithPassword
      try {
        await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: cleanPassword,
        });
      } catch (sbErr) {
        // Continue to server verification
      }

      // 2. Post to /api/auth/login
      const r = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          password: cleanPassword,
          twoFactorCode: step === "2fa" ? twoFactorCode : undefined,
        }),
      });

      const d = await r.json();

      if (!r.ok || !d?.ok) {
        if (d?.needsTwoFactor) {
          setStep("2fa");
          setErr(d?.twoFactorError || "");
          setLoading(false);
          return;
        }
        setErr(d?.error || "Invalid email or password");
        setLoading(false);
        return;
      }

      // Save session credentials for persistent storage across refreshes
      if (d.sessionToken) {
        localStorage.setItem("sc_session_token", d.sessionToken);
      }
      if (d.user) {
        localStorage.setItem("sc_user", JSON.stringify(d.user));
      }

      // Smooth direct navigation
      const target = d.user?.isAdmin ? "/admin" : (d.redirectUrl || "/dashboard");
      window.location.href = target;
    } catch (networkErr: any) {
      console.error("Login exception:", networkErr);
      setErr("Invalid email or password");
      setLoading(false);
    }
  }

  return (
    <div className="hero-bg mx-auto grid min-h-[calc(100vh-130px)] max-w-6xl items-center gap-10 px-4 py-16 lg:grid-cols-2">
      <div className="order-2 flex flex-col items-center text-center lg:order-1 lg:items-start lg:text-left">
        <Logo size={96} />
        <p className="mt-6 text-[0.68rem] font-bold uppercase tracking-[0.3em] text-gold-400">
          Secure Capitals International
        </p>
        <h1 className="font-display mt-3 text-4xl font-bold leading-tight text-cream-50 sm:text-5xl">
          Welcome Back.<br /><span className="text-gold-gradient">Your Capital, Secured.</span>
        </h1>
        <p className="mt-4 max-w-md text-[0.9rem] leading-relaxed text-navy-100">
          Sign in to your account — bank, save, borrow and invest across 40+ countries with real-time security.
        </p>
        <div className="mt-6 grid w-full max-w-sm grid-cols-2 gap-2 text-left text-[0.72rem] text-navy-100">
          <div className="rounded-xl border border-gold-500/25 bg-navy-900/50 p-3">
            <ShieldCheck size={16} className="text-gold-400" />
            <p className="mt-1.5 font-semibold text-cream-100">256-Bit SSL</p>
          </div>
          <div className="rounded-xl border border-gold-500/25 bg-navy-900/50 p-3">
            <KeyRound size={16} className="text-gold-400" />
            <p className="mt-1.5 font-semibold text-cream-100">2FA Protected</p>
          </div>
          <div className="rounded-xl border border-gold-500/25 bg-navy-900/50 p-3">
            <BadgeCheck size={16} className="text-gold-400" />
            <p className="mt-1.5 font-semibold text-cream-100">KYC / AML</p>
          </div>
          <div className="rounded-xl border border-gold-500/25 bg-navy-900/50 p-3">
            <Lock size={16} className="text-gold-400" />
            <p className="mt-1.5 font-semibold text-cream-100">PCI-DSS Compliant</p>
          </div>
        </div>
        <p className="mt-5 text-[0.72rem] text-navy-200">
          Official support: <a className="text-gold-400 underline underline-offset-2" href={`mailto:${ADMIN_EMAIL}`}>{ADMIN_EMAIL}</a>
        </p>
      </div>

      <div className="order-1 lg:order-2">
        <form onSubmit={onSubmit} noValidate className="navy-card space-y-5 p-7 shadow-2xl border border-gold-500/40">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-cream-50">
              {step === "credentials" ? "Account Sign In" : "Two-Factor Verification"}
            </h2>
            <Badge tone="gold">256-Bit SSL Secured</Badge>
          </div>

          {step === "credentials" ? (
            <>
              <Field label="Email Address">
                <Input
                  type="email"
                  name="email"
                  id="user-email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Field>

              <Field label="Password">
                <Input
                  type="password"
                  name="password"
                  id="user-password"
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </Field>

              {err && (
                <div className="rounded-xl border border-red-500/50 bg-red-500/15 px-4 py-3 text-sm font-semibold text-red-200 flex items-center gap-2">
                  <AlertCircle size={17} className="text-red-400 shrink-0" />
                  <span>{err}</span>
                </div>
              )}

              <GoldButton type="submit" disabled={loading} className="w-full !py-3.5 !text-sm">
                {loading ? <Spinner size={18} /> : <>Sign In <ArrowRight size={16} /></>}
              </GoldButton>

              <div className="flex items-center justify-between text-[0.75rem] border-t border-navy-700/60 pt-4">
                <a href="/forgot-password" className="text-gold-400 hover:text-gold-300">Forgot password?</a>
                <a href="/signup" className="text-cream-100 font-semibold hover:text-gold-300">Need an account? Sign up</a>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-navy-100">
                Enter the 6-digit 2FA code saved in your security settings.
              </p>
              <Field label="2FA Code">
                <Input
                  inputMode="numeric"
                  placeholder="123456"
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  autoFocus
                />
              </Field>

              {err && (
                <div className="rounded-xl border border-red-500/50 bg-red-500/15 px-4 py-3 text-sm font-semibold text-red-200">
                  {err}
                </div>
              )}

              <GoldButton type="submit" disabled={loading} className="w-full !py-3.5">
                {loading ? <Spinner size={18} /> : <>Verify &amp; Enter Dashboard <ArrowRight size={16} /></>}
              </GoldButton>

              <button
                type="button"
                onClick={() => { setStep("credentials"); setErr(""); }}
                className="text-xs text-navy-200 hover:text-gold-300 block text-center w-full"
              >
                ← Back to credentials
              </button>
            </>
          )}

          <p className="text-center text-[0.72rem] text-navy-300">
            Secured with 256-bit SSL · Supabase Auth · PCI-DSS
          </p>
        </form>
      </div>
    </div>
  );
}
