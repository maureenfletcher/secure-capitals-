import { ShieldCheck, Mail } from "lucide-react";
import { ADMIN_EMAIL, BRAND } from "@/lib/config";

export default function AmlKycPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <span className="text-[0.68rem] font-bold uppercase tracking-[0.3em] text-gold-400">
          Compliance Standards
        </span>
        <h1 className="font-display mt-2 text-3xl font-bold text-cream-50 sm:text-4xl">
          AML &amp; KYC Compliance Policy
        </h1>
        <p className="mt-2 text-xs text-navy-200">Global Financial Crimes Prevention &amp; Identity Verification</p>
      </div>

      <div className="navy-card mt-10 space-y-6 p-8 text-sm leading-relaxed text-navy-100">
        <section>
          <h2 className="font-display text-xl font-bold text-cream-50">Our Commitment to Compliance</h2>
          <p className="mt-2">
            Secure Capitals International adheres strictly to global Anti-Money Laundering (AML), Counter-Terrorist Financing (CTF), and Know Your Customer (KYC) principles. We enforce automated screening against international sanctions lists (OFAC, UN, EU, UK) and Politically Exposed Persons (PEP) registries.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-cream-50">Customer Due Diligence (CDD)</h2>
          <p className="mt-2">
            Before executing cross-border wire transfers, loan disbursements, or high-volume investments, users must complete tiered verification:
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-navy-200">
            <li>Government-Issued Photo ID (Passport, National Identity Card, Driver's License)</li>
            <li>Proof of Residential Address (Utility Bill or Bank Statement issued within 90 days)</li>
            <li>Biometric liveness verification selfie (when requested by compliance officers)</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-cream-50">Suspicious Activity Monitoring</h2>
          <p className="mt-2">
            Our automated risk monitoring engines detect anomalous transaction velocity, structured payments, and unusual withdrawal destinations. Accounts flagged for suspicious activity are temporarily held pending compliance review.
          </p>
        </section>

        <section className="border-t border-navy-700/60 pt-6">
          <p className="text-xs text-navy-300">
            Compliance inquiries and document verification questions should be directed solely to:{" "}
            <a href={`mailto:${ADMIN_EMAIL}`} className="font-bold text-gold-300 underline underline-offset-2">
              {ADMIN_EMAIL}
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
