"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ShieldCheck, BadgeCheck, KeyRound, CheckCircle2, AlertCircle } from "lucide-react";
import Logo from "@/components/Logo";
import { Input, Field, GoldButton, Spinner, Badge } from "@/components/ui";
import { ADMIN_EMAIL } from "@/lib/config";
import { supabase } from "@/lib/supabase";

export default function SignupPage() {
  const router = useRouter();
  const [data, setData] = useState({
    fullName: "",
    email: "",
    phone: "",
    country: "",
    city: "",
    password: "",
  });
  const [err, setErr] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const upd = (k: keyof typeof data) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setData((prev) => ({ ...prev, [k]: e.target.value }));
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");

    const fullName = data.fullName.trim();
    const email = data.email.trim().toLowerCase();
    const password = data.password;

    if (!fullName) {
      setErr("Please enter your full legal name.");
      return;
    }
    if (!email) {
      setErr("Please enter your email address.");
      return;
    }
    if (!password || password.length < 8) {
      setErr("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      // 1. Attempt Supabase Auth registration
      try {
        await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              phone: data.phone || "",
            },
          },
        });
      } catch (sbErr) {
        // Proceed with profile creation
      }

      // 2. Call backend signup to establish profile, unique account number, $0 balance, and session
      const r = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone: data.phone,
          country: data.country,
          city: data.city,
          password,
        }),
      });

      const d = await r.json();

      if (!r.ok || !d?.ok) {
        setErr(d?.error || "Registration could not be completed. Please check your details.");
        setLoading(false);
        return;
      }

      // Save session credentials for persistent storage across page refreshes
      if (d.sessionToken) {
        localStorage.setItem("sc_session_token", d.sessionToken);
      }
      if (d.user) {
        localStorage.setItem("sc_user", JSON.stringify(d.user));
      }

      setSuccess(true);

      // Direct full-document navigation to Dashboard to hydrate session cleanly
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 400);
    } catch (networkErr: any) {
      console.error("Signup exception:", networkErr);
      setErr("Network connection issue. Please try again.");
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
          Open Your <span className="text-gold-gradient">Account.</span>
        </h1>
        <p className="mt-4 max-w-md text-[0.9rem] leading-relaxed text-navy-100">
          Instant activation. Multi-currency wallets, 10-digit account number, IBAN and SWIFT — fully secured by Supabase Auth and bank-grade encryption.
        </p>

        <div className="mt-6 grid w-full max-w-sm gap-2 text-left text-[0.72rem] text-navy-100">
          <div className="flex items-center gap-3 rounded-xl border border-gold-500/25 bg-navy-900/50 p-3">
            <BadgeCheck size={17} className="shrink-0 text-gold-400" />
            <span>KYC / AML Verified · 40+ Countries Served</span>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-gold-500/25 bg-navy-900/50 p-3">
            <ShieldCheck size={17} className="shrink-0 text-gold-400" />
            <span>256-Bit SSL · 2FA Protected · PCI-DSS Compliant</span>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-gold-500/25 bg-navy-900/50 p-3">
            <KeyRound size={17} className="shrink-0 text-gold-400" />
            <span>24/7 Email Support — {ADMIN_EMAIL}</span>
          </div>
        </div>
      </div>

      <div className="order-1 lg:order-2">
        <form onSubmit={onSubmit} noValidate className="navy-card space-y-4 p-7 shadow-2xl border border-gold-500/40">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-cream-50">Create Free Account</h2>
            <Badge tone="gold">256-Bit SSL Secured</Badge>
          </div>
          <p className="text-[0.78rem] text-navy-200">
            Every new account receives a unique 10-digit account number and $0.00 starting balance in USD, EUR, GBP, and USDT.
          </p>

          {success ? (
            <div className="rounded-2xl border border-green-500/40 bg-green-500/10 p-6 text-center">
              <CheckCircle2 size={36} className="mx-auto text-green-400" />
              <h3 className="font-display mt-3 text-lg font-bold text-cream-50">
                Account Verified &amp; Activated!
              </h3>
              <p className="mt-1 text-sm text-green-300">
                Connecting to your dashboard...
              </p>
              <div className="mt-4 flex justify-center">
                <Spinner size={24} />
              </div>
            </div>
          ) : (
            <>
              <Field label="Full Name">
                <Input
                  type="text"
                  name="fullName"
                  placeholder="e.g. Albert Vance"
                  value={data.fullName}
                  onChange={upd("fullName")}
                />
              </Field>

              <Field label="Email Address">
                <Input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={data.email}
                  onChange={upd("email")}
                />
              </Field>

              <Field label="Phone Number (optional)">
                <Input
                  type="tel"
                  name="phone"
                  placeholder="+1 (555) 000-0000"
                  value={data.phone}
                  onChange={upd("phone")}
                />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Country">
                  <Input
                    type="text"
                    placeholder="e.g. United States"
                    value={data.country}
                    onChange={upd("country")}
                  />
                </Field>
                <Field label="City">
                  <Input
                    type="text"
                    placeholder="e.g. New York"
                    value={data.city}
                    onChange={upd("city")}
                  />
                </Field>
              </div>

              <Field label="Password (minimum 8 characters)">
                <Input
                  type="password"
                  name="password"
                  placeholder="••••••••••••"
                  value={data.password}
                  onChange={upd("password")}
                />
              </Field>

              {err && (
                <div className="rounded-xl border border-red-500/50 bg-red-500/15 px-4 py-3 text-sm font-semibold text-red-200 flex items-center gap-2">
                  <AlertCircle size={16} className="text-red-400 shrink-0" />
                  <span>{err}</span>
                </div>
              )}

              <GoldButton type="submit" disabled={loading} className="w-full !py-3.5 !text-[0.95rem]">
                {loading ? (
                  <Spinner size={18} />
                ) : (
                  <>
                    Verify &amp; Activate Account <ArrowRight size={16} />
                  </>
                )}
              </GoldButton>

              <p className="text-center text-[0.72rem] text-navy-200">
                By continuing you agree to our Terms. You must be 18+ and pass KYC verification.{" "}
                <a href="/terms" className="text-gold-400 underline underline-offset-2">
                  Terms
                </a>
              </p>

              <p className="border-t border-navy-700/60 pt-3 text-center text-[0.78rem] text-navy-200">
                Already have an account?{" "}
                <a href="/login" className="font-semibold text-gold-400 hover:text-gold-300">
                  Log in
                </a>
              </p>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
