"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { CheckCircle2, X } from "lucide-react";

type PopupMsg = {
  id: number;
  name: string;
  country: string;
  countryName: string;
  flag: string;
  action: string;
  amountText: string;
  timeText: string;
};

type Config = { enabled: boolean; intervalSeconds: number; staySeconds: number };

export default function LivePopups() {
  const pathname = usePathname();
  const [cfg, setCfg] = useState<Config | null>(null);
  const [messages, setMessages] = useState<PopupMsg[]>([]);
  const [current, setCurrent] = useState<PopupMsg | null>(null);
  const [phase, setPhase] = useState<"in" | "out">("in");
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    fetch("/api/popups", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok) {
          setCfg(d.config);
          setMessages(d.messages ?? []);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!cfg || !cfg.enabled || messages.length === 0) return;
    if (pathname?.startsWith("/admin")) return;

    let mounted = true;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const show = () => {
      if (!mounted) return;
      const next = messages[Math.floor(Math.random() * messages.length)];
      setCurrent(next);
      setPhase("in");
      timers.push(setTimeout(() => { if (mounted) setPhase("out"); }, cfg.staySeconds * 1000));
      timers.push(setTimeout(() => { if (mounted) setCurrent(null); }, cfg.staySeconds * 1000 + 450));
      timers.push(setTimeout(show, cfg.intervalSeconds * 1000));
    };

    const first = setTimeout(show, 2500);
    timers.push(first);

    return () => {
      mounted = false;
      timers.forEach(clearTimeout);
    };
  }, [cfg, messages, pathname, cycle]);

  const close = () => {
    setPhase("out");
    setCurrent(null);
    setCycle((c) => c + 1); // restarts the cycle timer with a fresh first-delay
  };

  if (!current) return null;

  const initials = current.name.slice(0, 1).toUpperCase() + (current.name.split(/\s+/)[1]?.slice(0, 1).toUpperCase() ?? "");

  return (
    <div className="pointer-events-none fixed bottom-3 left-3 right-3 z-[60] sm:bottom-5 sm:left-5 sm:right-auto sm:w-[380px]">
      <div
        className={`pointer-events-auto relative flex items-start gap-3 rounded-2xl border border-gold-500/70 bg-white p-3.5 text-navy-900 shadow-[0_20px_60px_-12px_rgba(201,162,39,0.5)] ${
          phase === "in" ? "pop-in" : "pop-out"
        }`}
      >
        <div className="absolute -top-2.5 left-3 flex items-center gap-1.5 rounded-full bg-navy-900 px-2.5 py-1 shadow-md">
          <span className="pulse-dot inline-block h-2 w-2 rounded-full bg-green-400" />
          <span className="text-[0.58rem] font-bold uppercase tracking-[0.18em] text-green-300">Live</span>
        </div>
        <button onClick={close} aria-label="Close notification" className="absolute right-2 top-2 rounded-full p-1 text-navy-600 transition-colors hover:bg-navy-100 hover:text-navy-950">
          <X size={13} />
        </button>

        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-gold-300 to-gold-600 text-sm font-bold text-navy-950">
          {initials}
        </span>

        <div className="min-w-0 flex-1 pr-4">
          <p className="flex flex-wrap items-baseline gap-x-1.5 text-[0.82rem] leading-snug">
            <span className="font-bold text-navy-900">{current.name}</span>
            <span aria-hidden="true">{current.flag}</span>
            <span className="text-[0.72rem] text-navy-600">from {current.country}</span>
          </p>
          <p className="mt-0.5 text-[0.74rem] leading-snug text-navy-800">
            <span className="text-navy-600">{current.action}</span>{" "}
            {current.amountText && <span className="font-bold text-gold-700">{current.amountText}</span>}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-[0.68rem] text-navy-500">
            <CheckCircle2 size={12} className="text-green-600" />
            <span>{current.timeText}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
