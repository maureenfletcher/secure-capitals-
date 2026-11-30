import { AlertTriangle, ShieldCheck, Mail } from "lucide-react";
import { ADMIN_EMAIL, BRAND } from "@/lib/config";

export default function RiskDisclosurePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <span className="text-[0.68rem] font-bold uppercase tracking-[0.3em] text-gold-400">
          Regulatory Disclosure
        </span>
        <h1 className="font-display mt-2 text-3xl font-bold text-cream-50 sm:text-4xl">
          Risk Disclosure Statement
        </h1>
        <p className="mt-2 text-xs text-navy-200">Applicable to all investment, equities, forex &amp; crypto trading</p>
      </div>

      <div className="navy-card mt-10 space-y-6 p-8 text-sm leading-relaxed text-navy-100">
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-amber-200 font-semibold">
          Trading in stocks, forex, crypto involves substantial risk of loss. You could lose some or all of your capital. Past performance is not guarantee of future results. Only invest what you can afford to lose.
        </div>

        <section>
          <h2 className="font-display text-xl font-bold text-cream-50">Market Volatility Risk</h2>
          <p className="mt-2">
            Prices of digital currencies, equities, physical commodities, and foreign exchange pairs are subject to rapid fluctuations influenced by global economic developments, governmental policy shifts, and liquidity variations.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-cream-50">Leverage &amp; Margin Trading Risks</h2>
          <p className="mt-2">
            Trading with leverage magnifies both profits and losses. A small adverse price movement can result in the rapid liquidation of your position and loss of your deposited margin.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-cream-50">Physical Gold &amp; Real Estate Holdings</h2>
          <p className="mt-2">
            Physical commodities and fractional real estate units are long-term asset classes subject to property market cycles, rental yield variations, and physical storage costs.
          </p>
        </section>

        <section className="border-t border-navy-700/60 pt-6">
          <p className="text-xs text-navy-300">
            For questions about our risk parameters or risk limits, contact:{" "}
            <a href={`mailto:${ADMIN_EMAIL}`} className="font-bold text-gold-300 underline underline-offset-2">
              {ADMIN_EMAIL}
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
