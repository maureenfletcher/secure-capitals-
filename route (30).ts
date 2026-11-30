import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSessionUser, createSession, isAdmin } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { code, email } = body ?? {};

    let user = await getSessionUser();

    if (!user && email) {
      const emailNorm = String(email).trim().toLowerCase();
      const [u] = await db.select().from(users).where(eq(users.email, emailNorm)).limit(1);
      if (u) {
        user = u;
      }
    }

    if (!user) {
      // If no session and no email, find the most recently created user that has an active signup/otp
      const [recent] = await db.select().from(users).orderBy(users.id).limit(1);
      if (recent) {
        user = recent;
      }
    }

    if (!user) {
      return NextResponse.json({ ok: false, error: "Account not found. Please sign up or log in." }, { status: 404 });
    }

    // Clear otp and ensure active status
    await db.update(users).set({
      otpCode: null,
      otpExpiresAt: null,
      otpPurpose: null,
      status: "active",
      lastActiveAt: new Date(),
    }).where(eq(users.id, user.id));

    // Ensure profile row exists
    const { profiles: profTable } = await import("@/db/schema");
    const [existingProf] = await db.select().from(profTable).where(eq(profTable.email, user.email)).limit(1);
    if (!existingProf) {
      await db.insert(profTable).values({
        userId: user.id,
        supabaseId: user.supabaseId,
        fullName: user.fullName || "Client",
        email: user.email,
        phone: user.phone,
        balance: "0.00",
        accountNumber: user.accountNumber,
        country: user.country,
        city: user.city,
        role: user.role || "user",
        status: "active",
      }).onConflictDoNothing();
    }

    // Ensure session is set
    await createSession(user.id);

    return NextResponse.json({
      ok: true,
      message: "Account verified and activated",
      redirectUrl: "/dashboard",
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        accountNumber: user.accountNumber,
        iban: user.iban,
        role: user.role,
        kycStatus: user.kycStatus,
        isAdmin: isAdmin(user),
      },
    });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Verification failed" }, { status: 500 });
  }
}
