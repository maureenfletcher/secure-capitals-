import { Mail, ShieldCheck, Lock, Landmark, PiggyBank, TrendingUp, Gem, HelpCircle, ArrowRight } from "lucide-react";
import { ADMIN_EMAIL, BRAND } from "@/lib/config";
import Logo from "@/components/Logo";
import Link from "next/link";

const TOPICS = [
  { icon: Landmark, title: "Online Banking", desc: "How to open wallets, transfer funds internationally, view IBAN & SWIFT, and issue virtual cards." },
  { icon: TrendingUp, title: "Loans & Borrowing", desc: "Understanding APR rates, loan terms, document requirements, approval timelines, and disbursements." },
  { icon: PiggyBank, title: "Savings & Fixed Deposits", desc: "How compounding yields work, harvesting accrued interest, and penalty-free early withdrawals." },
  { icon: Gem, title: "Gold & Investments", desc: "Insured physical gold storage, fractional real estate deeds, blue-chip stocks, forex, and cryptocurrency." },
  { icon: Lock, title: "2FA & Account Security", desc: "Setting up two-factor authentication, biometric logins, password recovery, and session encryption." },
  { icon: ShieldCheck, title: "KYC & Compliance", desc: "Acceptable government identity documents, proof of address, and AML verification standards." },
];

export default function HelpCenterPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <span className="text-[0.68rem] font-bold uppercase tracking-[0.3em] text-gold-400">
          Knowledge Base &amp; Assistance
        </span>
        <h1 className="font-display mt-3 text-4xl font-bold text-cream-50 lg:text-5xl">
          Help Center &amp; Support
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-[0.95rem] leading-relaxed text-navy-100">
          Have questions or need assistance with your account? Our 24/7 support desk is always here to assist via our verified email address.
        </p>

        <div className="mt-6 flex justify-center">
          <a
            href={`mailto:${ADMIN_EMAIL}`}
            className="gold-btn !py-3 !px-7 text-sm"
          >
            <Mail size={16} /> Contact Support: {ADMIN_EMAIL}
          </a>
        </div>
      </div>

      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {TOPICS.map((t) => (
          <div key={t.title} className="navy-card p-6 flex flex-col justify-between">
            <div>
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gold-500/20 text-gold-400">
                <t.icon size={22} />
              </div>
              <h3 className="font-display mt-4 text-xl font-bold text-cream-50">{t.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-navy-100">{t.desc}</p>
            </div>
            <div className="mt-6 border-t border-navy-700/60 pt-4">
              <a
                href={`mailto:${ADMIN_EMAIL}?subject=Help%20Inquiry%20regarding%20${encodeURIComponent(t.title)}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-400 hover:text-gold-300"
              >
                Inquire about this <ArrowRight size={13} />
              </a>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-16 rounded-3xl border border-gold-500/30 bg-navy-900/60 p-8 text-center">
        <Logo size={64} />
        <h3 className="font-display mt-4 text-2xl font-bold text-cream-50">
          Still Have Questions?
        </h3>
        <p className="mx-auto mt-2 max-w-lg text-sm text-navy-200">
          Email our official desk at <strong className="text-gold-300">{ADMIN_EMAIL}</strong>. We review and answer inquiries within 2 hours around the clock.
        </p>
        <div className="mt-6">
          <a href={`mailto:${ADMIN_EMAIL}`} className="gold-btn !py-3 !px-8">
            <Mail size={16} /> Email Help Desk Now
          </a>
        </div>
      </div>
    </div>
  );
}
