import { NextResponse } from "next/server";
import { db } from "@/db";
import { transactions, wallets, notifications, users } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { adminGuard, adminErr } from "@/lib/admin";
import { fmtMoney } from "@/lib/utils";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;

  try {
    const { id } = await params;
    const tid = parseInt(id, 10);
    const body = await req.json();
    const { action } = body ?? {};

    const [tx] = await db.select().from(transactions).where(eq(transactions.id, tid)).limit(1);
    if (!tx) return NextResponse.json({ ok: false, error: "Transaction not found" }, { status: 404 });
    if (tx.status !== "pending") return NextResponse.json({ ok: false, error: "Transaction is already processed" }, { status: 400 });

    const [user] = await db.select().from(users).where(eq(users.id, tx.userId)).limit(1);

    if (action === "approve") {
      if (tx.type === "deposit") {
        // credit wallet
        let [w] = await db.select().from(wallets).where(and(eq(wallets.userId, tx.userId), eq(wallets.currency, tx.currency))).limit(1);
        const amt = Math.abs(parseFloat(tx.amount));
        if (!w) {
          const [newW] = await db.insert(wallets).values({ userId: tx.userId, currency: tx.currency, balance: String(amt) }).returning();
          w = newW;
        } else {
          await db.update(wallets).set({ balance: String(parseFloat(w.balance) + amt), updatedAt: new Date() }).where(eq(wallets.id, w.id));
        }
        await db.update(transactions).set({ status: "completed" }).where(eq(transactions.id, tx.id));
        await db.insert(notifications).values({
          userId: tx.userId, title: "Deposit approved",
          message: `${fmtMoney(amt, tx.currency)} credited to your wallet.`, type: "success",
        });
        return NextResponse.json({ ok: true, message: "Deposit approved" });
      }

      if (tx.type === "withdrawal") {
        const amt = Math.abs(parseFloat(tx.amount));
        const [w] = await db.select().from(wallets).where(and(eq(wallets.userId, tx.userId), eq(wallets.currency, tx.currency))).limit(1);
        if (!w || parseFloat(w.balance) < amt) {
          return NextResponse.json({ ok: false, error: "User has insufficient funds to complete this withdrawal" }, { status: 400 });
        }
        await db.update(wallets).set({ balance: String(parseFloat(w.balance) - amt), updatedAt: new Date() }).where(eq(wallets.id, w.id));
        await db.update(transactions).set({ status: "completed" }).where(eq(transactions.id, tx.id));
        await db.insert(notifications).values({
          userId: tx.userId, title: "Withdrawal approved",
          message: `${fmtMoney(amt, tx.currency)} sent out of your wallet.`, type: "success",
        });
        return NextResponse.json({ ok: true, message: "Withdrawal approved" });
      }

      return NextResponse.json({ ok: false, error: "Unknown transaction type for approval" }, { status: 400 });
    }

    if (action === "reject") {
      await db.update(transactions).set({ status: "rejected" }).where(eq(transactions.id, tx.id));
      await db.insert(notifications).values({
        userId: tx.userId, title: "Request rejected",
        message: `Your ${tx.type} request for ${fmtMoney(Math.abs(parseFloat(tx.amount)), tx.currency)} was rejected. Contact securecapitalsinternational@gmail.com.`, type: "warning",
      });
      return NextResponse.json({ ok: true, message: "Request rejected" });
    }

    return NextResponse.json({ ok: false, error: "Unknown action" }, { status: 400 });
  } catch (e) {
    return adminErr(e);
  }
}
