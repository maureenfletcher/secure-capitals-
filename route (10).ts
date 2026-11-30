import { NextResponse } from "next/server";
import { db } from "@/db";
import { loans, notifications } from "@/db/schema";
import { eq } from "drizzle-orm";
import { adminGuard, adminErr } from "@/lib/admin";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;

  try {
    const { id } = await params;
    const lid = parseInt(id, 10);
    const body = await req.json();
    const { action } = body ?? {};

    const [loan] = await db.select().from(loans).where(eq(loans.id, lid)).limit(1);
    if (!loan) return NextResponse.json({ ok: false, error: "Loan not found" }, { status: 404 });

    if (action === "approve") {
      if (loan.status === "active" || loan.status === "completed") return NextResponse.json({ ok: false, error: "Loan already processed" }, { status: 400 });
      await db.update(loans).set({ status: "approved", updatedAt: new Date() }).where(eq(loans.id, loan.id));
      await db.insert(notifications).values({
        userId: loan.userId, title: "Loan approved",
        message: `Your ${loan.type} loan of $${parseFloat(loan.amount).toLocaleString()} has been approved.`,
        type: "success",
      });
      return NextResponse.json({ ok: true, message: "Loan approved" });
    }

    if (action === "reject") {
      await db.update(loans).set({ status: "rejected", updatedAt: new Date() }).where(eq(loans.id, loan.id));
      await db.insert(notifications).values({
        userId: loan.userId, title: "Loan rejected",
        message: `Your ${loan.type} loan of $${parseFloat(loan.amount).toLocaleString()} was rejected. Contact securecapitalsinternational@gmail.com for details.`,
        type: "warning",
      });
      return NextResponse.json({ ok: true, message: "Loan rejected" });
    }

    if (action === "repay") {
      // mark an active loan as completed (user repaid)
      await db.update(loans).set({ status: "completed", updatedAt: new Date() }).where(eq(loans.id, loan.id));
      await db.insert(notifications).values({
        userId: loan.userId, title: "Loan marked complete",
        message: `Your ${loan.type} loan of $${parseFloat(loan.amount).toLocaleString()} was marked as completed.`,
        type: "success",
      });
      return NextResponse.json({ ok: true, message: "Loan marked complete" });
    }

    return NextResponse.json({ ok: false, error: "Unknown action" }, { status: 400 });
  } catch (e) {
    return adminErr(e);
  }
}
