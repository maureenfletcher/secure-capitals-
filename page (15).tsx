"use client";

import { useEffect, useState, useMemo } from "react";
import {
  CandlestickChart, TrendingUp, TrendingDown, ShieldCheck, AlertTriangle,
  Star, ChevronDown, CheckCircle2, RefreshCw, X, Play
} from "lucide-react";
import { Input, Select, Field, GoldButton, NavyButton, Badge, Spinner, EmptyState } from "@/components/ui";
import { CandleChart } from "@/components/Charts";
import { fmtMoney, fmtNum } from "@/lib/utils";
import { ADMIN_EMAIL } from "@/lib/config";

const TRADING_PAIRS = ["BTC", "ETH", "GOLD", "AAPL", "NVDA", "TSLA", "EURUSD", "GBPUSD"];

export default function TradingPage() {
  const [symbol, setSymbol] = useState("BTC");
  const [timeframe, setTimeframe] = useState("1H");
  const [marketRow, setMarketRow] = useState<any | null>(null);
  const [candles, setCandles] = useState<any[]>([]);
  const [positions, setPositions] = useState<any[]>([]);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [loadingChart, setLoadingChart] = useState(true);
  const [toast, setToast] = useState("");

  // Order state
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [orderKind, setOrderKind] = useState<"market" | "limit">("market");
  const [qty, setQty] = useState("0.1");
  const [limitPrice, setLimitPrice] = useState("");
  const [leverage, setLeverage] = useState("1");
  const [orderLoading, setOrderLoading] = useState(false);

  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(""), 3500);
  };

  const loadMarket = async () => {
    try {
      const r = await fetch(`/api/market?symbol=${symbol}&candles=1&tf=${timeframe}`);
      const d = await r.json();
      if (d?.ok) {
        setMarketRow(d.row);
        setCandles(d.candles ?? []);
        if (orderKind === "limit" && !limitPrice) {
          setLimitPrice(String(d.row.price));
        }
      }
    } catch {}
    setLoadingChart(false);
  };

  const loadPositions = async () => {
    try {
      const r = await fetch("/api/trading/positions");
      const d = await r.json();
      if (d?.ok) setPositions(d.positions ?? []);
    } catch {}
  };

  const loadWatchlist = async () => {
    try {
      const r = await fetch("/api/trading/watchlist");
      const d = await r.json();
      if (d?.ok) setWatchlist(d.watchlist ?? []);
    } catch {}
  };

  useEffect(() => {
    setLoadingChart(true);
    loadMarket();
    loadPositions();
    loadWatchlist();
    const interval = setInterval(loadMarket, 8000);
    return () => clearInterval(interval);
  }, [symbol, timeframe]);

  async function handleOrder(e: React.FormEvent) {
    e.preventDefault();
    setOrderLoading(true);
    try {
      const r = await fetch("/api/trading/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symbol,
          side,
          kind: orderKind,
          qty: parseFloat(qty),
          limitPrice: orderKind === "limit" ? parseFloat(limitPrice) : undefined,
          leverage: parseInt(leverage, 10),
        }),
      });
      const d = await r.json();
      if (d?.ok) {
        flash(d.message || "Order placed successfully!");
        loadPositions();
      } else {
        flash(d?.error || "Order failed. Please log in first.");
      }
    } catch {
      flash("Error submitting order");
    } finally {
      setOrderLoading(false);
    }
  }

  async function handleClosePosition(id: number) {
    try {
      const r = await fetch(`/api/trading/positions/${id}/close`, { method: "POST" });
      const d = await r.json();
      if (d?.ok) {
        flash(d.message);
        loadPositions();
      } else {
        flash(d?.error || "Could not close position");
      }
    } catch {
      flash("Error closing position");
    }
  }

  async function toggleWatchlist(sym: string) {
    try {
      const r = await fetch("/api/trading/watchlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol: sym }),
      });
      const d = await r.json();
      if (d?.ok) {
        if (d.action === "added") setWatchlist((prev) => [...prev, sym]);
        else setWatchlist((prev) => prev.filter((s) => s !== sym));
      }
    } catch {}
  }

  // Simulated live orderbook depth
  const orderBook = useMemo(() => {
    const p = marketRow?.price ?? 100;
    const spread = p * 0.0004;
    const asks = [
      { price: p + spread * 4, size: 1.24 },
      { price: p + spread * 3, size: 0.85 },
      { price: p + spread * 2, size: 2.10 },
      { price: p + spread, size: 1.45 },
    ];
    const bids = [
      { price: p - spread, size: 1.65 },
      { price: p - spread * 2, size: 2.80 },
      { price: p - spread * 3, size: 0.95 },
      { price: p - spread * 4, size: 3.12 },
    ];
    return { asks, bids };
  }, [marketRow]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full border border-gold-500/50 bg-navy-900 px-5 py-2.5 text-sm font-semibold text-gold-200 shadow-2xl">
          {toast}
        </div>
      )}

      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-navy-700/60 pb-5">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="font-display text-2xl font-bold text-cream-50">{symbol}</span>
            <button
              onClick={() => toggleWatchlist(symbol)}
              className={`p-1 ${watchlist.includes(symbol) ? "text-gold-400" : "text-navy-300 hover:text-gold-400"}`}
              title="Toggle Watchlist"
            >
              <Star size={16} fill={watchlist.includes(symbol) ? "currentColor" : "none"} />
            </button>
          </div>

          {marketRow && (
            <div className="flex items-baseline gap-3">
              <span className="font-display text-2xl font-bold text-gold-300">
                ${fmtNum(marketRow.price, marketRow.price < 5 ? 4 : 2)}
              </span>
              <span className={`flex items-center text-xs font-bold ${marketRow.change24h >= 0 ? "text-green-400" : "text-red-400"}`}>
                {marketRow.change24h >= 0 ? "+" : ""}{marketRow.change24h}%
              </span>
            </div>
          )}
        </div>

        {/* Pair selector buttons */}
        <div className="flex flex-wrap gap-1.5">
          {TRADING_PAIRS.map((p) => (
            <button
              key={p}
              onClick={() => setSymbol(p)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                symbol === p
                  ? "bg-gold-500 text-navy-950 shadow"
                  : "bg-navy-800/80 text-navy-200 hover:bg-navy-700 hover:text-cream-50"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Main Trading Layout: Chart + Order Form */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left 8 Cols: Chart & Orderbook */}
        <div className="space-y-6 lg:col-span-8">
          {/* Chart card */}
          <div className="navy-card p-5">
            <div className="flex items-center justify-between border-b border-navy-700/60 pb-3">
              <div className="flex items-center gap-2">
                <CandlestickChart size={18} className="text-gold-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-cream-100">
                  Candlestick Chart ({timeframe})
                </span>
              </div>
              <div className="flex gap-1">
                {["1H", "4H", "1D"].map((tf) => (
                  <button
                    key={tf}
                    onClick={() => setTimeframe(tf)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      timeframe === tf ? "bg-gold-500/20 text-gold-300 border border-gold-500/40" : "text-navy-300 hover:text-cream-100"
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              {loadingChart ? (
                <div className="grid h-72 place-items-center">
                  <Spinner size={32} />
                </div>
              ) : candles.length > 0 ? (
                <CandleChart data={candles} height={320} />
              ) : (
                <div className="grid h-72 place-items-center text-xs text-navy-300">
                  Feed connecting...
                </div>
              )}
            </div>
          </div>

          {/* Orderbook card */}
          <div className="navy-card p-5">
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-cream-100">
              Live Order Book Depth
            </h4>
            <div className="mt-3 grid grid-cols-2 gap-4 text-xs font-mono">
              <div>
                <p className="mb-2 text-[0.68rem] font-bold uppercase tracking-wider text-green-400">Bids (Buy Orders)</p>
                {orderBook.bids.map((b, i) => (
                  <div key={i} className="flex justify-between py-1 border-b border-navy-800/60">
                    <span className="text-green-400">${fmtNum(b.price, 2)}</span>
                    <span className="text-navy-200">{b.size}</span>
                  </div>
                ))}
              </div>
              <div>
                <p className="mb-2 text-[0.68rem] font-bold uppercase tracking-wider text-red-400">Asks (Sell Orders)</p>
                {orderBook.asks.map((a, i) => (
                  <div key={i} className="flex justify-between py-1 border-b border-navy-800/60">
                    <span className="text-red-400">${fmtNum(a.price, 2)}</span>
                    <span className="text-navy-200">{a.size}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Order Entry Card */}
        <div className="lg:col-span-4">
          <form onSubmit={handleOrder} className="navy-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-cream-50">Place Order</h3>
              <Badge tone="gold">Risk Protected</Badge>
            </div>

            {/* Buy / Sell buttons */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSide("buy")}
                className={`rounded-xl py-2.5 text-xs font-bold uppercase tracking-wider transition-all ${
                  side === "buy" ? "bg-green-600 text-white shadow" : "bg-navy-800 text-navy-300"
                }`}
              >
                Buy / Long
              </button>
              <button
                type="button"
                onClick={() => setSide("sell")}
                className={`rounded-xl py-2.5 text-xs font-bold uppercase tracking-wider transition-all ${
                  side === "sell" ? "bg-red-600 text-white shadow" : "bg-navy-800 text-navy-300"
                }`}
              >
                Sell / Short
              </button>
            </div>

            {/* Market / Limit */}
            <div className="flex gap-2 border-b border-navy-700/60 pb-3">
              <button
                type="button"
                onClick={() => setOrderKind("market")}
                className={`text-xs font-semibold ${orderKind === "market" ? "text-gold-400" : "text-navy-300"}`}
              >
                Market Order
              </button>
              <span className="text-navy-600">|</span>
              <button
                type="button"
                onClick={() => setOrderKind("limit")}
                className={`text-xs font-semibold ${orderKind === "limit" ? "text-gold-400" : "text-navy-300"}`}
              >
                Limit Order
              </button>
            </div>

            {orderKind === "limit" && (
              <Field label="Limit Price ($ USD)">
                <Input
                  type="number"
                  step="any"
                  value={limitPrice}
                  onChange={(e) => setLimitPrice(e.target.value)}
                  required
                />
              </Field>
            )}

            <Field label="Amount / Quantity">
              <Input
                type="number"
                step="any"
                min="0.0001"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                required
              />
            </Field>

            <Field label="Leverage Multiplier">
              <Select value={leverage} onChange={(e) => setLeverage(e.target.value)}>
                <option value="1">1x (No Leverage - Spot)</option>
                <option value="2">2x Leverage</option>
                <option value="5">5x Leverage</option>
                <option value="10">10x Leverage</option>
                <option value="20">20x Leverage (Max)</option>
              </Select>
            </Field>

            {/* Calculations breakdown */}
            <div className="rounded-xl border border-navy-700/60 bg-navy-950/70 p-3 text-xs space-y-1.5 font-mono">
              <div className="flex justify-between text-navy-200">
                <span>Asset Price:</span>
                <span className="text-cream-100">${fmtNum(marketRow?.price ?? 0, 2)}</span>
              </div>
              <div className="flex justify-between text-navy-200">
                <span>Required Margin:</span>
                <span className="font-bold text-gold-300">
                  ${fmtNum(((parseFloat(qty) || 0) * (marketRow?.price ?? 0)) / (parseInt(leverage, 10) || 1), 2)} USD
                </span>
              </div>
            </div>

            <GoldButton type="submit" disabled={orderLoading} className="w-full !py-3">
              {orderLoading ? <Spinner size={16} /> : `${side === "buy" ? "Open Long" : "Open Short"} (${leverage}x)`}
            </GoldButton>
          </form>
        </div>
      </div>

      {/* Open Positions Table */}
      <div className="mt-12">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[0.66rem] font-bold uppercase tracking-[0.28em] text-gold-400">
              Active Trades
            </span>
            <h2 className="font-display mt-1 text-2xl font-bold text-cream-50">Open Positions</h2>
          </div>
          <button onClick={loadPositions} className="text-xs font-semibold text-gold-400 hover:text-gold-300">
            Refresh Positions
          </button>
        </div>

        {positions.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              icon={<TrendingUp size={44} />}
              title="No open positions"
              desc="Place an order above to initiate a leveraged or spot position."
            />
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-2xl border border-navy-600/60">
            <table className="data-table w-full">
              <thead className="bg-navy-900/80">
                <tr>
                  <th>Symbol</th>
                  <th>Side</th>
                  <th>Qty</th>
                  <th>Entry Price</th>
                  <th>Mark Price</th>
                  <th>Leverage</th>
                  <th>Margin</th>
                  <th>Unrealized PnL</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody className="bg-navy-900/30">
                {positions.map((p) => (
                  <tr key={p.id}>
                    <td className="font-bold text-cream-50">{p.symbol}</td>
                    <td>
                      <Badge tone={p.side === "long" ? "green" : "red"}>{p.side.toUpperCase()}</Badge>
                    </td>
                    <td className="font-mono">{p.qty}</td>
                    <td className="font-mono">${fmtNum(p.entryPrice, 2)}</td>
                    <td className="font-mono">${fmtNum(p.price, 2)}</td>
                    <td>{p.leverage}x</td>
                    <td className="font-mono">${fmtNum(p.margin, 2)}</td>
                    <td className={`font-mono font-bold ${p.pnl >= 0 ? "text-green-400" : "text-red-400"}`}>
                      {p.pnl >= 0 ? "+" : ""}${fmtNum(p.pnl, 2)}
                    </td>
                    <td className="text-right">
                      <button
                        onClick={() => handleClosePosition(p.id)}
                        className="ghost-btn !py-1 !px-2.5 !text-xs text-red-400 hover:text-red-300"
                      >
                        Close Position
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Risk Disclosure */}
      <div className="mt-12 rounded-2xl border border-gold-500/20 bg-navy-900/60 p-5 text-center text-xs leading-relaxed text-navy-200">
        <strong className="text-gold-300">Risk Disclosure:</strong> Trading in leveraged contracts, foreign exchange, equities and crypto derivatives carries a high level of risk to your capital. You should only trade with money you can afford to lose. Questions? Email our desk:{" "}
        <a href={`mailto:${ADMIN_EMAIL}`} className="text-gold-400 underline underline-offset-2">
          {ADMIN_EMAIL}
        </a>
      </div>
    </div>
  );
}
