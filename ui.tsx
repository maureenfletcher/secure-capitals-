"use client";

import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionTag({ children, light }: { children: ReactNode; light?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.28em]", light ? "text-gold-300" : "text-gold-500")}>
      <span className="h-px w-8 bg-gold-500/70" />
      {children}
      <span className="h-px w-8 bg-gold-500/70" />
    </span>
  );
}

export function Card({ children, className, hover }: { children: ReactNode; className?: string; hover?: boolean }) {
  return (
    <div className={cn("navy-card p-6", hover && "navy-card-hover", className)}>{children}</div>
  );
}

export function Field({ label, error, children, hint }: { label?: string; error?: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-200">{label}</span>}
      {children}
      {error ? <span className="mt-1.5 block text-xs font-medium text-sentine-red">{error}</span> : hint ? <span className="mt-1.5 block text-xs text-navy-300">{hint}</span> : null}
    </label>
  );
}

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn("input", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn("input min-h-28 resize-y", className)} {...props} />;
}

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn("input", className)} {...props}>
      {children}
    </select>
  );
}

export function Badge({ children, tone = "gold" }: { children: ReactNode; tone?: "gold" | "green" | "red" | "navy" }) {
  const t = { gold: "badge-gold", green: "badge-green", red: "badge-red", navy: "badge-navy" }[tone];
  return <span className={cn("badge", t)}>{children}</span>;
}

export function GoldButton({ children, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={cn("gold-btn", className)} {...props}>
      {children}
    </button>
  );
}

export function NavyButton({ children, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={cn("navy-btn", className)} {...props}>
      {children}
    </button>
  );
}

export function GhostButton({ children, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={cn("ghost-btn", className)} {...props}>
      {children}
    </button>
  );
}

export function LinkButton({ href, children, gold, className }: { href: string; children: ReactNode; gold?: boolean; className?: string }) {
  return (
    <a href={href} className={cn(gold ? "gold-btn" : "ghost-btn", className)}>
      {children}
    </a>
  );
}

export function Spinner({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ animation: "spin 0.9s linear infinite" }}>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </svg>
  );
}

export function Toggle({ checked, onChange, disabled }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-300",
        checked ? "bg-gold-500" : "bg-navy-600",
        disabled && "opacity-50 cursor-not-allowed"
      )}
    >
      <span
        className={cn(
          "inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition-transform duration-300",
          checked ? "translate-x-5.5" : "translate-x-1"
        )}
      />
    </button>
  );
}

export function EmptyState({ icon, title, desc, action }: { icon?: ReactNode; title: string; desc?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-navy-600/70 bg-navy-900/40 px-6 py-14 text-center">
      {icon && <div className="mb-4 text-gold-500">{icon}</div>}
      <h3 className="font-display text-xl text-cream-100">{title}</h3>
      {desc && <p className="mt-2 max-w-sm text-sm text-navy-200">{desc}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function StatBox({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className="stat-card rounded-xl px-4 py-3.5">
      <p className="text-[0.65rem] font-bold uppercase tracking-[0.22em] text-navy-200">{label}</p>
      <p className={cn("font-display mt-1 text-2xl font-bold", accent ? "text-gold-400" : "text-cream-50")}>{value}</p>
      {sub && <p className="mt-0.5 text-[0.68rem] text-navy-200">{sub}</p>}
    </div>
  );
}

export function Tabs({ tabs, active, onChange }: { tabs: { id: string; label: string }[]; active: string; onChange: (id: string) => void }) {
  return (
    <div className="mb-6 flex flex-wrap gap-2">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={cn(
            "rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all",
            active === t.id
              ? "bg-gold-500 text-navy-950 shadow-[0_8px_20px_-8px_rgba(201,162,39,.7)]"
              : "border border-navy-600/70 bg-navy-900/40 text-navy-100 hover:border-gold-500/50 hover:text-gold-300"
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
