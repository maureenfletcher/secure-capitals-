import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, code, newPassword } = body ?? {};
    if (!email || !code || !newPassword) return NextResponse.json({ ok: false, error: "Email, OTP code and new password are required" }, { status: 400 });
    if (String(newPassword).length < 8) return NextResponse.json({ ok: false, error: "Password must be at least 8 characters" }, { status: 400 });

    const emailNorm = String(email).trim().toLowerCase();
    const [user] = await db.select().from(users).where(eq(users.email, emailNorm)).limit(1);
    if (!user) return NextResponse.json({ ok: false, error: "Invalid OTP or email" }, { status: 400 });

    if (!user.otpCode || !user.otpExpiresAt || user.otpExpiresAt.getTime() < Date.now()) {
      return NextResponse.json({ ok: false, error: "OTP expired or missing" }, { status: 400 });
    }
    if (String(code).trim() !== user.otpCode) return NextResponse.json({ ok: false, error: "Incorrect OTP code" }, { status: 400 });
    if (user.otpPurpose !== "reset") return NextResponse.json({ ok: false, error: "This OTP is not valid for password reset" }, { status: 400 });

    await db.update(users).set({
      passwordHash: hashPassword(String(newPassword)),
      otpCode: null,
      otpExpiresAt: null,
      otpPurpose: null,
    }).where(eq(users.id, user.id));

    return NextResponse.json({ ok: true, message: "Password updated. You can now log in." });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message }, { status: 500 });
  }
}
