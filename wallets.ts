import { db } from "@/db";
import { wallets } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function getWallet(userId: number, currency: string) {
  const [w] = await db.select().from(wallets).where(and(eq(wallets.userId, userId), eq(wallets.currency, currency))).limit(1);
  return w ?? null;
}

export async function getOrCreateWallet(userId: number, currency: string) {
  const existing = await getWallet(userId, currency);
  if (existing) return existing;
  const [w] = await db.insert(wallets).values({ userId, currency, balance: "0" }).returning();
  return w;
}

export async function credit(userId: number, currency: string, amount: number) {
  const w = await getOrCreateWallet(userId, currency);
  await db.update(wallets).set({ balance: String(parseFloat(w.balance) + amount), updatedAt: new Date() }).where(eq(wallets.id, w.id));
  return w;
}

export async function debit(userId: number, currency: string, amount: number) {
  const w = await getWallet(userId, currency);
  if (!w) throw new Error("Wallet not found");
  if (parseFloat(w.balance) < amount) throw new Error("Insufficient funds");
  await db.update(wallets).set({ balance: String(parseFloat(w.balance) - amount), updatedAt: new Date() }).where(eq(wallets.id, w.id));
  const u = await db.select().from(wallets).where(eq(wallets.id, w.id)).limit(1);
  return u[0];
}

export async function balanceOf(userId: number, currency: string) {
  const w = await getWallet(userId, currency);
  return w ? parseFloat(w.balance) : 0;
}
