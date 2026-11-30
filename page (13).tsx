import { ShieldCheck, Lock, Mail } from "lucide-react";
import { ADMIN_EMAIL, BRAND } from "@/lib/config";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <span className="text-[0.68rem] font-bold uppercase tracking-[0.3em] text-gold-400">
          Data Protection
        </span>
        <h1 className="font-display mt-2 text-3xl font-bold text-cream-50 sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-navy-200">256-Bit SSL Encrypted Storage · Verified Standards</p>
      </div>

      <div className="navy-card mt-10 space-y-6 p-8 text-sm leading-relaxed text-navy-100">
        <section>
          <h2 className="font-display text-xl font-bold text-cream-50">Our Commitment</h2>
          <p className="mt-2">
            We protect your data. We only collect what is needed to verify you, secure your account and improve your experience. We never sell your personal data. Your documents are encrypted and stored securely. Contact: <a href={`mailto:${ADMIN_EMAIL}`} className="text-gold-300 underline underline-offset-2">{ADMIN_EMAIL}</a>.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-cream-50">Information We Collect</h2>
          <p className="mt-2">
            To provide cross-border banking, lending, and investment services, we collect:
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-navy-200">
            <li>Identity Information: Full legal name, date of birth, nationality, and government ID scans.</li>
            <li>Contact Information: Primary email address and telephone number.</li>
            <li>Financial Data: Transaction history, wallet balances, loan repayment records, and investment holdings.</li>
            <li>Security Logs: IP addresses, session timestamps, and two-factor authentication event records.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-cream-50">Storage &amp; Encryption Standards</h2>
          <p className="mt-2">
            All customer records and verification files are protected via 256-bit AES encryption at rest and TLS 1.3 encryption in transit. Strict role-based access ensures only authorized compliance personnel review KYC documents.
          </p>
        </section>

        <section className="border-t border-navy-700/60 pt-6">
          <p className="text-xs text-navy-300">
            If you have questions about our data handling, data removal requests, or privacy practices, email:{" "}
            <a href={`mailto:${ADMIN_EMAIL}`} className="font-bold text-gold-300 underline underline-offset-2">
              {ADMIN_EMAIL}
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
