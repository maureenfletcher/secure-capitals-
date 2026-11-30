import { NextResponse } from "next/server";
import { getSessionUser, isAdmin } from "@/lib/auth";
import { db } from "@/db";
import { wallets, notifications } from "@/db/schema";
import { eq, and, sql } from "drizzle-orm";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, authenticated: false }, { status: 401 });
  const userWallets = await db.select().from(wallets).where(eq(wallets.userId, user.id));
  const [unread] = await db
    .select({ value: sql<number>`count(*)` })
    .from(notifications)
    .where(and(eq(notifications.userId, user.id), eq(notifications.read, false)));
  return NextResponse.json({
    ok: true,
    authenticated: true,
    user: {
      id: user.id,
      email: user.email,
      phone: user.phone,
      fullName: user.fullName,
      country: user.country,
      city: user.city,
      role: user.role,
      kycStatus: user.kycStatus,
      accountNumber: user.accountNumber,
      iban: user.iban,
      swift: user.swift,
      twoFactorEnabled: user.twoFactorEnabled,
      createdAt: user.createdAt,
      isAdmin: isAdmin(user),
    },
    wallets: userWallets.map((w) => ({ id: w.id, currency: w.currency, balance: parseFloat(w.balance) })),
    unreadCount: Number(unread?.value ?? 0),
  });
}
