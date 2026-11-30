"use client";

import { useState } from "react";
import { Mail, ShieldCheck, CheckCircle2, Send, Lock, Clock, Globe } from "lucide-react";
import { Input, Textarea, Field, GoldButton, Spinner, Badge } from "@/components/ui";
import { ADMIN_EMAIL, BRAND, TAGLINE } from "@/lib/config";
import Logo from "@/components/Logo";

export default function ContactPage() {
  const [data, setData] = useState({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const d = await r.json();
      if (d?.ok) {
        setSent(true);
        setData({ name: "", email: "", subject: "", message: "" });
      } else {
        setToast(d?.error || "Error sending message");
      }
    } catch {
      setToast("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full border border-gold-500/50 bg-navy-900 px-5 py-2.5 text-sm font-semibold text-gold-200 shadow-2xl">
          {toast}
        </div>
      )}

      <div className="text-center">
        <span className="text-[0.68rem] font-bold uppercase tracking-[0.3em] text-gold-400">
          Official Support Desk
        </span>
        <h1 className="font-display mt-3 text-4xl font-bold text-cream-50 lg:text-5xl">
          Contact <span className="text-gold-gradient">Secure Capitals International</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-[0.95rem] leading-relaxed text-navy-100">
          {TAGLINE} The only and official support contact for our entire international platform is our verified email desk.
        </p>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-12">
        {/* Contact Info Card Left */}
        <div className="navy-card p-8 lg:col-span-5 flex flex-col justify-between">
          <div>
            <Logo size={72} />
            <h3 className="font-display mt-6 text-2xl font-bold text-cream-50">
              {BRAND}
            </h3>
            <p className="mt-2 text-xs uppercase tracking-widest text-gold-400">
              Since 2001 · 24+ Years Trusted
            </p>

            <div className="mt-8 space-y-4">
              <div className="rounded-2xl border border-gold-500/30 bg-gold-500/[0.08] p-5">
                <p className="text-[0.68rem] font-bold uppercase tracking-wider text-gold-400">
                  Official Email (Sole Contact)
                </p>
                <a
                  href={`mailto:${ADMIN_EMAIL}`}
                  className="mt-2 flex items-center gap-2.5 font-display text-lg font-bold text-cream-50 hover:text-gold-300 break-all"
                >
                  <Mail size={18} className="text-gold-400 shrink-0" />
                  {ADMIN_EMAIL}
                </a>
                <p className="mt-2 text-xs text-navy-200">
                  Click to open your mail app directly. We respond 24 hours a day, 7 days a week.
                </p>
              </div>

              <div className="rounded-2xl border border-navy-700/60 bg-navy-800/40 p-5 space-y-2 text-xs text-navy-200">
                <p className="flex items-center gap-2 text-cream-100 font-semibold">
                  <Clock size={14} className="text-gold-400" /> Response Time: Under 2 Hours
                </p>
                <p className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-gold-400" /> 256-Bit SSL Encrypted Messaging
                </p>
                <p className="flex items-center gap-2">
                  <Globe size={14} className="text-gold-400" /> Global Desk for 40+ Countries
                </p>
              </div>
            </div>
          </div>

          <p className="mt-8 border-t border-navy-700/60 pt-4 text-[0.72rem] text-navy-300">
            For security, never share passwords or 2FA codes. Secure Capitals International representatives will never ask for your private keys or credentials.
          </p>
        </div>

        {/* Message Form Right */}
        <div className="navy-card p-8 lg:col-span-7">
          <h3 className="font-display text-2xl font-bold text-cream-50">Send an Inquiry</h3>
          <p className="mt-1 text-xs text-navy-200">
            Messages are delivered directly to {ADMIN_EMAIL} and recorded in our secure compliance inbox.
          </p>

          {sent ? (
            <div className="mt-8 rounded-2xl border border-green-500/40 bg-green-500/10 p-8 text-center">
              <CheckCircle2 size={42} className="mx-auto text-green-400" />
              <h4 className="font-display mt-4 text-xl font-bold text-cream-50">Message Sent Successfully</h4>
              <p className="mt-2 text-sm text-green-300">
                Our support desk has received your inquiry and will reply directly to your email address.
              </p>
              <GoldButton onClick={() => setSent(false)} className="mt-6 !px-6 !py-2.5 !text-xs">
                Send Another Message
              </GoldButton>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <Field label="Your Name">
                <Input
                  placeholder="e.g. Michael Smith"
                  value={data.name}
                  onChange={(e) => setData({ ...data, name: e.target.value })}
                  required
                />
              </Field>

              <Field label="Your Email Address">
                <Input
                  type="email"
                  placeholder="e.g. michael@example.com"
                  value={data.email}
                  onChange={(e) => setData({ ...data, email: e.target.value })}
                  required
                />
              </Field>

              <Field label="Subject">
                <Input
                  placeholder="e.g. Loan Application or Investment Question"
                  value={data.subject}
                  onChange={(e) => setData({ ...data, subject: e.target.value })}
                  required
                />
              </Field>

              <Field label="Message">
                <Textarea
                  rows={5}
                  placeholder="Describe your inquiry with as much detail as possible..."
                  value={data.message}
                  onChange={(e) => setData({ ...data, message: e.target.value })}
                  required
                  minLength={10}
                />
              </Field>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <a
                  href={`mailto:${ADMIN_EMAIL}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-400 hover:text-gold-300"
                >
                  <Mail size={14} /> Open direct mailto: link
                </a>

                <GoldButton type="submit" disabled={loading} className="!py-3 !px-8">
                  {loading ? <Spinner size={16} /> : <><Send size={15} /> Send Message</>}
                </GoldButton>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
