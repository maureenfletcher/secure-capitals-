import { db } from "@/db";
import { marketData } from "@/db/schema";
import { eq } from "drizzle-orm";

export type MarketRow = {
  symbol: string;
  name: string;
  kind: string;
  price: number;
  change24h: number;
  updatedAt: string;
};

export async function getMarket(symbols?: string[]): Promise<MarketRow[]> {
  const rows = await db.select().from(marketData);
  const filtered = symbols ? rows.filter((r) => symbols.includes(r.symbol)) : rows;
  return filtered.map((r) => ({
    symbol: r.symbol,
    name: r.name,
    kind: r.kind,
    price: parseFloat(r.price),
    change24h: parseFloat(r.change24h),
    updatedAt: r.updatedAt.toISOString(),
  }));
}

export async function getMarketBySymbol(symbol: string): Promise<MarketRow | null> {
  const [r] = await db.select().from(marketData).where(eq(marketData.symbol, symbol)).limit(1);
  if (!r) return null;
  return {
    symbol: r.symbol,
    name: r.name,
    kind: r.kind,
    price: parseFloat(r.price),
    change24h: parseFloat(r.change24h),
    updatedAt: r.updatedAt.toISOString(),
  };
}

// Deterministic pseudo-random generator (mulberry32-ish) seeded by symbol
function hashCode(str: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function seededRng(seedStr: string) {
  let s = hashCode(seedStr) || 1;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export type Candle = { t: number; o: number; h: number; l: number; c: number };

export function candleSeries(symbol: string, count: number, endPrice: number, timeframe = "1H"): Candle[] {
  const bucketMinutes = timeframe === "1D" ? 1440 : timeframe === "4H" ? 240 : 60;
  const now = Date.now();
  const start = now - count * bucketMinutes * 60 * 1000;
  const rng = seededRng(`${symbol}:${start}`);
  const candles: Candle[] = [];
  let p = endPrice * (0.78 + rng() * 0.1);
  for (let i = 0; i < count; i++) {
    const t = start + i * bucketMinutes * 60 * 1000;
    const o = p;
    const drift = (rng() - 0.44) * endPrice * 0.022;
    const c = Math.max(endPrice * 0.2, o + drift);
    const h = Math.max(o, c) * (1 + rng() * 0.006);
    const l = Math.min(o, c) * (1 - rng() * 0.006);
    candles.push({ t, o, h, l, c });
    p = c;
  }
  // rescale so final close matches current price
  const scale = endPrice / candles[candles.length - 1].c;
  return candles.map((cd) => ({ ...cd, o: cd.o * scale, h: cd.h * scale, l: cd.l * scale, c: cd.c * scale }));
}

export function sparkline(symbol: string, count = 24, endPrice: number): number[] {
  const rng = seededRng(`${symbol}:spark`);
  const pts: number[] = [];
  let p = endPrice * (0.9 + rng() * 0.05);
  for (let i = 0; i < count; i++) {
    p = Math.max(endPrice * 0.7, p + (rng() - 0.45) * endPrice * 0.02);
    pts.push(p);
  }
  const scale = endPrice / pts[pts.length - 1];
  return pts.map((v) => v * scale);
}
