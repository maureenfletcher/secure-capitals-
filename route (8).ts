import { NextResponse } from "next/server";
import { db } from "@/db";
import { loans, users } from "@/db/schema";
import { adminGuard, adminErr } from "@/lib/admin";
import { desc, eq } from "drizzle-orm";

export async function GET() {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;
  try {
    const rows = await db.select({
      loan: loans,
      email: users.email,
      fullName: users.fullName,
      accountNumber: users.accountNumber,
    }).from(loans).leftJoin(users, eq(loans.userId, users.id)).orderBy(desc(loans.appliedAt)).limit(100);

    return NextResponse.json({
      ok: true,
      loans: rows.map((r) => ({
        id: r.loan.id,
        userId: r.loan.userId,
        userEmail: r.email,
        userFullName: r.fullName,
        accountNumber: r.accountNumber,
        type: r.loan.type,
        amount: parseFloat(r.loan.amount),
        termMonths: r.loan.termMonths,
        interestRate: parseFloat(r.loan.interestRate),
        monthlyPayment: parseFloat(r.loan.monthlyPayment),
        status: r.loan.status,
        notes: r.loan.notes,
        appliedAt: r.loan.appliedAt,
      })),
    });
  } catch (e) {
    return adminErr(e);
  }
}
