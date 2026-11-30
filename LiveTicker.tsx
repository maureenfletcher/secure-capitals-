"use client";

import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { fmtNum } from "@/lib/utils";

type Item = { symbol: string; name: string; price: number; change24h: number; kind: string };

export default function LiveTicker() {
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    let alive = true;
    const load = () => {
      fetch("/api/market", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => {
          if (!alive || !d?.ok || !Array.isArray(d.rows)) return;
          const wanted = ["USD", "EUR", "GBP", "BTC", "ETH", "GOLD", "AAPL", "TSLA", "NVDA", "EURUSD", "GBPUSD", "USDT", "XAG"];
          const rows = d.rows.filter((r: Item) => wanted.includes(r.symbol));
          const order = new Map(wanted.map((s, i) => [s, i]));
          rows.sort((a: Item, b: Item) => (order.get(a.symbol) ?? 99) - (order.get(b.symbol) ?? 99));
          setItems(rows);
        })
        .catch(() => {});
    };
    load();
    const t = setInterval(load, 10000);
    return () => { alive = false; clearInterval(t); };
  }, []);

  if (!items.length) return null;

  const doubled = [...items, ...items];

  return (
    <div className="relative w-full overflow-hidden border-b border-gold-500/20 bg-navy-950">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-navy-950 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-navy-950 to-transparent" />
      <div className="flex w-max animate-marquee gap-8 px-8 py-2.5">
        {doubled.map((it, i) => (
          <span key={it.symbol + i} className="flex items-center gap-2 whitespace-nowrap text-xs font-semibold">
            <span className="text-gold-400">{it.symbol}</span>
            <span className="text-cream-50">
              {it.price >= 1000 ? "$" + fmtNum(it.price, 2) : it.price >= 10 ? "$" + fmtNum(it.price, 2) : "$" + fmtNum(it.price, it.price < 2 ? 4 : 2)}
            </span>
            <span className={`flex items-center gap-0.5 ${it.change24h >= 0 ? "text-green-400" : "text-red-400"}`}>
              {it.change24h >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {it.change24h >= 0 ? "+" : ""}{it.change24h.toFixed(2)}%
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
