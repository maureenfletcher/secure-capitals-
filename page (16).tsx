import { ShieldCheck, Mail } from "lucide-react";
import { ADMIN_EMAIL, BRAND } from "@/lib/config";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <span className="text-[0.68rem] font-bold uppercase tracking-[0.3em] text-gold-400">
          Legal Agreement
        </span>
        <h1 className="font-display mt-2 text-3xl font-bold text-cream-50 sm:text-4xl">
          Terms of Service
        </h1>
        <p className="mt-2 text-xs text-navy-200">Effective Since 2001 · Last Updated 2026</p>
      </div>

      <div className="navy-card mt-10 space-y-6 p-8 text-sm leading-relaxed text-navy-100">
        <section>
          <h2 className="font-display text-xl font-bold text-cream-50">1. Acceptance of Terms</h2>
          <p className="mt-2">
            By using Secure Capitals International, you agree to our Terms. You must be 18+ and pass KYC verification. All accounts are subject to verification and AML checks. Interest rates, fees and loan terms may change with notice. For any questions, contact <a href={`mailto:${ADMIN_EMAIL}`} className="text-gold-300 underline underline-offset-2">{ADMIN_EMAIL}</a>.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-cream-50">2. Eligibility &amp; Verification</h2>
          <p className="mt-2">
            Accounts are available to individuals and business entities across 40+ supported countries. In compliance with international financial regulations, you must provide valid government-issued identification and residential documentation before engaging in multi-currency transfers, loans, or trading activities.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-cream-50">3. Multi-Currency Accounts &amp; Wallets</h2>
          <p className="mt-2">
            Every user is assigned a unique 10-digit international account number along with designated IBAN and SWIFT identifiers. Funds deposited in USD, EUR, GBP, or USDT are held in segregated reserves.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-cream-50">4. Lending &amp; Credit Facilities</h2>
          <p className="mt-2">
            Loan approval is subject to credit assessment and compliance clearance. Monthly repayment schedules and fixed APR rates are disclosed clearly with zero hidden fees. Approved loan proceeds are disbursed directly to your primary USD account wallet.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-cream-50">5. Physical Gold Vault &amp; Investments</h2>
          <p className="mt-2">
            Gold purchases represent physically allocated grams held in insured custodial vault facilities. Fractional real estate units represent proportionate interests in registered property deed holdings.
          </p>
        </section>

        <section className="border-t border-navy-700/60 pt-6">
          <p className="text-xs text-navy-300">
            For all legal inquiries, official notices, or dispute resolution, contact:{" "}
            <a href={`mailto:${ADMIN_EMAIL}`} className="font-bold text-gold-300 underline underline-offset-2">
              {ADMIN_EMAIL}
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
