"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export default function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number>(0);
  return (
    <div className="mx-auto max-w-3xl space-y-3">
      {items.map((it, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-navy-600/60 bg-navy-900/60">
          <button
            onClick={() => setOpen(open === i ? -1 : i)}
            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[0.95rem] font-semibold text-cream-50"
          >
            {it.q}
            <ChevronDown size={18} className={`shrink-0 text-gold-400 transition-transform duration-300 ${open === i ? "rotate-180" : ""}`} />
          </button>
          {open === i && (
            <div className="px-5 pb-5 text-sm leading-relaxed text-navy-100">{it.a}</div>
          )}
        </div>
      ))}
    </div>
  );
}
