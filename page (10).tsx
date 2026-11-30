import Link from "next/link";
import { Mail, ArrowRight, ShieldCheck, Lock, Fingerprint, Landmark, Wallet, PiggyBank, TrendingUp, CandlestickChart, Gem, Building2, LineChart, Coins, ArrowUpRight, Star, BadgeCheck, Quote, CheckCircle2, Sparkles, ShieldPlus, Globe2, Zap, Award, ChevronRight } from "lucide-react";
import { db } from "@/db";
import { trustBadges, marketData } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import Logo from "@/components/Logo";
import BadgeIcon from "@/components/BadgeIcon";
import Faq from "@/components/Faq";
import { Sparkline } from "@/components/Charts";
import { sparkline } from "@/lib/market";
import { fmtNum } from "@/lib/utils";
import { ADMIN_EMAIL, TAGLINE, BRAND } from "@/lib/config";

export const dynamic = "force-dynamic";

const HERO_BADGES = ["Since 2001", "256-Bit SSL Secured", "2FA & Biometric", "KYC / AML Verified", "PCI-DSS"];

const FEATURES = [
  { icon: Landmark, title: "Online Banking", desc: "Multi-currency wallets, IBAN, SWIFT and instant transfers across 40+ countries.", href: "/dashboard" },
  { icon: PiggyBank, title: "Savings", desc: "Fixed, high-yield, target and auto-save plans with compounding interest.", href: "/savings" },
  { icon: TrendingUp, title: "Loans", desc: "Personal, business, mortgage, student and payday — no hidden fees.", href: "/loans" },
  { icon: Gem, title: "Gold", desc: "Buy and sell grams of 24-karat gold. Insured vault storage, insured and verified.", href: "/invest" },
  { icon: Building2, title: "Real Estate", desc: "Fractional property investing with globally managed yields.", href: "/invest" },
  { icon: LineChart, title: "Stocks", desc: "AAPL, TSLA, NVDA and more — buy and sell shares in real time.", href: "/invest" },
  { icon: TrendingUp, title: "Forex", desc: "EUR/USD, GBP/USD and more currency pairs with tight spreads.", href: "/invest" },
  { icon: Coins, title: "Crypto", desc: "BTC, ETH and USDT — secure, fast and global.", href: "/invest" },
];
const TESTIMONIALS = [
  { name: "Jordan M.", country: "🇺🇸 United States", text: "Secure Capitals International is the only bank I use across my USD, EUR and GBP accounts. The interface is beautiful, deposits are instant and support replies within minutes.", role: "Business Owner — New York" },
  { name: "Priya S.", country: "🇬🇧 United Kingdom", text: "24 years strong is not marketing — every single interaction felt that way. Loans approved in 48 hours, savings rates that actually change.", role: "Software Engineer — London" },
  { name: "Omar H.", country: "🇦🇪 UAE", text: "The Gold Vault and Real Estate fractional investing changed my portfolio. Transparent pricing, real documents, and a clean trading platform.", role: "Family Office — Dubai" },
  { name: "Isabelle F.", country: "🇨🇦 Canada", text: "Reliable, secure and modern. I moved every cross-border payment I made to Secure Capitals International in 2026.", role: "Investor — Toronto" },
  { name: "Tunde A.", country: "🇳🇬 Nigeria", text: "I sent $900 to my brother in the UK within minutes — real money, real FX, and a proper KYC process. The platform respects you.", role: "Entrepreneur — Lagos" },
];

const FAQ = [
  { q: "Is Secure Capitals International licensed and regulated?", a: `Secure Capitals International is built for international clients and operates under strict global compliance standards. All accounts pass KYC/AML checks and deposits are protected. Questions? Email securecapitalsinternational@gmail.com.` },
  { q: "How does international banking work?", a: "Sign up, verify your identity, fund your USD/EUR/GBP/USDT wallet and send or receive money worldwide in minutes. You hold your IBAN, SWIFT and account number — exactly like a traditional bank, but digital." },
  { q: "How fast are loan approvals?", a: "Personal and business loans are reviewed within 24–48 hours. Mortgage and student loans may take slightly longer due to property verification and document review." },
  { q: "Can I hold gold and crypto in the same account?", a: "Yes. Your account holds fiat wallets, gold grams, real estate units, stock shares and crypto assets — all tracked in one dashboard." },
  { q: "What if I lose my password?", a: "Use the forgot-password flow on the login page. An OTP is issued to your account and your new password is set in seconds. For help, email securecapitalsinternational@gmail.com." },
  { q: "Is my money safe?", a: "Every transaction is protected by 256-bit SSL, 2FA and biometric-ready security, plus PCI-DSS compliant processing. Gold Vault storage is insured and verified." },
];

async function loadData() {
  let badgeRows: any[] = [];
  let mktRows: any[] = [];
  try {
    badgeRows = (await db.select().from(trustBadges).where(eq(trustBadges.active, true)).orderBy(asc(trustBadges.order))).slice(0, 5);
  } catch {}
  try {
    mktRows = await db.select().from(marketData);
  } catch {}
  return { badgeRows, mktRows };
}

const HW_STEPS = [
  { title: "Create Account", desc: "Sign up with your email, name and password. Free, in under 2 minutes.", icon: Landmark },
  { title: "Verify KYC", desc: "Upload identity and proof of address. Approved by our compliance team.", icon: ShieldCheck },
  { title: "Fund Account", desc: "Deposit via bank transfer, USDT or international wire — instant confirmation.", icon: Wallet },
  { title: "Bank & Invest", desc: "Borrow, save, buy gold, invest in real estate, stocks, forex or crypto.", icon: Sparkles },
];

export default async function HomePage() {
  const { badgeRows, mktRows } = await loadData();
  const bySymbol = new Map(mktRows.map((r) => [r.symbol, r]));
  const heroStats = [
    { v: "2001", label: "Founded", sub: "24+ Years Trusted" },
    { v: "40+", label: "Countries", sub: "Serving clients worldwide" },
    { v: "256-bit", label: "Encryption", sub: "Secured & compliant" },
    { v: "4.9/5", label: "Rating", sub: "12,000+ verified clients" },
  ];
  const investments = [
    { symbol: "GOLD", title: "Gold Vault", blurb: "Buy and sell grams, stored in insured vault storage.", icon: Gem, color: "#e2c476" },
    { symbol: "AAPL", title: "Stocks", blurb: "AAPL, TSLA, NVDA — buy and sell shares in real time.", icon: LineChart, color: "#22c55e" },
    { symbol: "EURUSD", title: "Forex", blurb: "Institutional-grade currency pairs with tight spreads.", icon: TrendingUp, color: "#60a5fa" },
    { symbol: "BTC", title: "Crypto", blurb: "BTC, ETH and USDT with secure fast settlement.", icon: Coins, color: "#f59e0b" },
  ];

  return (
    <>
      {/* ============ HERO ============ */}
      <section className="hero-bg relative overflow-hidden">
        <div className="hero-glow pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 lg:pt-20 lg:pb-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="fade-up inline-flex items-center gap-2 rounded-full border border-gold-500/35 bg-gold-500/[0.08] px-4 py-1.5 text-[0.66rem] font-bold uppercase tracking-[0.28em] text-gold-300">
                <Award size={12} /> Since 2001 · 24+ Years Trusted
              </p>

              <h1 className="fade-up fade-up-delay-1 font-display mt-6 text-[clamp(2.4rem,6vw,4.2rem)] font-bold leading-[1.04] text-cream-50">
                One Bank For The <span className="text-gold-gradient">Whole World.</span>
              </h1>
              <p className="fade-up fade-up-delay-2 font-display mt-5 text-xl leading-relaxed text-navy-100 lg:text-2xl">
                <span className="text-gold-300">Bank, Save, Borrow &amp; Invest Globally.</span>
              </p>
              <p className="fade-up fade-up-delay-2 mt-5 max-w-xl text-[0.95rem] leading-relaxed text-navy-100">
                {TAGLINE} Founded in 2001, Secure Capitals International gives you multi-currency wallets, insured gold, real estate, stocks, forex and crypto — all in one secure account.
              </p>

              <div className="fade-up fade-up-delay-3 mt-8 flex flex-wrap items-center gap-3">
                <Link href="/signup" className="gold-btn !px-7 !py-3.5 text-[0.95rem]">
                  Open Free Account <ArrowRight size={17} />
                </Link>
                <Link href="/invest" className="navy-btn !px-7 !py-3.5 text-[0.95rem]">Explore Investments</Link>
              </div>

              <div className="fade-up fade-up-delay-3 mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.74rem] font-semibold text-navy-200">
                <span className="flex items-center gap-1.5"><ShieldCheck size={13} className="text-gold-400" /> 256-Bit SSL</span>
                <span className="flex items-center gap-1.5"><Fingerprint size={13} className="text-gold-400" /> 2FA &amp; Biometric</span>
                <span className="flex items-center gap-1.5"><Lock size={13} className="text-gold-400" /> KYC / AML Verified</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 size={13} className="text-gold-400" /> PCI-DSS Payments</span>
              </div>
            </div>

            {/* right: stats */}
            <div className="lg:col-span-5">
              <div className="float-y relative mx-auto max-w-md">
                <div className="pointer-events-none absolute -inset-10 rounded-full bg-gold-500/15 blur-3xl" />
                <div className="relative rounded-3xl border border-gold-500/30 bg-navy-900/70 p-6 shadow-2xl backdrop-blur">
                  <div className="flex items-center gap-4 border-b border-gold-500/20 pb-4">
                    <Logo size={64} />
                    <div>
                      <p className="font-display text-lg font-bold leading-tight text-cream-50">Secure Capitals</p>
                      <p className="text-[0.62rem] uppercase tracking-[0.3em] text-gold-400">International</p>
                    </div>
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    {heroStats.map((s) => (
                      <div key={s.label} className="rounded-2xl border border-navy-600/60 bg-navy-800/40 p-3.5">
                        <p className="font-display text-2xl font-bold text-gold-300">{s.v}</p>
                        <p className="mt-0.5 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-cream-100">{s.label}</p>
                        <p className="mt-1 text-[0.62rem] text-navy-200">{s.sub}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-gold-500/10 py-3 text-[0.72rem] font-bold uppercase tracking-[0.2em] text-gold-300 border border-gold-500/30">
                    <Globe2 size={15} /> 40+ Countries · 24/7 · 99.9% Uptime
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* big stats strip */}
        <div className="relative border-t border-gold-500/20 bg-navy-900/80">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px overflow-hidden px-4 py-0 sm:grid-cols-4 sm:px-6">
            {[
              { n: "24+", l: "Years Trusted", s: "Founded 2001" },
              { n: "$250M+", l: "Assets Secured", s: "Insured vault storage" },
              { n: "12,000+", l: "Clients Globally", s: "Across 40+ countries" },
              { n: "4.9 / 5", l: "Client Rating", s: "Verified feedback" },
            ].map((x) => (
              <div key={x.l} className="border-r border-b border-navy-700/50 px-4 py-5 text-center sm:border-b-0 lg:px-6">
                <p className="font-display text-3xl font-bold text-gold-300">{x.n}</p>
                <p className="mt-1 text-[0.68rem] font-bold uppercase tracking-[0.22em] text-cream-100">{x.l}</p>
                <p className="mt-1 text-[0.68rem] text-navy-200">{x.s}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ TRUST BAR ============ */}
      <section className="border-b border-navy-700/60 bg-cream-50 py-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-4 px-4 sm:px-6">
          {badgeRows.map((b) => (
            <div key={b.id} className="flex items-center gap-2.5 text-navy-900">
              <BadgeIcon name={b.icon} size={18} className="text-gold-700" />
              <span className="font-display text-sm font-semibold">{b.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ============ ABOUT ============ */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="text-gold-600 text-[0.68rem] font-bold uppercase tracking-[0.3em]">About Us</span>
            <h2 className="font-display mt-4 text-4xl font-bold leading-[1.1] text-cream-50 lg:text-[2.9rem]">
              24 Years Built On One Promise: <span className="text-gold-gradient">Your Money. Our Backing.</span>
            </h2>
            <p className="mt-6 text-[0.98rem] leading-relaxed text-navy-100">
              Founded in 2001, Secure Capitals International was built on one promise: <span className="text-gold-300">Your money should be secure, your growth should be global.</span> For over 24 years, we have helped individuals, families and businesses across 40+ countries to bank, save, borrow and invest with confidence.
            </p>
            <p className="mt-4 text-[0.98rem] leading-relaxed text-navy-100">
              No jargon. No fake dashboards. Real banking, real loan decisions, insured gold, real property units — and a single account number in every currency you hold.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/contact" className="navy-btn !py-2.5 text-sm"><Mail size={15} /> Contact Us</Link>
              <Link href="/signup" className="gold-btn !py-2.5 text-sm">Get Started Free</Link>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] bg-gold-500/10 blur-2xl" />
            <div className="relative grid grid-cols-2 gap-4">
              {[
                { icon: Globe2, big: "40+", small: "Countries Served" },
                { icon: Lock, big: "256-bit", small: "SSL Encryption" },
                { icon: Award, big: "24+", small: "Years Trusted" },
                { icon: CheckCircle2, big: "99.9%", small: "Uptime" },
              ].map((x) => (
                <div key={x.small} className="rounded-2xl border border-gold-500/25 bg-navy-900/70 p-5">
                  <x.icon size={22} className="text-gold-400" />
                  <p className="font-display mt-3 text-3xl font-bold text-cream-50">{x.big}</p>
                  <p className="mt-1 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-navy-200">{x.small}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ FEATURES ============ */}
      <section className="border-y border-navy-700/60 bg-navy-900/40 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-[0.68rem] font-bold uppercase tracking-[0.3em] text-gold-400">Platform</span>
            <h2 className="font-display mt-3 text-3xl font-bold text-cream-50 lg:text-4xl">Everything On One Platform</h2>
            <p className="mt-3 text-sm text-navy-100">From a business loan to fractional real estate — one dashboard, one identity, one phone number.</p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <Link key={f.title} href={f.href} className="group rounded-2xl border border-navy-600/60 bg-navy-900/70 p-5 transition-all hover:border-gold-500/50 hover:shadow-[0_20px_40px_-20px_rgba(201,162,39,0.4)]">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-gold-500/15 text-gold-400"><f.icon size={20} /></div>
                <h3 className="font-display mt-4 text-lg font-semibold text-cream-50">{f.title}</h3>
                <p className="mt-2 text-[0.8rem] leading-relaxed text-navy-100">{f.desc}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[0.72rem] font-bold uppercase tracking-wider text-gold-400 group-hover:text-gold-300">Open <ChevronRight size={12} /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============ INVESTMENT SHOWCASE ============ */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="text-[0.68rem] font-bold uppercase tracking-[0.3em] text-gold-400">Invest</span>
            <h2 className="font-display mt-3 text-3xl font-bold text-cream-50 lg:text-4xl">Grow Across Asset Classes</h2>
          </div>
          <Link href="/invest" className="ghost-btn !px-5 !py-2.5 text-sm">Explore All Investments <ArrowUpRight size={15} /></Link>
        </div>
        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          {investments.map((it) => {
            const row = bySymbol.get(it.symbol);
            const price = row ? parseFloat(row.price) : null;
            const change = row ? parseFloat(row.change24h) : 0;
            const spark = price ? sparkline(it.symbol, 26, price) : [];
            return (
              <Link key={it.symbol} href="/invest" className="group rounded-2xl border border-navy-600/60 bg-navy-900/70 p-6 transition-all hover:border-gold-500/50">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="grid h-12 w-12 place-items-center rounded-xl" style={{ background: `${it.color}1f`, color: it.color }}>
                      <it.icon size={22} />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-cream-50">{it.title}</h3>
                      <p className="text-[0.72rem] uppercase tracking-wider text-navy-200">{it.symbol}</p>
                    </div>
                  </div>
                  {price !== null && (
                    <div className="text-right">
                      <p className="font-display text-xl font-bold text-cream-50">${fmtNum(price, 2)}</p>
                      <p className={`text-[0.72rem] font-bold ${change >= 0 ? "text-green-400" : "text-red-400"}`}>{change >= 0 ? "+" : ""}{change.toFixed(2)}%</p>
                    </div>
                  )}
                </div>
                {spark.length > 0 && <div className="mt-4"><Sparkline data={spark} stroke={it.color} /></div>}
                <p className="mt-3 text-[0.8rem] text-navy-100">{it.blurb}</p>
              </Link>
            );
          })}
        </div>
        <div className="mt-8 flex items-center justify-center gap-2 text-[0.72rem] text-navy-200">
          <Building2 size={14} className="text-gold-400" />
          <span>Fractional real estate: Dubai Marina, London Shoreditch, Miami Brickell — managed yields, insured.</span>
        </div>
      </section>

      {/* ============ HOW IT WORKS ============ */}
      <section className="border-y border-navy-700/60 bg-navy-900/40 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-[0.68rem] font-bold uppercase tracking-[0.3em] text-gold-400">How It Works</span>
            <h2 className="font-display mt-3 text-3xl font-bold text-cream-50 lg:text-4xl">Four Steps. One Account.</h2>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HW_STEPS.map((s, i) => (
              <div key={s.title} className="relative rounded-2xl border border-gold-500/25 bg-navy-950/70 p-6">
                <span className="font-display text-5xl font-bold text-gold-500/25">{`0${i + 1}`}</span>
                <s.icon size={22} className="mt-3 text-gold-400" />
                <h3 className="font-display mt-3 text-lg font-semibold text-cream-50">{s.title}</h3>
                <p className="mt-2 text-[0.82rem] leading-relaxed text-navy-100">{s.desc}</p>
                {i < 3 && <span className="absolute -right-3 top-1/2 hidden -translate-y-1/2 text-gold-500/50 lg:block font-display text-2xl">→</span>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ TESTIMONIALS ============ */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-[0.68rem] font-bold uppercase tracking-[0.3em] text-gold-400">Clients</span>
          <h2 className="font-display mt-3 text-3xl font-bold text-cream-50 lg:text-4xl">4.9/5 — Verified Clients</h2>
          <p className="mt-3 text-sm text-navy-100">12,000+ verified reviews from 40+ countries.</p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="rounded-2xl border border-navy-600/60 bg-navy-900/70 p-6">
              <Quote size={22} className="text-gold-500/70" />
              <div className="mt-2 flex gap-1">
                {[...Array(5)].map((_, i) => <Star key={i} size={13} className="fill-gold-400 text-gold-400" />)}
              </div>
              <blockquote className="mt-3 text-[0.88rem] leading-relaxed text-cream-100">“{t.text}”</blockquote>
              <figcaption className="mt-4 flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-gold-500/20 font-bold text-gold-300">{t.name.split(" ").map((p) => p[0]).join("")}</span>
                <div>
                  <p className="text-sm font-bold text-cream-50">{t.name}</p>
                  <p className="text-[0.72rem] text-navy-200">{t.country}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-[0.68rem] font-semibold text-green-400"><BadgeCheck size={11} /> Verified Client · {t.role}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ============ FAQ ============ */}
      <section id="faq" className="border-y border-navy-700/60 bg-navy-900/40 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-[0.68rem] font-bold uppercase tracking-[0.3em] text-gold-400">FAQ</span>
            <h2 className="font-display mt-3 text-3xl font-bold text-cream-50">Answers That Matter</h2>
          </div>
          <div className="mt-8">
            <Faq items={FAQ} />
          </div>
        </div>
      </section>

      {/* ============ CTA + CONTACT ============ */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="rounded-3xl border border-gold-500/30 bg-gradient-to-br from-navy-800 via-navy-900 to-navy-950 p-8 text-center shadow-2xl lg:p-14">
          <div className="mx-auto max-w-3xl">
            <Logo size={84} />
            <h2 className="font-display mt-6 text-3xl font-bold text-cream-50 lg:text-5xl">Secure Your Future.<br /><span className="text-gold-gradient">Grow Your Capital. Anywhere In The World.</span></h2>
            <p className="mx-auto mt-5 max-w-xl text-[0.95rem] leading-relaxed text-navy-100">
              The official channel for everything Secure Capitals International is our email. Reach us directly — we reply within hours.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a href={`mailto:${ADMIN_EMAIL}`} className="gold-btn !px-7 !py-3.5"><Mail size={17} /> Email Us</a>
              <Link href="/signup" className="navy-btn !px-7 !py-3.5">Open Free Account</Link>
            </div>
            <p className="mt-5 text-[0.72rem] uppercase tracking-[0.24em] text-navy-200">{BRAND} · SINCE 2001</p>
          </div>
        </div>
      </section>
    </>
  );
}
