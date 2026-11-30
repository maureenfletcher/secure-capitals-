import Link from "next/link";
import { ShieldCheck, Lock, Mail, CheckCircle2, Globe, Award } from "lucide-react";
import { db } from "@/db";
import { trustBadges } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import Logo from "@/components/Logo";
import { ADMIN_EMAIL, TAGLINE } from "@/lib/config";
import BadgeIcon from "@/components/BadgeIcon";

export default async function Footer() {
  let badges: { id: number; label: string; icon: string }[] = [];
  try {
    badges = await db.select({ id: trustBadges.id, label: trustBadges.label, icon: trustBadges.icon })
      .from(trustBadges).where(eq(trustBadges.active, true)).orderBy(asc(trustBadges.order));
  } catch {
    badges = [];
  }

  return (
    <footer className="mt-24 border-t border-gold-500/20 bg-navy-950">
      {/* Trust strip */}
      <div className="border-b border-navy-700/60 bg-navy-900/70">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
          <p className="mb-3 text-center text-[0.66rem] font-bold uppercase tracking-[0.32em] text-gold-400">Trusted Worldwide — Verified &amp; Secured</p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5">
            {badges.slice(0, 14).map((b) => (
              <span key={b.id} className="flex items-center gap-2 text-[0.78rem] font-semibold text-cream-100">
                <BadgeIcon name={b.icon} size={15} className="text-gold-500" />
                {b.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-12">
        <div className="md:col-span-4">
          <Link href="/" className="flex items-center gap-3">
            <Logo size={52} />
            <span className="flex flex-col leading-tight">
              <span className="wordmark text-sm text-cream-50">SECURE CAPITALS</span>
              <span className="wordmark text-[0.55rem] tracking-[0.4em] text-gold-500">INTERNATIONAL</span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-navy-100">
            {TAGLINE}
          </p>
          <a
            href={`mailto:${ADMIN_EMAIL}`}
            className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-gold-400 transition-colors hover:text-gold-300"
          >
            <Mail size={16} /> {ADMIN_EMAIL}
          </a>
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="badge badge-navy"><ShieldCheck size={12} /> Since 2001</span>
            <span className="badge badge-navy"><Lock size={12} /> 256-bit SSL</span>
            <span className="badge badge-navy"><Globe size={12} /> 40+ Countries</span>
          </div>
        </div>

        <div className="md:col-span-2">
          <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-gold-400">Products</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/dashboard" className="text-navy-100 hover:text-gold-300">Online Banking</Link></li>
            <li><Link href="/loans" className="text-navy-100 hover:text-gold-300">Loans</Link></li>
            <li><Link href="/savings" className="text-navy-100 hover:text-gold-300">Savings</Link></li>
            <li><Link href="/invest" className="text-navy-100 hover:text-gold-300">Investments</Link></li>
            <li><Link href="/trading" className="text-navy-100 hover:text-gold-300">Trading Platform</Link></li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-gold-400">Company</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/#about" className="text-navy-100 hover:text-gold-300">About Us</Link></li>
            <li><Link href="/contact" className="text-navy-100 hover:text-gold-300">Contact</Link></li>
            <li><Link href="/help" className="text-navy-100 hover:text-gold-300">Help Center</Link></li>
            <li><Link href="/#faq" className="text-navy-100 hover:text-gold-300">FAQ</Link></li>
            <li><Link href="/terms" className="text-navy-100 hover:text-gold-300">Terms</Link></li>
            <li><Link href="/admin" className="text-gold-400 font-semibold hover:text-gold-300">Admin Portal</Link></li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-gold-400">Legal &amp; Risk</h4>
          <div className="rounded-xl border border-gold-500/25 bg-navy-900/70 p-4">
            <p className="text-[0.72rem] leading-relaxed text-navy-100">
              <span className="font-bold text-gold-300">Risk Disclosure:</span> Trading in stocks, forex, crypto and other
              investments involves substantial risk of loss. You could lose some or all of your capital. Past performance is not
              a guarantee of future results. Only invest what you can afford to lose.
            </p>
            <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5">
              <Link href="/terms" className="text-[0.72rem] font-semibold text-gold-300 hover:text-gold-200">Terms</Link>
              <Link href="/privacy" className="text-[0.72rem] font-semibold text-gold-300 hover:text-gold-200">Privacy</Link>
              <Link href="/cookie" className="text-[0.72rem] font-semibold text-gold-300 hover:text-gold-200">Cookies</Link>
              <Link href="/aml" className="text-[0.72rem] font-semibold text-gold-300 hover:text-gold-200">AML / KYC</Link>
              <Link href="/risk" className="text-[0.72rem] font-semibold text-gold-300 hover:text-gold-200">Risk</Link>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-[0.72rem] text-navy-200">
            <CheckCircle2 size={13} className="text-green-400" />
            <span>24/7 Email Support</span>
            <a href={`mailto:${ADMIN_EMAIL}`} className="underline underline-offset-2 hover:text-gold-300">{ADMIN_EMAIL}</a>
          </div>
        </div>
      </div>

      <div className="border-t border-navy-700/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-[0.72rem] text-navy-200 sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} Secure Capitals International. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            <Award size={13} className="text-gold-500" /> Since 2001 — Solid. Secure. Global.
          </p>
        </div>
      </div>
    </footer>
  );
}
