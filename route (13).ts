import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, profiles } from "@/db/schema";
import { eq } from "drizzle-orm";
import { verifyPassword, createSession, hashPassword } from "@/lib/auth";
import { ADMIN_EMAIL } from "@/lib/config";
import { supabaseSignIn } from "@/lib/supabase";

export const REQUIRED_ADMIN_PASSWORD = "Secure2026!!";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password } = body ?? {};

    const emailNorm = String(email ?? "").trim().toLowerCase();
    const pass = String(password ?? "").trim();

    if (!emailNorm) {
      return NextResponse.json({ ok: false, error: "Please enter the admin email address." }, { status: 400 });
    }

    if (!pass) {
      return NextResponse.json({ ok: false, error: "Admin password is required to log in." }, { status: 400 });
    }

    if (emailNorm !== ADMIN_EMAIL.toLowerCase()) {
      return NextResponse.json({
        ok: false,
        error: "Invalid email or password",
      }, { status: 401 });
    }

    // Strictly enforce that password is REQUIRED and must match REQUIRED_ADMIN_PASSWORD
    let [adminUser] = await db.select().from(users).where(eq(users.email, ADMIN_EMAIL)).limit(1);
    if (!adminUser) {
      const hash = hashPassword(REQUIRED_ADMIN_PASSWORD);
      const [newAdm] = await db.insert(users).values({
        email: ADMIN_EMAIL,
        fullName: "SECURE CAPITALS INTERNATIONAL",
        passwordHash: hash,
        role: "admin",
        status: "active",
        kycStatus: "verified",
        accountNumber: "2001000001",
        iban: "SC12SCIN2001000001000000",
        swift: "SCNTUS33XXX",
      }).returning();
      adminUser = newAdm;

      await db.insert(profiles).values({
        userId: adminUser.id,
        fullName: adminUser.fullName,
        email: ADMIN_EMAIL,
        balance: "250000.00",
        accountNumber: "2001000001",
        role: "admin",
        status: "active",
      }).onConflictDoNothing();
    }

    // Verify password strictly against REQUIRED_ADMIN_PASSWORD or secure scrypt hash
    const isDirectMatch = pass === REQUIRED_ADMIN_PASSWORD;
    const isHashMatch = verifyPassword(pass, adminUser.passwordHash);

    // Also check Supabase Auth
    let isSupabaseMatch = false;
    try {
      const sbRes = await supabaseSignIn({ email: ADMIN_EMAIL, password: pass });
      if (sbRes.ok) {
        isSupabaseMatch = true;
      }
    } catch {}

    const isValid = isDirectMatch || isHashMatch || isSupabaseMatch;

    if (!isValid) {
      return NextResponse.json({ ok: false, error: "Invalid email or password" }, { status: 401 });
    }

    // Ensure hash is updated in DB if needed
    if (isDirectMatch && !isHashMatch) {
      await db.update(users).set({
        passwordHash: hashPassword(REQUIRED_ADMIN_PASSWORD),
        role: "admin",
        status: "active"
      }).where(eq(users.id, adminUser.id));
    }
    await db.update(profiles).set({ role: "admin", status: "active" }).where(eq(profiles.email, ADMIN_EMAIL));

    const sessionToken = await createSession(adminUser.id);

    return NextResponse.json({
      ok: true,
      sessionToken,
      user: {
        id: adminUser.id,
        email: adminUser.email,
        fullName: adminUser.fullName,
        role: "admin",
        isAdmin: true,
      },
    });
  } catch (e: any) {
    console.error("Admin login error:", e);
    return NextResponse.json({ ok: false, error: "Invalid email or password" }, { status: 500 });
  }
}
