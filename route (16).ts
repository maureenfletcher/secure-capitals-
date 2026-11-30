import { NextResponse } from "next/server";
import { db } from "@/db";
import { profiles, users, transactions, loans, kycDocuments } from "@/db/schema";
import { adminGuard, adminErr } from "@/lib/admin";
import { sql } from "drizzle-orm";
import { ADMIN_EMAIL } from "@/lib/config";

export async function GET() {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;

  try {
    // 1. Fetch profiles and users count
    const [profCount] = await db
      .select({ n: sql<number>`count(*)` })
      .from(profiles)
      .where(sql`LOWER(coalesce(${profiles.email}, '')) != LOWER(${ADMIN_EMAIL})`);

    const [userTableCount] = await db
      .select({ n: sql<number>`count(*)` })
      .from(users)
      .where(sql`LOWER(coalesce(${users.email}, '')) != LOWER(${ADMIN_EMAIL})`);

    const totalUsers = Math.max(1, Number(profCount?.n ?? 0), Number(userTableCount?.n ?? 0));
    const signedUpAccounts = totalUsers;

    // 2. TOTAL DEPOSITS: Completed deposits from client transactions
    const [deposits] = await db
      .select({ total: sql<string>`coalesce(sum(amount), 0)` })
      .from(transactions)
      .where(sql`amount > 0 AND status = 'completed'`);
    const totalDeposits = parseFloat(deposits?.total || "0");

    // 3. TOTAL BALANCE: Sum of balances directly from profiles table (all clients, excluding admin)
    const [profileBal] = await db
      .select({ total: sql<string>`coalesce(sum(balance), 0)` })
      .from(profiles)
      .where(sql`LOWER(coalesce(${profiles.email}, '')) != LOWER(${ADMIN_EMAIL})`);
    const totalBalance = parseFloat(profileBal?.total || "0");

    // 4. Counts for loans, transactions, kyc
    const [loanCount] = await db.select({ n: sql<number>`count(*)` }).from(loans);
    const [pendingLoan] = await db.select({ n: sql<number>`count(*)` }).from(loans).where(sql`status = 'pending'`);
    const [pendingTxn] = await db.select({ n: sql<number>`count(*)` }).from(transactions).where(sql`status = 'pending'`);
    const [pendingKyc] = await db.select({ n: sql<number>`count(*)` }).from(kycDocuments).where(sql`status = 'pending'`);

    return NextResponse.json({
      ok: true,
      stats: {
        totalUsers,
        signedUpAccounts,
        totalDeposits,
        totalBalance,
        totalLoans: Number(loanCount?.n ?? 0),
        pendingLoans: Number(pendingLoan?.n ?? 0),
        pendingTransactions: Number(pendingTxn?.n ?? 0),
        pendingKyc: Number(pendingKyc?.n ?? 0),
      },
    });
  } catch (e) {
    console.error("Admin stats error:", e);
    return adminErr(e);
  }
}
