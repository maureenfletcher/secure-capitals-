import Link from "next/link";
import { Mail, Menu } from "lucide-react";
import { getSessionUser, isAdmin } from "@/lib/auth";
import { ADMIN_EMAIL } from "@/lib/config";
import Logo from "@/components/Logo";

const NAV = [
  { label: "Home", href: "/" },
  { label: "Loans", href: "/loans" },
  { label: "Savings", href: "/savings" },
  { label: "Investments", href: "/invest" },
  { label: "Trading", href: "/trading" },
  { label: "Contact", href: "/contact" },
];

export default async function Header() {
  let user = null;
  try {
    user = await getSessionUser();
  } catch {
    user = null;
  }
  const admin = isAdmin(user);

  return (
    <header className="sticky top-0 z-40 border-b border-gold-500/20 bg-navy-950/92 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:h-[72px] sm:gap-5 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="Secure Capitals International — Home">
          <Logo size={user ? 44 : 46} showText={false} />
          <span className="hidden flex-col leading-none md:flex">
            <span className="wordmark text-[0.82rem] font-semibold text-cream-50">SECURE CAPITALS</span>
            <span className="wordmark mt-1 text-[0.44rem] tracking-[0.42em] text-gold-500">INTERNATIONAL</span>
            <span className="mt-1.5 text-[0.55rem] uppercase tracking-[0.3em] text-navy-200">Since 2001</span>
          </span>
        </Link>

        <nav className="ml-auto hidden items-center gap-0.5 lg:flex" aria-label="Primary">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-lg px-3 py-2 text-[0.8rem] font-semibold text-cream-100 transition-colors hover:bg-white/5 hover:text-gold-300">
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-4">
          <a
            href={`mailto:${ADMIN_EMAIL}`}
            className="hidden h-10 items-center gap-2 rounded-lg border border-gold-500/30 px-3 text-[0.72rem] font-semibold text-gold-300 transition-colors hover:bg-gold-500/10 xl:flex"
            title="Official email"
          >
            <Mail size={13} />
            {ADMIN_EMAIL}
          </a>

          {user ? (
            <details className="relative">
              <summary className="flex cursor-pointer list-none items-center gap-2.5 rounded-lg border border-navy-600 px-3 py-2 text-sm font-semibold text-cream-100 transition-colors hover:border-gold-500/50">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-gold-500 text-[0.68rem] font-bold text-navy-950">
                  {user.fullName.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
                </span>
                <span className="hidden sm:block">{user.fullName.split(" ")[0]}</span>
              </summary>
              <div className="absolute right-0 top-12 z-50 w-56 overflow-hidden rounded-xl border border-navy-600 bg-navy-900 shadow-2xl">
                <Link href="/dashboard" className="block px-4 py-3 text-sm text-cream-100 hover:bg-white/5 hover:text-gold-300">Dashboard</Link>
                <Link href="/dashboard#history" className="block px-4 py-3 text-sm text-cream-100 hover:bg-white/5 hover:text-gold-300">Transactions</Link>
                <Link href="/trading" className="block px-4 py-3 text-sm text-cream-100 hover:bg-white/5 hover:text-gold-300">Trading</Link>
                <Link href="/invest" className="block px-4 py-3 text-sm text-cream-100 hover:bg-white/5 hover:text-gold-300">Investments</Link>
                {admin && (
                  <Link href="/admin" className="block border-t border-navy-600 px-4 py-3 text-sm font-semibold text-gold-300 hover:bg-white/5">
                    Admin Backend
                  </Link>
                )}
                <Link href="/forgot-password" className="block border-t border-navy-600 px-4 py-3 text-sm text-cream-100 hover:bg-white/5">Password &amp; Security</Link>
                <form method="post" action="/api/auth/logout">
                  <button className="flex w-full items-center px-4 py-3 text-sm text-sentine-red hover:bg-white/5">Log out</button>
                </form>
              </div>
            </details>
          ) : (
            <>
              <Link href="/login" className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-cream-100 transition-colors hover:text-gold-300 sm:block">Login</Link>
              <Link href="/signup" className="gold-btn hidden !px-5 !py-2.5 text-sm sm:inline-flex">Open Free Account</Link>
            </>
          )}

          <details className="lg:hidden">
            <summary className="grid h-10 w-10 place-items-center rounded-lg border border-navy-600 text-cream-100" aria-label="Open menu">
              <Menu size={18} />
            </summary>
            <div className="absolute left-0 right-0 top-[72px] z-50 border-b border-navy-700 bg-navy-950 px-4 pb-5 pt-3">
              <nav className="flex flex-col gap-1" aria-label="Mobile">
                {NAV.map((n) => (
                  <Link key={n.href} href={n.href} className="rounded-lg px-3 py-3 text-sm font-semibold text-cream-100 hover:bg-white/5 hover:text-gold-300">
                    {n.label}
                  </Link>
                ))}
                <a href={`mailto:${ADMIN_EMAIL}`} className="mt-1 flex items-center gap-2 rounded-lg border border-gold-500/30 px-3 py-3 text-sm text-gold-300">
                  <Mail size={15} /> {ADMIN_EMAIL}
                </a>
                {user ? (
                  <Link href="/dashboard" className="gold-btn mt-2 !justify-center">My Dashboard</Link>
                ) : (
                  <Link href="/signup" className="gold-btn mt-2 !justify-center">Open Free Account</Link>
                )}
              </nav>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
