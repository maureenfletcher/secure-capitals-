import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, profiles, wallets, transactions, notifications } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { adminGuard, adminErr } from "@/lib/admin";
import { isAdmin } from "@/lib/auth";
import { fmtMoney } from "@/lib/utils";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await adminGuard();
  if ("error" in guard) return guard.error;

  try {
    const { id } = await params;
    const uid = parseInt(id, 10);
    const body = await req.json();
    let action = body?.action;

    let [target] = await db.select().from(users).where(eq(users.id, uid)).limit(1);
    let targetProfile = null;

    if (!target) {
      const [p] = await db.select().from(profiles).where(eq(profiles.id, uid)).limit(1);
      if (p) {
        targetProfile = p;
        if (p.userId) {
          const [u] = await db.select().from(users).where(eq(users.id, p.userId)).limit(1);
          target = u;
        } else {
          const [u] = await db.select().from(users).where(eq(users.email, p.email)).limit(1);
          target = u;
        }
      }
    }

    if (target && !targetProfile) {
      const [p] = await db.select().from(profiles).where(eq(profiles.userId, target.id)).limit(1);
      targetProfile = p;
      if (!targetProfile) {
        const [pEmail] = await db.select().from(profiles).where(eq(profiles.email, target.email)).limit(1);
        targetProfile = pEmail;
      }
    }

    if (!target && !targetProfile) {
      return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 });
    }

    // Ensure profiles record exists for target
    if (!targetProfile && target) {
      const [newProf] = await db.insert(profiles).values({
        userId: target.id,
        supabaseId: target.supabaseId,
        fullName: target.fullName,
        email: target.email,
        phone: target.phone,
        balance: "0.00",
        accountNumber: target.accountNumber,
        country: target.country,
        city: target.city,
        role: target.role,
        status: target.status,
      }).returning();
      targetProfile = newProf;
    }

    if (!targetProfile) {
      return NextResponse.json({ ok: false, error: "Profile not found" }, { status: 404 });
    }

    // 1. BALANCE ADJUSTMENT: INCREASE OR DECREASE
    if (
      action === "balance" ||
      action === "add_balance" ||
      action === "remove_balance" ||
      action === "increase" ||
      action === "decrease"
    ) {
      let direction = body?.direction;
      if (action === "add_balance" || action === "increase") direction = "increase";
      if (action === "remove_balance" || action === "decrease") direction = "decrease";

      const amt = Math.abs(parseFloat(String(body?.amount)));
      if (!amt || amt <= 0 || isNaN(amt)) {
        return NextResponse.json({ ok: false, error: "Please enter a valid amount greater than 0" }, { status: 400 });
      }

      const sign = direction === "decrease" ? -1 : 1;
      const cur = String(body?.currency || "USD").toUpperCase();
      const memo = body?.memo ? String(body.memo).trim().slice(0, 200) : null;

      // 1a. Update or create currency wallet
      let [w] = await db.select().from(wallets).where(and(eq(wallets.userId, target.id), eq(wallets.currency, cur))).limit(1);
      if (!w) {
        const [newW] = await db.insert(wallets).values({ userId: target.id, currency: cur, balance: "0.00" }).returning();
        w = newW;
      }

      const curWalBal = parseFloat(w.balance);
      const newWalBal = curWalBal + sign * amt;
      if (newWalBal < 0 && direction === "decrease") {
        return NextResponse.json({
          ok: false,
          error: `Insufficient ${cur} funds for this deduction. Current ${cur} balance is ${fmtMoney(curWalBal, cur)}.`,
        }, { status: 400 });
      }

      await db.update(wallets).set({ balance: String(newWalBal.toFixed(2)), updatedAt: new Date() }).where(eq(wallets.id, w.id));

      // 1b. Update profiles table balance (primary balance reflected on dashboard)
      const currentProfBal = parseFloat(targetProfile.balance || "0");
      let newProfBal = currentProfBal;
      if (cur === "USD") {
        newProfBal = Math.max(0, currentProfBal + sign * amt);
        await db.update(profiles).set({ balance: String(newProfBal.toFixed(2)), updatedAt: new Date() }).where(eq(profiles.id, targetProfile.id));
        if (target.email) {
          await db.update(profiles).set({ balance: String(newProfBal.toFixed(2)), updatedAt: new Date() }).where(eq(profiles.email, target.email));
        }
      }

      // 1c. Insert completed transaction record
      await db.insert(transactions).values({
        userId: target.id,
        walletId: w.id,
        type: sign > 0 ? "deposit" : "withdrawal",
        title: sign > 0 ? `Admin Balance Increase (+${fmtMoney(amt, cur)})` : `Admin Balance Decrease (-${fmtMoney(amt, cur)})`,
        amount: String(sign * amt),
        currency: cur,
        status: "completed",
        description: memo || `Manual balance adjustment by administrator — ${sign > 0 ? "+" : "-"}${fmtMoney(amt, cur)}`,
      });

      // 1d. Notification to user
      await db.insert(notifications).values({
        userId: target.id,
        title: sign > 0 ? "Account Credited by Admin" : "Account Debited by Admin",
        message: `Your ${cur} account balance was ${sign > 0 ? "increased by" : "decreased by"} ${fmtMoney(amt, cur)} by administration.${memo ? ` Reason: ${memo}` : ""}`,
        type: sign > 0 ? "success" : "warning",
      });

      return NextResponse.json({
        ok: true,
        message: `Successfully ${sign > 0 ? "increased" : "decreased"} account balance by ${fmtMoney(amt, cur)}.`,
        newBalance: newProfBal,
        newWalletBalance: newWalBal,
        currency: cur,
      });
    }

    // 2. BLOCK / UNBLOCK / ACTIVATE / DEACTIVATE / SUSPEND
    if (["block", "unblock", "activate", "deactivate", "suspend"].includes(action)) {
      if (isAdmin(target)) return NextResponse.json({ ok: false, error: "Cannot alter status of administrator account" }, { status: 400 });

      let newStatus = "active";
      let msg = "Account activated";
      if (action === "block") {
        newStatus = "blocked";
        msg = "Account has been blocked";
      } else if (action === "deactivate") {
        newStatus = "deactivated";
        msg = "Account has been deactivated";
      } else if (action === "suspend") {
        newStatus = "suspended";
        msg = "Account has been suspended";
      } else if (action === "unblock" || action === "activate") {
        newStatus = "active";
        msg = "Account has been activated / restored";
      }

      await db.update(users).set({ status: newStatus }).where(eq(users.id, target.id));
      await db.update(profiles).set({ status: newStatus, updatedAt: new Date() }).where(eq(profiles.userId, target.id));

      await db.insert(notifications).values({
        userId: target.id,
        title: "Account Status Updated",
        message: `Your account status was updated to: ${newStatus.toUpperCase()}. Contact securecapitalsinternational@gmail.com for inquiries.`,
        type: newStatus === "active" ? "success" : "warning",
      });

      return NextResponse.json({ ok: true, message: msg, status: newStatus });
    }

    // 3. KYC APPROVE / REJECT
    if (action === "kyc_approve" || action === "kyc_reject") {
      const newKyc = action === "kyc_approve" ? "verified" : "rejected";
      await db.update(users).set({ kycStatus: newKyc }).where(eq(users.id, target.id));
      await db.insert(notifications).values({
        userId: target.id,
        title: action === "kyc_approve" ? "KYC Approved" : "KYC Action Required",
        message: action === "kyc_approve" ? "Your identity verification has been approved." : "Your verification documents require review. Contact securecapitalsinternational@gmail.com",
        type: action === "kyc_approve" ? "success" : "warning",
      });
      return NextResponse.json({ ok: true, message: `KYC ${newKyc}` });
    }

    // 4. APPROVE DEPOSIT
    if (action === "approve_deposit") {
      const [pendingTx] = await db
        .select()
        .from(transactions)
        .where(and(eq(transactions.userId, target.id), eq(transactions.type, "deposit"), eq(transactions.status, "pending")))
        .limit(1);

      const depAmt = pendingTx ? Math.abs(parseFloat(pendingTx.amount)) : (parseFloat(String(body?.amount || "100")) || 100);
      const cur = pendingTx?.currency || "USD";

      let [w] = await db.select().from(wallets).where(and(eq(wallets.userId, target.id), eq(wallets.currency, cur))).limit(1);
      if (!w) {
        const [newW] = await db.insert(wallets).values({ userId: target.id, currency: cur, balance: String(depAmt) }).returning();
        w = newW;
      } else {
        await db.update(wallets).set({ balance: String(parseFloat(w.balance) + depAmt), updatedAt: new Date() }).where(eq(wallets.id, w.id));
      }

      const currentProfBal = parseFloat(targetProfile.balance || "0");
      const newProfBal = currentProfBal + depAmt;
      await db.update(profiles).set({ balance: String(newProfBal.toFixed(2)), updatedAt: new Date() }).where(eq(profiles.id, targetProfile.id));

      if (pendingTx) {
        await db.update(transactions).set({ status: "completed" }).where(eq(transactions.id, pendingTx.id));
      } else {
        await db.insert(transactions).values({
          userId: target.id,
          walletId: w.id,
          type: "deposit",
          title: "Deposit approved by admin",
          amount: String(depAmt),
          currency: cur,
          status: "completed",
          description: `Approved deposit — +${fmtMoney(depAmt, cur)}`,
        });
      }

      await db.insert(notifications).values({
        userId: target.id,
        title: "Deposit Approved",
        message: `${fmtMoney(depAmt, cur)} credited to your account.`,
        type: "success",
      });

      return NextResponse.json({ ok: true, message: `Deposit of ${fmtMoney(depAmt, cur)} approved and credited.`, newBalance: newProfBal });
    }

    return NextResponse.json({ ok: false, error: "Unknown action" }, { status: 400 });
  } catch (e) {
    return adminErr(e);
  }
}
