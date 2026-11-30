"use client";

import { useEffect, useState } from "react";
import { Megaphone, Mail, X } from "lucide-react";
import { ADMIN_EMAIL } from "@/lib/config";

type Ann = { id: number; title: string; message: string };

export default function SiteRibbon() {
  const [ann, setAnn] = useState<Ann | null>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    fetch("/api/announcements", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => { if (d?.ok && d.latest) setAnn(d.latest); })
      .catch(() => {});
  }, []);

  if (!ann || hidden) return null;

  return (
    <div className="relative z-30 border-b border-gold-500/25 bg-gradient-to-r from-gold-500/15 via-navy-900 to-gold-500/15">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 px-4 py-2 text-center text-[0.74rem]">
        <Megaphone size={14} className="shrink-0 text-gold-400" />
        <p className="flex-1 text-cream-100">
          <span className="mr-2 font-bold uppercase tracking-wider text-gold-300">{ann.title}</span>
          <span className="text-navy-100">{ann.message}</span>
        </p>
        <a href={`mailto:${ADMIN_EMAIL}`} className="hidden shrink-0 items-center gap-1.5 font-semibold text-gold-300 underline underline-offset-2 hover:text-gold-200 sm:flex">
          <Mail size={12} /> Email Us
        </a>
        <button onClick={() => setHidden(true)} className="shrink-0 rounded-full p-1 text-navy-200 transition-colors hover:text-white" aria-label="Dismiss announcement">
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
