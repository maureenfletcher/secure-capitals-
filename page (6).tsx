"use client";

import { useEffect, useState } from "react";
import {
  Gem, Building2, LineChart, TrendingUp, Coins, ShieldCheck, ArrowUpRight,
  ArrowDownRight, CheckCircle2, AlertTriangle, Sparkles, Plus, Minus, ArrowRight
} from "lucide-react";
import { Input, Select, Field, GoldButton, NavyButton, Badge, Spinner, EmptyState } from "@/components/ui";
import { Sparkline } from "@/components/Charts";
import { fmtMoney, fmtNum, pct } from "@/lib/utils";
import { ADMIN_EMAIL } from "@/lib/config";

const CATEGORIES = [
  { id: "gold", name: "Gold & Precious Metals", icon: Gem },
  { id: "real_estate", name: "Fractional Real Estate", icon: Building2 },
  { id: "stock", name: "Equities & Stocks", icon: LineChart },
  { id: "forex", name: "Foreign Exchange", icon: TrendingUp },
  { id: "crypto", name: "Digital Currencies", icon: Coins },
];

export default function InvestPage() {
  const [activeTab, setActiveTab] = useState("gold");
  const [market, setMarket] = useState<any[]>([]);
  const [realEstate, setRealEstate] = useState<any[]>([]);
  const [userInvestments, setUserInvestments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  // Trade modal / drawer
  const [tradeAsset, setTradeAsset] = useState<any | null>(null);
  const [tradeKind, setTradeKind] = useState("gold");
  const [tradeSide, setTradeSide] = useState<"buy" | "sell">("buy");
  const [tradeQty, setTradeQty] = useState("1");
  const [tradeLoading, setTradeLoading] = useState(false);

  // Real estate purchase
  const [reUnits, setReUnits] = useState("1");
  const [reLoading, setReLoading] = useState(false);
  const [selectedListing, setSelectedListing] = useState<any | null>(null);

  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(""), 3500);
  };

  const loadData = async () => {
    try {
      const [mRes, reRes, dashRes] = await Promise.all([
        fetch("/api/market").then((r) => r.json()),
        fetch("/api/invest/realestate").then((r) => r.json()),
        fetch("/api/dashboard").then((r) => r.json()),
      ]);
      if (mRes?.ok) setMarket(mRes.rows ?? []);
      if (reRes?.ok) setRealEstate(reRes.listings ?? []);
      if (dashRes?.ok) setUserInvestments(dashRes.investments ?? []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 10000);
    return () => clearInterval(interval);
  }, []);

  const getMarketItem = (sym: string) => market.find((m) => m.symbol === sym);

  async function handleTrade(e: React.FormEvent) {
    e.preventDefault();
    if (!tradeAsset) return;
    setTradeLoading(true);
    try {
      const r = await fetch("/api/invest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: tradeKind,
          asset: tradeAsset.symbol,
          side: tradeSide,
          qty: parseFloat(tradeQty),
        }),
      });
      const d = await r.json();
      if (d?.ok) {
        flash(d.message);
        setTradeAsset(null);
        setTradeQty("1");
        loadData();
      } else {
        flash(d?.error || "Trade failed");
      }
    } catch {
      flash("Error executing trade");
    } finally {
      setTradeLoading(false);
    }
  }

  async function handleBuyRealEstate(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedListing) return;
    setReLoading(true);
    try {
      const r = await fetch("/api/invest/realestate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: selectedListing.id,
          units: parseInt(reUnits, 10),
        }),
      });
      const d = await r.json();
      if (d?.ok) {
        flash(d.message);
        setSelectedListing(null);
        setReUnits("1");
        loadData();
      } else {
        flash(d?.error || "Investment failed");
      }
    } catch {
      flash("Error completing purchase");
    } finally {
      setReLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full border border-gold-500/50 bg-navy-900 px-5 py-2.5 text-sm font-semibold text-gold-200 shadow-2xl">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="text-center">
        <span className="text-[0.68rem] font-bold uppercase tracking-[0.3em] text-gold-400">
          Multi-Asset Portfolio
        </span>
        <h1 className="font-display mt-3 text-4xl font-bold text-cream-50 lg:text-5xl">
          Global Investments. <span className="text-gold-gradient">Insured &amp; Verified.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-[0.95rem] leading-relaxed text-navy-100">
          Gold vault with physical allocated storage, fractional prime real estate, blue-chip stocks, forex and major cryptocurrencies.
        </p>

        {/* Trust Badges */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[0.74rem] font-semibold text-navy-200">
          <span className="flex items-center gap-1.5"><ShieldCheck size={14} className="text-gold-400" /> Since 2001 - 24+ Years</span>
          <span className="flex items-center gap-1.5"><Gem size={14} className="text-gold-400" /> Secure Gold Vault - Insured Storage</span>
          <span className="flex items-center gap-1.5"><Building2 size={14} className="text-gold-400" /> Fractional Real Estate Deeds</span>
          <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-gold-400" /> Instant Settlement</span>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="mt-10 flex flex-wrap justify-center gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveTab(c.id)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === c.id
                ? "bg-gold-500 text-navy-950 shadow-lg"
                : "border border-navy-700/80 bg-navy-900/60 text-navy-200 hover:border-gold-500/40 hover:text-cream-100"
            }`}
          >
            <c.icon size={15} /> {c.name}
          </button>
        ))}
      </div>

      {/* Tab 1: GOLD & METALS */}
      {activeTab === "gold" && (
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {["GOLD", "XAG"].map((sym) => {
            const it = getMarketItem(sym);
            if (!it) return null;
            const isGold = sym === "GOLD";
            return (
              <div key={sym} className="navy-card p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gold-500/20 text-gold-400">
                      <Gem size={24} />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold text-cream-50">{it.name}</h3>
                      <p className="text-xs uppercase tracking-wider text-navy-200">
                        {isGold ? "999.9 Fine 24K Physical Allocated" : "Fine Investment Silver"}
                      </p>
                    </div>
                  </div>
                  <Badge tone={it.change24h >= 0 ? "green" : "red"}>
                    {it.change24h >= 0 ? "+" : ""}{it.change24h}%
                  </Badge>
                </div>

                <div className="mt-6 flex items-baseline justify-between border-b border-navy-700/60 pb-4">
                  <span className="text-xs text-navy-200">Price per Gram</span>
                  <span className="font-display text-3xl font-bold text-gold-300">
                    ${fmtNum(it.price, 2)}
                  </span>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-navy-100">
                  {isGold
                    ? "Stored in our insured high-security vault. You own physical grams with verifiable certificate of storage. Buy or sell instantly 24/7."
                    : "Pure investment-grade physical silver stored in insured custodial facilities with real-time liquidity."}
                </p>

                <div className="mt-6 flex gap-3">
                  <GoldButton
                    className="flex-1 !py-2.5"
                    onClick={() => {
                      setTradeAsset(it);
                      setTradeKind("gold");
                      setTradeSide("buy");
                    }}
                  >
                    Buy {sym} Grams
                  </GoldButton>
                  <NavyButton
                    className="flex-1 !py-2.5"
                    onClick={() => {
                      setTradeAsset(it);
                      setTradeKind("gold");
                      setTradeSide("sell");
                    }}
                  >
                    Sell Grams
                  </NavyButton>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 2: FRACTIONAL REAL ESTATE */}
      {activeTab === "real_estate" && (
        <div className="mt-10">
          <div className="grid gap-6 md:grid-cols-3">
            {realEstate.map((re) => (
              <div key={re.id} className="navy-card p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="badge badge-gold">{re.country}</span>
                    <span className="text-xs font-bold text-green-400">{re.yieldRate}% APY Yield</span>
                  </div>
                  <h3 className="font-display mt-3 text-xl font-bold text-cream-50">{re.title}</h3>
                  <p className="text-xs text-navy-200">{re.location}</p>
                  <p className="mt-3 text-xs leading-relaxed text-navy-100">{re.description}</p>
                </div>

                <div className="mt-6 border-t border-navy-700/60 pt-4">
                  <div className="flex justify-between text-xs text-navy-200">
                    <span>Valuation:</span>
                    <span className="font-bold text-cream-100">${fmtNum(re.price, 0)}</span>
                  </div>
                  <div className="mt-1 flex justify-between text-xs text-navy-200">
                    <span>Fractional Unit Price:</span>
                    <span className="font-mono font-bold text-gold-300">${fmtNum(re.unitPrice, 0)}</span>
                  </div>

                  <GoldButton
                    className="mt-4 w-full !py-2.5 !text-xs"
                    onClick={() => setSelectedListing(re)}
                  >
                    Invest in Fractional Units
                  </GoldButton>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: STOCKS */}
      {activeTab === "stock" && (
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {["AAPL", "TSLA", "NVDA"].map((sym) => {
            const it = getMarketItem(sym);
            if (!it) return null;
            return (
              <div key={sym} className="navy-card p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display text-xl font-bold text-cream-50">{it.symbol}</h3>
                    <p className="text-xs text-navy-200">{it.name}</p>
                  </div>
                  <Badge tone={it.change24h >= 0 ? "green" : "red"}>
                    {it.change24h >= 0 ? "+" : ""}{it.change24h}%
                  </Badge>
                </div>

                <p className="font-display mt-4 text-3xl font-bold text-cream-50">
                  ${fmtNum(it.price, 2)}
                </p>

                <div className="mt-6 flex gap-2">
                  <GoldButton
                    className="flex-1 !py-2 !text-xs"
                    onClick={() => {
                      setTradeAsset(it);
                      setTradeKind("stock");
                      setTradeSide("buy");
                    }}
                  >
                    Buy Shares
                  </GoldButton>
                  <NavyButton
                    className="flex-1 !py-2 !text-xs"
                    onClick={() => {
                      setTradeAsset(it);
                      setTradeKind("stock");
                      setTradeSide("sell");
                    }}
                  >
                    Sell Shares
                  </NavyButton>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 4: FOREX */}
      {activeTab === "forex" && (
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {["EURUSD", "GBPUSD"].map((sym) => {
            const it = getMarketItem(sym);
            if (!it) return null;
            return (
              <div key={sym} className="navy-card p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display text-xl font-bold text-cream-50">{it.symbol}</h3>
                    <p className="text-xs text-navy-200">{it.name}</p>
                  </div>
                  <Badge tone={it.change24h >= 0 ? "green" : "red"}>
                    {it.change24h >= 0 ? "+" : ""}{it.change24h}%
                  </Badge>
                </div>

                <p className="font-mono mt-4 text-3xl font-bold text-gold-300">
                  {fmtNum(it.price, 4)}
                </p>

                <div className="mt-6 flex gap-2">
                  <GoldButton
                    className="flex-1 !py-2.5 !text-xs"
                    onClick={() => {
                      setTradeAsset(it);
                      setTradeKind("forex");
                      setTradeSide("buy");
                    }}
                  >
                    Buy Long
                  </GoldButton>
                  <NavyButton
                    className="flex-1 !py-2.5 !text-xs"
                    onClick={() => {
                      setTradeAsset(it);
                      setTradeKind("forex");
                      setTradeSide("sell");
                    }}
                  >
                    Sell Short
                  </NavyButton>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 5: CRYPTO */}
      {activeTab === "crypto" && (
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {["BTC", "ETH", "USDT"].map((sym) => {
            const it = getMarketItem(sym);
            if (!it) return null;
            return (
              <div key={sym} className="navy-card p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display text-xl font-bold text-cream-50">{it.symbol}</h3>
                    <p className="text-xs text-navy-200">{it.name}</p>
                  </div>
                  <Badge tone={it.change24h >= 0 ? "green" : "red"}>
                    {it.change24h >= 0 ? "+" : ""}{it.change24h}%
                  </Badge>
                </div>

                <p className="font-display mt-4 text-3xl font-bold text-cream-50">
                  ${fmtNum(it.price, it.price < 10 ? 4 : 2)}
                </p>

                <div className="mt-6 flex gap-2">
                  <GoldButton
                    className="flex-1 !py-2 !text-xs"
                    onClick={() => {
                      setTradeAsset(it);
                      setTradeKind("crypto");
                      setTradeSide("buy");
                    }}
                  >
                    Buy {sym}
                  </GoldButton>
                  <NavyButton
                    className="flex-1 !py-2 !text-xs"
                    onClick={() => {
                      setTradeAsset(it);
                      setTradeKind("crypto");
                      setTradeSide("sell");
                    }}
                  >
                    Sell {sym}
                  </NavyButton>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Trade Modal */}
      {tradeAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form onSubmit={handleTrade} className="navy-card w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-navy-700/60 pb-3">
              <div>
                <h3 className="font-display text-lg font-bold text-cream-50">
                  {tradeSide.toUpperCase()} {tradeAsset.symbol}
                </h3>
                <p className="text-xs text-navy-200">{tradeAsset.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setTradeAsset(null)}
                className="text-navy-300 hover:text-cream-100"
              >
                ✕
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTradeSide("buy")}
                className={`flex-1 rounded-xl py-2 text-xs font-bold uppercase tracking-wider ${
                  tradeSide === "buy" ? "bg-green-600 text-white" : "bg-navy-800 text-navy-300"
                }`}
              >
                Buy (Long)
              </button>
              <button
                type="button"
                onClick={() => setTradeSide("sell")}
                className={`flex-1 rounded-xl py-2 text-xs font-bold uppercase tracking-wider ${
                  tradeSide === "sell" ? "bg-red-600 text-white" : "bg-navy-800 text-navy-300"
                }`}
              >
                Sell (Exit)
              </button>
            </div>

            <Field label={tradeKind === "gold" ? "Quantity (Grams)" : "Quantity (Units / Shares)"}>
              <Input
                type="number"
                step="any"
                min="0.0001"
                value={tradeQty}
                onChange={(e) => setTradeQty(e.target.value)}
                required
              />
            </Field>

            <div className="rounded-xl border border-navy-700/60 bg-navy-950/70 p-3 text-xs space-y-1.5">
              <div className="flex justify-between text-navy-200">
                <span>Current Price:</span>
                <span className="font-mono text-cream-100">${fmtNum(tradeAsset.price, 2)}</span>
              </div>
              <div className="flex justify-between font-bold text-gold-300 border-t border-navy-800/80 pt-1.5">
                <span>Estimated Value:</span>
                <span className="font-mono">
                  ${fmtNum((parseFloat(tradeQty) || 0) * tradeAsset.price, 2)} USD
                </span>
              </div>
            </div>

            <GoldButton type="submit" disabled={tradeLoading} className="w-full !py-3">
              {tradeLoading ? <Spinner size={16} /> : `Confirm ${tradeSide.toUpperCase()}`}
            </GoldButton>
          </form>
        </div>
      )}

      {/* Real Estate Modal */}
      {selectedListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form onSubmit={handleBuyRealEstate} className="navy-card w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-navy-700/60 pb-3">
              <div>
                <h3 className="font-display text-lg font-bold text-cream-50">{selectedListing.title}</h3>
                <p className="text-xs text-navy-200">{selectedListing.location}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedListing(null)}
                className="text-navy-300 hover:text-cream-100"
              >
                ✕
              </button>
            </div>

            <Field label="Fractional Units to Purchase">
              <Input
                type="number"
                min="1"
                step="1"
                value={reUnits}
                onChange={(e) => setReUnits(e.target.value)}
                required
              />
            </Field>

            <div className="rounded-xl border border-navy-700/60 bg-navy-950/70 p-3 text-xs space-y-1.5">
              <div className="flex justify-between text-navy-200">
                <span>Price per Unit:</span>
                <span className="font-mono text-cream-100">${fmtNum(selectedListing.unitPrice, 0)}</span>
              </div>
              <div className="flex justify-between text-navy-200">
                <span>Target APY:</span>
                <span className="font-bold text-green-400">{selectedListing.yieldRate}%</span>
              </div>
              <div className="flex justify-between font-bold text-gold-300 border-t border-navy-800/80 pt-1.5">
                <span>Total Investment:</span>
                <span className="font-mono">
                  ${fmtNum((parseInt(reUnits, 10) || 0) * selectedListing.unitPrice, 2)} USD
                </span>
              </div>
            </div>

            <GoldButton type="submit" disabled={reLoading} className="w-full !py-3">
              {reLoading ? <Spinner size={16} /> : "Confirm Property Investment"}
            </GoldButton>
          </form>
        </div>
      )}

      {/* Risk Disclosure Strip */}
      <div className="mt-14 rounded-2xl border border-gold-500/20 bg-navy-900/60 p-5 text-center text-xs leading-relaxed text-navy-200">
        <strong className="text-gold-300">Risk Disclosure:</strong> Trading and investing in stocks, forex, cryptocurrency and real estate carries risk of capital loss. Past performance does not guarantee future returns. For assistance, contact our official desk:{" "}
        <a href={`mailto:${ADMIN_EMAIL}`} className="text-gold-400 underline underline-offset-2">
          {ADMIN_EMAIL}
        </a>
      </div>
    </div>
  );
}
