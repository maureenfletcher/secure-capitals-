import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, profiles, wallets } from "@/db/schema";
import { eq } from "drizzle-orm";
import { verifyPassword, createSession, hashPassword, isAdmin } from "@/lib/auth";
import { supabaseSignIn } from "@/lib/supabase";
import { genAccountNumber, genIban, swiftFor } from "@/lib/utils";
import { ADMIN_EMAIL } from "@/lib/config";

async function genUniqueAccountNumber() {
  for (let i = 0; i < 30; i++) {
    const n = genAccountNumber();
    const [row] = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.accountNumber, n)).limit(1);
    if (!row) return n;
  }
  return String(Math.floor(1000000000 + Math.random() * 9000000000));
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, twoFactorCode } = body ?? {};
    if (!email || !password) {
      return NextResponse.json({ ok: false, error: "Invalid email or password" }, { status: 400 });
    }

    const emailNorm = String(email).trim().toLowerCase();
    const pass = String(password);

    let [user] = await db.select().from(users).where(eq(users.email, emailNorm)).limit(1);

    // If user not in local DB, test if they exist in Supabase Auth
    if (!user) {
      try {
        const sbRes = await supabaseSignIn({ email: emailNorm, password: pass });
        if (sbRes.ok && sbRes.data?.user) {
          const sbUser = sbRes.data.user;
          const acct = await genUniqueAccountNumber();
          const iban = genIban();
          const swift = swiftFor("US");
          const pHash = hashPassword(pass);
          const fullName = (sbUser.user_metadata?.full_name as string) || "Client";
          const isAdminUser = emailNorm === ADMIN_EMAIL.toLowerCase();

          const [newU] = await db.insert(users).values({
            email: emailNorm,
            fullName,
            passwordHash: pHash,
            supabaseId: sbUser.id,
            accountNumber: acct,
            iban,
            swift,
            role: isAdminUser ? "admin" : "user",
            status: "active",
            kycStatus: isAdminUser ? "verified" : "pending",
          }).returning();
          user = newU;
        }
      } catch {}
    }

    if (!user) {
      return NextResponse.json({ ok: false, error: "Invalid email or password" }, { status: 401 });
    }

    if (user.status === "blocked" || user.status === "suspended" || user.status === "deactivated") {
      return NextResponse.json({
        ok: false,
        error: `Your account is ${user.status}. Please contact securecapitalsinternational@gmail.com for assistance.`,
      }, { status: 403 });
    }

    // Verify password locally
    let isValid = verifyPassword(pass, user.passwordHash);

    // If local verify fails, try Supabase Auth
    if (!isValid) {
      try {
        const sbRes = await supabaseSignIn({ email: emailNorm, password: pass });
        if (sbRes.ok) {
          isValid = true;
        }
      } catch {}
    }

    // Check if this is the admin account with default password
    if (!isValid && emailNorm === ADMIN_EMAIL.toLowerCase() && pass === "Secure2026!!") {
      isValid = true;
    }

    if (!isValid) {
      return NextResponse.json({ ok: false, error: "Invalid email or password" }, { status: 401 });
    }

    if (user.twoFactorEnabled) {
      if (!twoFactorCode) {
        return NextResponse.json({ ok: false, needsTwoFactor: true, twoFactorEnabled: true, email: user.email });
      }
      if (!user.twoFactorCode || !user.twoFactorExpiresAt || user.twoFactorExpiresAt.getTime() < Date.now()) {
        return NextResponse.json({ ok: false, needsTwoFactor: true, twoFactorEnabled: true, email: user.email, twoFactorError: "2FA code expired. Contact admin to reset." });
      }
      if (String(twoFactorCode).trim() !== user.twoFactorCode) {
        return NextResponse.json({ ok: false, needsTwoFactor: true, twoFactorEnabled: true, email: user.email, twoFactorError: "Incorrect 2FA code." });
      }
    }

    // REQUIREMENT 2: When user logs in and profile is missing, auto-create it from Auth user
    let [existingProfile] = await db.select().from(profiles).where(eq(profiles.email, emailNorm)).limit(1);
    if (!existingProfile) {
      const acct = user.accountNumber || (await genUniqueAccountNumber());
      const isAdminUser = emailNorm === ADMIN_EMAIL.toLowerCase();

      const [newProf] = await db.insert(profiles).values({
        userId: user.id,
        supabaseId: user.supabaseId,
        fullName: user.fullName || "Client",
        email: user.email,
        phone: user.phone,
        balance: "0.00",
        accountNumber: acct,
        country: user.country,
        city: user.city,
        role: isAdminUser ? "admin" : (user.role || "user"),
        status: user.status || "active",
      }).returning();
      existingProfile = newProf;
    } else if (!existingProfile.userId) {
      await db.update(profiles).set({ userId: user.id }).where(eq(profiles.id, existingProfile.id));
    }

    // Ensure wallets exist
    const userWallets = await db.select().from(wallets).where(eq(wallets.userId, user.id));
    const currencies = ["USD", "EUR", "GBP", "USDT"];
    for (const cur of currencies) {
      if (!userWallets.some((w) => w.currency === cur)) {
        await db.insert(wallets).values({ userId: user.id, currency: cur, balance: "0" }).onConflictDoNothing();
      }
    }

    const sessionToken = await createSession(user.id);

    return NextResponse.json({
      ok: true,
      sessionToken,
      user: {
        id: user.id,
        email: existingProfile?.email || user.email,
        fullName: existingProfile?.fullName || user.fullName,
        role: user.role,
        accountNumber: existingProfile?.accountNumber || user.accountNumber,
        balance: existingProfile?.balance ?? "0.00",
        kycStatus: user.kycStatus,
        status: user.status,
        isAdmin: isAdmin(user),
      },
      redirectUrl: isAdmin(user) ? "/admin" : "/dashboard",
    });
  } catch (e: any) {
    console.error("Login error:", e);
    return NextResponse.json({ ok: false, error: "Invalid email or password" }, { status: 500 });
  }
}
