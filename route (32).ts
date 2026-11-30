import { NextResponse } from "next/server";
import { db } from "@/db";
import { transactions, wallets, notifications } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { getOrCreateWallet, balanceOf } from "@/lib/wallets";
import { fmtMoney } from "@/lib/utils";

const ALLOWED = ["USD", "EUR", "GBP", "USDT"];

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });
  const rows = await db.select().from(transactions).where(and(eq(transactions.userId, user.id), eq(transactions.type, "bill_payment")))
    .orderBy(desc(transactions.createdAt)).limit(25);
  return NextResponse.json({
    ok: true,
    bills: rows.map((t) => ({ id: t.id, title: t.title, description: t.description, amount: Math.abs(parseFloat(t.amount)), currency: t.currency, createdAt: t.createdAt })),
  });
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });
    const body = await req.json();
    const { biller, amount, currency, reference } = body ?? {};
    const cur = String(currency ?? "USD").toUpperCase();
    if (!ALLOWED.includes(cur)) return NextResponse.json({ ok: false, error: "Invalid currency" }, { status: 400 });
    const amt = parseFloat(String(amount));
    if (!amt || amt <= 0) return NextResponse.json({ ok: false, error: "Amount must be greater than zero" }, { status: 400 });
    if (!biller || String(biller).trim().length < 2) return NextResponse.json({ ok: false, error: "Biller name is required" }, { status: 400 });

    const balance = await balanceOf(user.id, cur);
    if (balance < amt) return NextResponse.json({ ok: false, error: `Insufficient ${cur} balance. You have ${fmtMoney(balance, cur)}.` }, { status: 400 });

    const wal = await getOrCreateWallet(user.id, cur);
    await db.update(wallets).set({ balance: String(balance - amt), updatedAt: new Date() }).where(eq(wallets.id, wal.id));

    await db.insert(transactions).values({
      userId: user.id, walletId: wal.id, type: "bill_payment",
      title: `Bill — ${String(biller).slice(0, 60)}`,
      description: reference ? String(reference).slice(0, 100) : "Bill payment",
      amount: String(-amt), currency: cur, status: "completed", counterparty: String(biller).slice(0, 60),
    });
    await db.insert(notifications).values({
      userId: user.id, title: "Bill paid",
      message: `${fmtMoney(amt, cur)} sent to ${String(biller).slice(0, 60)}${reference ? ` (ref ${String(reference).slice(0, 30)})` : ""}`,
      type: "success",
    });
    return NextResponse.json({ ok: true, message: `Paid ${fmtMoney(amt, cur)} to ${String(biller).slice(0, 60)}` });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Bill payment failed" }, { status: 500 });
  }
}
