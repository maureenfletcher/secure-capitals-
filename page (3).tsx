import { ShieldCheck, Mail } from "lucide-react";
import { ADMIN_EMAIL, BRAND } from "@/lib/config";

export default function CookiePolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <span className="text-[0.68rem] font-bold uppercase tracking-[0.3em] text-gold-400">
          Security &amp; Sessions
        </span>
        <h1 className="font-display mt-2 text-3xl font-bold text-cream-50 sm:text-4xl">
          Cookie Policy
        </h1>
        <p className="mt-2 text-xs text-navy-200">Session Tokens &amp; Security State Management</p>
      </div>

      <div className="navy-card mt-10 space-y-6 p-8 text-sm leading-relaxed text-navy-100">
        <section>
          <h2 className="font-display text-xl font-bold text-cream-50">Essential Session Cookies</h2>
          <p className="mt-2">
            Secure Capitals International uses strictly necessary cookies (`sc_session`) designed to protect your logged-in session, maintain multi-currency wallet state, and prevent Cross-Site Request Forgery (CSRF).
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-cream-50">No Third-Party Advertising Cookies</h2>
          <p className="mt-2">
            We do not sell advertising space or allow third-party behavioral tracking cookies on our banking or trading platform. Your navigation data is never sold or rented to external marketing brokers.
          </p>
        </section>

        <section className="border-t border-navy-700/60 pt-6">
          <p className="text-xs text-navy-300">
            For questions regarding cookie security or data privacy, contact:{" "}
            <a href={`mailto:${ADMIN_EMAIL}`} className="font-bold text-gold-300 underline underline-offset-2">
              {ADMIN_EMAIL}
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
