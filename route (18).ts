import { NextResponse } from "next/server";
import { db } from "@/db";
import { transactions, users, profiles } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { adminGuard, adminErr } from "@/lib/admin";

export async function GET(req: Request) {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;

  try {
    const url = new URL(req.url);
    const pendingOnly = url.searchParams.get("pending") === "1";

    const baseQuery = db
      .select({
        tx: transactions,
        email: users.email,
        fullName: users.fullName,
        profileFullName: profiles.fullName,
      })
      .from(transactions)
      .leftJoin(users, eq(transactions.userId, users.id))
      .leftJoin(profiles, eq(profiles.userId, users.id))
      .orderBy(desc(transactions.createdAt));

    let rows;
    if (pendingOnly) {
      rows = await baseQuery.where(eq(transactions.status, "pending")).limit(150);
    } else {
      rows = await baseQuery.limit(200);
    }

    return NextResponse.json({
      ok: true,
      transactions: rows.map((r) => ({
        id: r.tx.id,
        type: r.tx.type,
        title: r.tx.title,
        description: r.tx.description,
        amount: parseFloat(r.tx.amount),
        currency: r.tx.currency,
        status: r.tx.status,
        userId: r.tx.userId,
        userEmail: r.email,
        userFullName: r.profileFullName || r.fullName,
        createdAt: r.tx.createdAt,
      })),
    });
  } catch (e) {
    return adminErr(e);
  }
}
