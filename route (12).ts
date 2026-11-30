import { NextResponse } from "next/server";
import { db } from "@/db";
import { marketData } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { adminGuard, adminErr } from "@/lib/admin";

export async function GET() {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;
  try {
    const rows = await db.select().from(marketData).orderBy(asc(marketData.symbol));
    return NextResponse.json({
      ok: true,
      rows: rows.map((r) => ({
        id: r.id, symbol: r.symbol, name: r.name, kind: r.kind, price: parseFloat(r.price), change24h: parseFloat(r.change24h), updatedAt: r.updatedAt,
      })),
    });
  } catch (e) { return adminErr(e); }
}

export async function POST(req: Request) {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;
  try {
    const body = await req.json();
    const action = body?.action;

    if (action === "set_price") {
      const symbol = String(body.symbol ?? "").toUpperCase();
      const price = parseFloat(String(body.price));
      const change = body.change24h !== undefined ? parseFloat(String(body.change24h)) : undefined;
      if (!symbol || !price || price <= 0) return NextResponse.json({ ok: false, error: "Symbol and positive price are required" }, { status: 400 });
      const updates: any = { price: String(price), updatedAt: new Date() };
      if (change !== undefined && !Number.isNaN(change)) updates.change24h = String(change);
      await db.update(marketData).set(updates).where(eq(marketData.symbol, symbol));
      return NextResponse.json({ ok: true, message: `${symbol} updated to ${price}` });
    }

    if (action === "add_pair") {
      const symbol = String(body.symbol ?? "").toUpperCase();
      const name = String(body.name ?? "").trim();
      const kind = String(body.kind ?? "stock").trim();
      const price = parseFloat(String(body.price));
      const change = body.change24h !== undefined ? parseFloat(String(body.change24h)) : 0;
      if (!symbol || !name || !price || price <= 0) return NextResponse.json({ ok: false, error: "Symbol, name and price are required" }, { status: 400 });
      if (["currency", "metal", "stock", "crypto", "forex", "index"].includes(kind) === false) {
        return NextResponse.json({ ok: false, error: "Invalid kind" }, { status: 400 });
      }
      const [existing] = await db.select().from(marketData).where(eq(marketData.symbol, symbol)).limit(1);
      if (existing) return NextResponse.json({ ok: false, error: "Symbol already exists — use Set Price instead" }, { status: 409 });
      await db.insert(marketData).values({ symbol, name, kind, price: String(price), change24h: String(change) });
      return NextResponse.json({ ok: true, message: `${symbol} added` });
    }

    if (action === "delete_pair") {
      const symbol = String(body.symbol ?? "").toUpperCase();
      const protectedSymbols = ["USD", "EUR", "GBP", "USDT", "GOLD", "BTC", "ETH"];
      if (protectedSymbols.includes(symbol)) return NextResponse.json({ ok: false, error: "Core trading pairs cannot be deleted" }, { status: 400 });
      await db.delete(marketData).where(eq(marketData.symbol, symbol));
      return NextResponse.json({ ok: true, message: `${symbol} removed` });
    }

    if (action === "edit_pair") {
      const symbol = String(body.symbol ?? "").toUpperCase();
      const updates: any = { updatedAt: new Date() };
      if (body.name !== undefined) updates.name = String(body.name).slice(0, 60);
      if (body.kind !== undefined && ["currency","metal","stock","crypto","forex","index"].includes(String(body.kind))) updates.kind = String(body.kind);
      if (body.price !== undefined) {
        const p = parseFloat(String(body.price));
        if (p > 0) updates.price = String(p);
      }
      if (body.change24h !== undefined) {
        const c = parseFloat(String(body.change24h));
        if (!Number.isNaN(c)) updates.change24h = String(c);
      }
      await db.update(marketData).set(updates).where(eq(marketData.symbol, symbol));
      return NextResponse.json({ ok: true, message: `${symbol} updated` });
    }

    return NextResponse.json({ ok: false, error: "Unknown action" }, { status: 400 });
  } catch (e) {
    return adminErr(e);
  }
}
